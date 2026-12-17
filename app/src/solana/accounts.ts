import { useWallet } from "@solana/wallet-adapter-react";
import { useAsync } from "../lib/useAsync";
import { configPda, useProgram, userPda } from "./program";

/** The global Config account, or null if the program was never initialized. */
export function useConfig() {
  const { program } = useProgram();
  return useAsync(() => program.account.config.fetchNullable(configPda()), "config");
}

/** The UserProfile of the connected wallet, or null if it is not registered. */
export function useUserProfile() {
  const { program } = useProgram();
  const { publicKey } = useWallet();
  return useAsync(
    async () => (publicKey ? program.account.userProfile.fetchNullable(userPda(publicKey)) : null),
    `profile:${publicKey?.toBase58() ?? "none"}`
  );
}
