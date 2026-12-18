import { useMemo } from "react";
import { AnchorProvider, BN, Program } from "@anchor-lang/core";
import { useAnchorWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { Buffer } from "buffer";
import idl from "../idl/autoparts.json";
import type { Autoparts } from "../idl/autoparts";

export const PROGRAM_ID = new PublicKey(idl.address);

/**
 * Anchor client for the program. With a connected wallet the client can sign
 * transactions; without one it is read-only (fetching accounts still works).
 */
export function useProgram(): { program: Program<Autoparts>; canSign: boolean } {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();

  return useMemo(() => {
    if (wallet) {
      const provider = new AnchorProvider(connection, wallet, { commitment: "confirmed" });
      return { program: new Program(idl as Autoparts, provider), canSign: true };
    }
    return { program: new Program(idl as Autoparts, { connection }), canSign: false };
  }, [connection, wallet]);
}

// ---------- PDAs (same seeds as programs/autoparts/src/constants.rs) ----------

export function configPda(): PublicKey {
  return PublicKey.findProgramAddressSync([new TextEncoder().encode("config")], PROGRAM_ID)[0];
}

export function userPda(owner: PublicKey): PublicKey {
  return PublicKey.findProgramAddressSync(
    [new TextEncoder().encode("user"), owner.toBytes()],
    PROGRAM_ID
  )[0];
}

export function partPda(id: BN): PublicKey {
  return PublicKey.findProgramAddressSync(
    [new TextEncoder().encode("part"), id.toArrayLike(Buffer, "le", 8)],
    PROGRAM_ID
  )[0];
}

export function offerPda(maker: PublicKey, makerPart: PublicKey): PublicKey {
  return PublicKey.findProgramAddressSync(
    [new TextEncoder().encode("offer"), maker.toBytes(), makerPart.toBytes()],
    PROGRAM_ID
  )[0];
}
