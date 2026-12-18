import { useWallet } from "@solana/wallet-adapter-react";
import { useAsync } from "../lib/useAsync";
import { useProgram } from "./program";

/** All open trade offers (small dataset on localnet). */
export function useAllOffers() {
  const { program } = useProgram();
  return useAsync(() => program.account.tradeOffer.all(), "offers:all");
}

/** Offers where the connected wallet is the maker. */
export function useMyOffers() {
  const { program } = useProgram();
  const { publicKey } = useWallet();
  return useAsync(async () => {
    if (!publicKey) return [];
    const all = await program.account.tradeOffer.all();
    return all.filter((o) => o.account.maker.equals(publicKey));
  }, `offers:maker:${publicKey?.toBase58() ?? "none"}`);
}

/** Offers targeting the connected wallet as taker. */
export function useIncomingOffers() {
  const { program } = useProgram();
  const { publicKey } = useWallet();
  return useAsync(async () => {
    if (!publicKey) return [];
    const all = await program.account.tradeOffer.all();
    return all.filter((o) => o.account.taker.equals(publicKey));
  }, `offers:taker:${publicKey?.toBase58() ?? "none"}`);
}
