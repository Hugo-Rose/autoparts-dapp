import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { useAsync } from "../lib/useAsync";
import { useProgram } from "./program";

/** Offset of `Part.owner`: right after the 8-byte account discriminator. */
const OWNER_OFFSET = 8;

/** Parts owned by the connected wallet, oldest first. */
export function useMyParts() {
  const { program } = useProgram();
  const { publicKey } = useWallet();
  return useAsync(async () => {
    if (!publicKey) return [];
    const parts = await program.account.part.all([
      { memcmp: { offset: OWNER_OFFSET, bytes: publicKey.toBase58() } },
    ]);
    return parts.sort((a, b) => a.account.id.cmp(b.account.id));
  }, `parts:${publicKey?.toBase58() ?? "none"}`);
}

/** One part by address; `null` if the account does not exist, `undefined` if the address is invalid. */
export function usePart(address: string) {
  const { program } = useProgram();
  return useAsync(async () => {
    let key: PublicKey;
    try {
      key = new PublicKey(address);
    } catch {
      return undefined;
    }
    return program.account.part.fetchNullable(key);
  }, `part:${address}`);
}
