import { BN } from "@anchor-lang/core";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { IS_LOCALNET } from "../config";
import { formatDate } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import { useTransaction } from "../lib/useTransaction";
import { useConfig, useUserProfile } from "../solana/accounts";
import { configPda, useProgram, userPda } from "../solana/program";
import { TxStatus } from "./TxStatus";

/** Reads a numeric constant exposed by the IDL (camelCase in the client: defaultMaxParts, ...). */
function idlConstant(idl: { constants?: { name: string; value: string }[] }, name: string): number {
  return Number(idl.constants?.find((c) => c.name === name)?.value ?? 0);
}

/**
 * State of the program and of the connected wallet: configuration, registration,
 * balance. Offers the setup actions (initialize, register, airdrop on localnet).
 */
export function StatusPanel({ onChange }: { onChange?: () => void }) {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const { program, canSign } = useProgram();
  const config = useConfig();
  const profile = useUserProfile();
  const balance = useAsync(
    async () => (publicKey ? connection.getBalance(publicKey) : null),
    `balance:${publicKey?.toBase58() ?? "none"}`
  );
  const { state, run } = useTransaction();

  const refreshAll = () => {
    config.refresh();
    profile.refresh();
    balance.refresh();
    onChange?.();
  };

  const initialize = async () => {
    const ok = await run(
      () =>
        program.methods
          .initialize(
            idlConstant(program.idl, "defaultMaxParts"),
            new BN(idlConstant(program.idl, "defaultCooldownSecs")),
            new BN(idlConstant(program.idl, "defaultLockSecs"))
          )
          .accountsPartial({ admin: publicKey!, config: configPda() })
          .rpc(),
      "Programme initialisé."
    );
    if (ok) refreshAll();
  };

  const register = async () => {
    const ok = await run(
      () =>
        program.methods
          .registerUser()
          .accountsPartial({ owner: publicKey!, userProfile: userPda(publicKey!) })
          .rpc(),
      "Compte enregistré."
    );
    if (ok) refreshAll();
  };

  const airdrop = async () => {
    const ok = await run(async () => {
      const signature = await connection.requestAirdrop(publicKey!, 2 * LAMPORTS_PER_SOL);
      await connection.confirmTransaction({ signature, ...(await connection.getLatestBlockhash()) });
      return signature;
    }, "2 SOL reçus.");
    if (ok) refreshAll();
  };

  if (config.loading && config.data === undefined) return <section className="card">Chargement…</section>;
  if (config.error)
    return (
      <section className="card card--warning">
        Impossible de joindre le réseau Solana. Le validateur local est-il lancé ?
      </section>
    );

  const sol = typeof balance.data === "number" ? balance.data / LAMPORTS_PER_SOL : null;

  return (
    <section className="card status">
      <div className="status__grid">
        <div>
          <h3>Programme</h3>
          {config.data ? (
            <p>
              {config.data.maxParts} pièces max · cooldown {config.data.cooldownSecs.toNumber() / 60} min · lock{" "}
              {config.data.lockSecs.toNumber() / 60} min
            </p>
          ) : (
            <p>Non initialisé.</p>
          )}
        </div>
        <div>
          <h3>Mon compte</h3>
          {!publicKey ? (
            <p>Connectez Phantom pour commencer.</p>
          ) : profile.data ? (
            <p>
              {profile.data.partCount} / {config.data?.maxParts ?? "?"} pièces · inscrit le{" "}
              {formatDate(profile.data.registeredAt.toNumber())}
            </p>
          ) : (
            <p>Non enregistré.</p>
          )}
          {sol !== null && <p className="muted">Solde : {sol.toFixed(3)} SOL</p>}
        </div>
      </div>

      <div className="actions">
        {canSign && !config.data && (
          <button onClick={initialize} disabled={state.pending}>
            Initialiser le programme
          </button>
        )}
        {canSign && config.data && profile.data === null && (
          <button onClick={register} disabled={state.pending}>
            S'enregistrer
          </button>
        )}
        {canSign && IS_LOCALNET && sol !== null && sol < 1 && (
          <button className="button--secondary" onClick={airdrop} disabled={state.pending}>
            Airdrop 2 SOL (localnet)
          </button>
        )}
      </div>
      <TxStatus state={state} />
    </section>
  );
}
