import * as anchor from "@anchor-lang/core";
import { BN, Program } from "@anchor-lang/core";
import { expect } from "chai";
import { Autoparts } from "../target/types/autoparts";

const { Keypair, PublicKey, LAMPORTS_PER_SOL, SYSVAR_CLOCK_PUBKEY } = anchor.web3;
type Keypair = anchor.web3.Keypair;
type PublicKey = anchor.web3.PublicKey;

export const provider = anchor.AnchorProvider.env();
anchor.setProvider(provider);

export const program = anchor.workspace.autoparts as Program<Autoparts>;
export const admin = provider.wallet as anchor.Wallet;

/** Values required by the subject (also exposed as DEFAULT_* constants in the IDL). */
export const DEFAULTS = { maxParts: 4, cooldownSecs: 300, lockSecs: 600 };

/** Argument shapes of the `PartType` enum for the Anchor client. */
export const PartType = {
  occasion: { occasion: {} },
  reconditionnee: { reconditionnee: {} },
  certifiee: { certifiee: {} },
} as const;
export type PartTypeArg = (typeof PartType)[keyof typeof PartType];

// ---------- PDAs ----------

export function configPda(): PublicKey {
  return PublicKey.findProgramAddressSync([Buffer.from("config")], program.programId)[0];
}

export function userPda(owner: PublicKey): PublicKey {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("user"), owner.toBuffer()],
    program.programId
  )[0];
}

export function partPda(id: BN | number): PublicKey {
  const bn = BN.isBN(id) ? id : new BN(id);
  return PublicKey.findProgramAddressSync(
    [Buffer.from("part"), bn.toArrayLike(Buffer, "le", 8)],
    program.programId
  )[0];
}

// ---------- Chain helpers ----------

/** Unix timestamp of the validator clock (same source as `Clock::get()`). */
export async function chainTime(): Promise<number> {
  const info = await provider.connection.getAccountInfo(SYSVAR_CLOCK_PUBKEY);
  // Clock layout: slot u64, epoch_start_timestamp i64, epoch u64,
  // leader_schedule_epoch u64, unix_timestamp i64 (offset 32).
  return Number(info!.data.readBigInt64LE(32));
}

/** New keypair funded by an airdrop on the local validator. */
export async function newUser(sol = 2): Promise<Keypair> {
  const kp = Keypair.generate();
  const sig = await provider.connection.requestAirdrop(kp.publicKey, sol * LAMPORTS_PER_SOL);
  const latest = await provider.connection.getLatestBlockhash();
  await provider.connection.confirmTransaction({ signature: sig, ...latest }, "confirmed");
  return kp;
}

// ---------- Instruction helpers ----------

/** Creates the global Config with the default parameters if it does not exist yet. */
export async function ensureConfig(): Promise<void> {
  const existing = await provider.connection.getAccountInfo(configPda());
  if (existing) return;
  await program.methods
    .initialize(DEFAULTS.maxParts, new BN(DEFAULTS.cooldownSecs), new BN(DEFAULTS.lockSecs))
    .accountsPartial({ admin: admin.publicKey, config: configPda() })
    .rpc();
}

export async function registerUser(user: Keypair): Promise<PublicKey> {
  const profile = userPda(user.publicKey);
  await program.methods
    .registerUser()
    .accountsPartial({ owner: user.publicKey, userProfile: profile })
    .signers([user])
    .rpc();
  return profile;
}

/** New funded and registered user. */
export async function newRegisteredUser(): Promise<Keypair> {
  const user = await newUser();
  await registerUser(user);
  return user;
}

export interface MintArgs {
  name?: string;
  partType?: PartTypeArg;
  value?: number;
  cid?: string;
}

export const SAMPLE_CID = "bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku";

