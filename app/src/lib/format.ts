import { CLUSTER_LABEL, IPFS_GATEWAY, RPC_URL } from "../config";

/** "AbCd…WxYz" */
export function shortKey(key: { toBase58(): string } | string): string {
  const s = typeof key === "string" ? key : key.toBase58();
  return `${s.slice(0, 4)}…${s.slice(-4)}`;
}

/** Unix seconds to a French date and time; "—" for 0. */
export function formatDate(seconds: number): string {
  if (!seconds) return "—";
  return new Date(seconds * 1000).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/** Euro cents to "180,00 €". */
export function formatEuros(cents: number): string {
  return (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

export function ipfsUrl(cid: string): string {
  return `${IPFS_GATEWAY.replace(/\/$/, "")}/ipfs/${cid}`;
}

/** Solana Explorer link for a transaction or an address on the current cluster. */
export function explorerUrl(kind: "tx" | "address", value: string): string {
  const cluster =
    CLUSTER_LABEL === "localnet"
      ? `cluster=custom&customUrl=${encodeURIComponent(RPC_URL)}`
      : `cluster=${CLUSTER_LABEL}`;
  return `https://explorer.solana.com/${kind}/${value}?${cluster}`;
}
