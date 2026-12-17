/** Front-end settings, overridable with VITE_* variables (app/.env.local, not committed). */

/** Solana RPC endpoint: the local validator by default. */
export const RPC_URL: string = import.meta.env.VITE_RPC_URL || "http://127.0.0.1:8899";

/** Human label of the cluster, shown in the footer. */
export const CLUSTER_LABEL: string =
  import.meta.env.VITE_CLUSTER_LABEL || (RPC_URL.includes("127.0.0.1") || RPC_URL.includes("localhost") ? "localnet" : RPC_URL);

/** Whether the "airdrop" helper is offered (local validator only). */
export const IS_LOCALNET = CLUSTER_LABEL === "localnet";

/** Public IPFS gateway used for links to documents and metadata. */
export const IPFS_GATEWAY: string = import.meta.env.VITE_IPFS_GATEWAY || "https://gateway.pinata.cloud";