/** Mints a part for `owner` and returns its PDA and id. */
export async function mintPart(
  owner: Keypair,
  args: MintArgs = {}
): Promise<{ part: PublicKey; id: BN }> {
  const config = await program.account.config.fetch(configPda());
  const id = config.partCount;
  const part = partPda(id);
  await program.methods
    .mintPart(
      args.name ?? "Alternateur Valeo 14V",
      args.partType ?? PartType.reconditionnee,
      new BN(args.value ?? 18_000),
      args.cid ?? SAMPLE_CID
    )
    .accountsPartial({
      owner: owner.publicKey,
      config: configPda(),
      userProfile: userPda(owner.publicKey),
      part,
    })
    .signers([owner])
    .rpc();
  return { part, id };
}

/** Transfers `part` from `owner` to the registered user `recipient`. */
export async function transferPart(
  owner: Keypair,
  part: PublicKey,
  recipient: PublicKey,
  overrides: { fromProfile?: PublicKey } = {}
): Promise<string> {
  return program.methods
    .transferPart()
    .accountsPartial({
      owner: owner.publicKey,
      config: configPda(),
      part,
      fromProfile: overrides.fromProfile ?? userPda(owner.publicKey),
      toProfile: userPda(recipient),
    })
    .signers([owner])
    .rpc();
}

// ---------- Offer helpers ----------

export function offerPda(maker: PublicKey, makerPart: PublicKey): PublicKey {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("offer"), maker.toBuffer(), makerPart.toBuffer()],
    program.programId
  )[0];
}

export async function updateConfig(
  maxParts: number,
  cooldownSecs: number,
  lockSecs: number
): Promise<string> {
  return program.methods
    .updateConfig(maxParts, new BN(cooldownSecs), new BN(lockSecs))
    .accountsPartial({ admin: admin.publicKey, config: configPda() })
    .rpc();
}

export async function createOffer(
  maker: Keypair,
  makerPartAddr: PublicKey,
  takerPartAddr: PublicKey
): Promise<PublicKey> {
  const offer = offerPda(maker.publicKey, makerPartAddr);
  await program.methods
    .createOffer()
    .accountsPartial({
      maker: maker.publicKey,
      config: configPda(),
      makerProfile: userPda(maker.publicKey),
      makerPart: makerPartAddr,
      owner: maker.publicKey,
      takerPart: takerPartAddr,
      offer,
    })
    .signers([maker])
    .rpc();
  return offer;
}

export async function cancelOffer(
  maker: Keypair,
  offerAddr: PublicKey
): Promise<string> {
  return program.methods
    .cancelOffer()
    .accountsPartial({ maker: maker.publicKey, offer: offerAddr })
    .signers([maker])
    .rpc();
}

export async function acceptOffer(
  taker: Keypair,
  offerAddr: PublicKey,
  makerPartAddr: PublicKey,
  takerPartAddr: PublicKey,
  makerPubkey: PublicKey
): Promise<string> {
  return program.methods
    .acceptOffer()
    .accountsPartial({
      taker: taker.publicKey,
      config: configPda(),
      maker: makerPubkey,
      makerProfile: userPda(makerPubkey),
      takerProfile: userPda(taker.publicKey),
      makerPart: makerPartAddr,
      takerPart: takerPartAddr,
      offer: offerAddr,
    })
    .signers([taker])
    .rpc();
}

// ---------- Assertions ----------

/** Expects the promise to fail with the given Anchor error code name (e.g. "MaxPartsReached"). */
export async function expectAnchorError(promise: Promise<unknown>, code: string): Promise<void> {
  try {
    await promise;
  } catch (err: any) {
    const actual = err?.error?.errorCode?.code ?? err?.errorCode?.code;
    expect(actual, `unexpected error: ${err}`).to.equal(code);
    return;
  }
  expect.fail(`expected error ${code}, but the transaction succeeded`);
}

/** Expects the promise to fail with a message or log line containing `fragment`. */
export async function expectFailure(promise: Promise<unknown>, fragment: string): Promise<void> {
  try {
    await promise;
  } catch (err: any) {
    const text = [String(err), ...(err?.logs ?? []), ...(err?.transactionLogs ?? [])].join("\n");
    expect(text, `unexpected error: ${text}`).to.contain(fragment);
    return;
  }
  expect.fail(`expected a failure containing "${fragment}", but the transaction succeeded`);
}
