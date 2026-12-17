/**
 * Metadata JSON of a part, as published on IPFS.
 *
 * Format imposed by the subject: name, type, value, hash, previousOwners,
 * createdAt, lastTransferAt. The JSON is a snapshot built from the on-chain
 * `Part` account: the chain stays the source of truth, IPFS makes the data
 * readable from any gateway.
 */

export const PART_TYPE_LABELS = {
  occasion: "Occasion",
  reconditionnee: "Reconditionnée",
  certifiee: "Certifiée",
} as const;

export type PartTypeKey = keyof typeof PART_TYPE_LABELS;
export type PartTypeLabel = (typeof PART_TYPE_LABELS)[PartTypeKey];

export interface PartMetadata {
  /** Part name. */
  name: string;
  /** Category label: Occasion, Reconditionnée or Certifiée. */
  type: PartTypeLabel;
  /** Declared value in euro cents (same unit as on-chain). */
  value: number;
  /** IPFS CID of the reference document (`Part.ipfs_cid`). */
  hash: string;
  /** Previous owners, base58 addresses, oldest first. */
  previousOwners: string[];
  /** Mint time, ISO 8601 (UTC). */
  createdAt: string;
  /** Last transfer time, ISO 8601 (UTC), or null if the part never changed hands. */
  lastTransferAt: string | null;
}

/** Minimal shape of a `Part` account as decoded by the Anchor client. */
export interface OnChainPart {
  name: string;
  partType: Partial<Record<PartTypeKey, object>>;
  value: { toString(): string };
  ipfsCid: string;
  previousOwners: { toBase58(): string }[];
  createdAt: { toString(): string };
  lastTransferAt: { toString(): string };
}

/** Label of an Anchor enum value such as `{ reconditionnee: {} }`. */
export function partTypeLabel(partType: OnChainPart["partType"]): PartTypeLabel {
  const key = Object.keys(partType)[0] as PartTypeKey | undefined;
  if (!key || !(key in PART_TYPE_LABELS)) {
    throw new Error(`Unknown part type: ${JSON.stringify(partType)}`);
  }
  return PART_TYPE_LABELS[key];
}

/** Unix seconds to ISO 8601. */
export function unixToIso(seconds: number): string {
  return new Date(seconds * 1000).toISOString();
}

/** Builds the metadata JSON from an on-chain `Part`. */
export function buildMetadata(part: OnChainPart): PartMetadata {
  const lastTransfer = Number(part.lastTransferAt.toString());
  return {
    name: part.name,
    type: partTypeLabel(part.partType),
    value: Number(part.value.toString()),
    hash: part.ipfsCid,
    previousOwners: part.previousOwners.map((k) => k.toBase58()),
    createdAt: unixToIso(Number(part.createdAt.toString())),
    lastTransferAt: lastTransfer === 0 ? null : unixToIso(lastTransfer),
  };
}

const ISO_8601 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;
const LABELS = Object.values(PART_TYPE_LABELS) as string[];

/** Returns the list of problems in `json`; an empty list means the metadata is valid. */
export function validateMetadata(json: unknown): string[] {
  if (typeof json !== "object" || json === null || Array.isArray(json)) {
    return ["metadata must be a JSON object"];
  }
  const m = json as Record<string, unknown>;
  const errors: string[] = [];
  const expected = ["name", "type", "value", "hash", "previousOwners", "createdAt", "lastTransferAt"];
  for (const key of expected) {
    if (!(key in m)) errors.push(`missing field "${key}"`);
  }
  for (const key of Object.keys(m)) {
    if (!expected.includes(key)) errors.push(`unexpected field "${key}"`);
  }
  if ("name" in m && (typeof m.name !== "string" || m.name.trim() === "")) {
    errors.push("name must be a non-empty string");
  }
  if ("type" in m && !LABELS.includes(m.type as string)) {
    errors.push(`type must be one of ${LABELS.join(", ")}`);
  }
  if ("value" in m && !(Number.isSafeInteger(m.value) && (m.value as number) > 0)) {
    errors.push("value must be a positive integer (euro cents)");
  }
  if ("hash" in m && (typeof m.hash !== "string" || !/^[A-Za-z0-9]{1,64}$/.test(m.hash))) {
    errors.push("hash must be an IPFS CID (1 to 64 alphanumeric characters)");
  }
  if (
    "previousOwners" in m &&
    !(Array.isArray(m.previousOwners) && m.previousOwners.every((o) => typeof o === "string"))
  ) {
    errors.push("previousOwners must be an array of addresses");
  }
  if ("createdAt" in m && !(typeof m.createdAt === "string" && ISO_8601.test(m.createdAt))) {
    errors.push("createdAt must be an ISO 8601 UTC date");
  }
  if (
    "lastTransferAt" in m &&
    m.lastTransferAt !== null &&
    !(typeof m.lastTransferAt === "string" && ISO_8601.test(m.lastTransferAt))
  ) {
    errors.push("lastTransferAt must be an ISO 8601 UTC date or null");
  }
  return errors;
}
