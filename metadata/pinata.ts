/**
 * Minimal Pinata client (API v3, public network).
 *
 * The JWT is never hard-coded: callers read it from the PINATA_JWT
 * environment variable (.env, not committed). `fetchImpl` can be replaced in
 * tests so that no network call or key is needed.
 */

export const PINATA_UPLOAD_URL = "https://uploads.pinata.cloud/v3/files";
export const DEFAULT_GATEWAY = "https://gateway.pinata.cloud";

export interface UploadResult {
  cid: string;
  name: string;
  size: number;
}

type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body: FormData }) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<any>;
  text(): Promise<string>;
}>;

/** Uploads `content` to IPFS through Pinata and returns its CID. */
export async function uploadToPinata(
  content: Blob,
  name: string,
  jwt: string,
  fetchImpl: FetchLike = fetch as unknown as FetchLike
): Promise<UploadResult> {
  if (!jwt) throw new Error("PINATA_JWT is missing: copy .env.example to .env and set your key");

  const form = new FormData();
  form.append("file", content, name);
  form.append("name", name);
  // Public network: the file is reachable through any IPFS gateway.
  form.append("network", "public");

  const res = await fetchImpl(PINATA_UPLOAD_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${jwt}` },
    body: form,
  });
  if (!res.ok) {
    throw new Error(`Pinata upload failed (${res.status}): ${await res.text()}`);
  }
  const { data } = await res.json();
  return { cid: data.cid, name: data.name, size: data.size };
}

/** Uploads a JSON document (pretty-printed) and returns its CID. */
export function uploadJson(
  json: unknown,
  name: string,
  jwt: string,
  fetchImpl?: FetchLike
): Promise<UploadResult> {
  const blob = new Blob([JSON.stringify(json, null, 2)], { type: "application/json" });
  return uploadToPinata(blob, name, jwt, fetchImpl);
}

/** Public gateway URL of a CID. */
export function gatewayUrl(cid: string, gateway = DEFAULT_GATEWAY): string {
  return `${gateway.replace(/\/$/, "")}/ipfs/${cid}`;
}
