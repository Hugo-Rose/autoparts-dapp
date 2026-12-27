import { useState, useEffect, type FormEvent } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { buildMetadata } from "../../../metadata/metadata";
import { PartTypeBadge } from "../components/PartTypeBadge";
import { TxStatus } from "../components/TxStatus";
import { describeError } from "../lib/errors";
import { explorerUrl, formatDate, formatEuros, ipfsUrl, shortKey } from "../lib/format";
import { uploadJsonToIpfs } from "../lib/ipfs";
import { href } from "../lib/router";
import { useTransaction } from "../lib/useTransaction";
import { useConfig } from "../solana/accounts";
import { usePart } from "../solana/parts";
import { configPda, useProgram, userPda } from "../solana/program";

/** Read-only for everyone; the owner also gets the transfer form. */
export function PartDetailPage({ address }: { address: string }) {
  const part = usePart(address);
  const { publicKey } = useWallet();

  if (part.loading && part.data === undefined) return <section className="card">Chargement…</section>;
  if (part.data === undefined || part.data === null)
    return (
      <section className="card card--warning">
        Aucune pièce à l'adresse <code>{address}</code>. <a href={href({ name: "parts" })}>Retour</a>
      </section>
    );

  const data = part.data;
  const isOwner = publicKey?.equals(data.owner) ?? false;
  const metadata = buildMetadata(data);
  // With 10 entries the oldest ones may have been dropped (MAX_PREVIOUS_OWNERS).
  const historyFull = data.previousOwners.length >= 10;

  return (
    <>
      <section className="card">
        <div className="section-head">
          <h2>{data.name}</h2>
          <PartTypeBadge partType={data.partType} />
          <span className="muted">#{data.id.toString()}</span>
        </div>
        <dl className="facts">
          <dt>Valeur déclarée</dt>
          <dd>{formatEuros(data.value.toNumber())}</dd>
          <dt>Propriétaire</dt>
          <dd>
            <a href={explorerUrl("address", data.owner.toBase58())} target="_blank" rel="noreferrer">
              <code>{shortKey(data.owner)}</code>
            </a>
            {isOwner && <span className="tag">vous</span>}
          </dd>
          <dt>Document (hash)</dt>
          <dd>
            <a href={ipfsUrl(data.ipfsCid)} target="_blank" rel="noreferrer">
              <code>{data.ipfsCid}</code>
            </a>
          </dd>
          <dt>Créée le</dt>
          <dd>{formatDate(data.createdAt.toNumber())}</dd>
          <dt>Dernier transfert</dt>
          <dd>{data.lastTransferAt.toNumber() ? formatDate(data.lastTransferAt.toNumber()) : "jamais"}</dd>
          <dt>Statut</dt>
          <dd><TimingStatus lockedUntil={data.lockedUntil.toNumber()} lastActionAt={data.lastActionAt.toNumber()} /></dd>
          <dt>Adresse du compte</dt>
          <dd>
            <a href={explorerUrl("address", address)} target="_blank" rel="noreferrer">
              <code>{shortKey(address)}</code>
            </a>
          </dd>
        </dl>
      </section>

      <section className="card">
        <h2>Historique des propriétaires</h2>
        <ol className="timeline">
          {data.previousOwners.map((owner, i) => (
            <li key={`${owner.toBase58()}-${i}`}>
              <code>{shortKey(owner)}</code>
              <span className="muted">{i === 0 && !historyFull ? "créateur" : "ancien propriétaire"}</span>
            </li>
          ))}
          <li className="timeline__current">
            <code>{shortKey(data.owner)}</code>
            <span className="muted">
              propriétaire actuel
              {data.lastTransferAt.toNumber() ? ` depuis le ${formatDate(data.lastTransferAt.toNumber())}` : " (créateur)"}
            </span>
          </li>
        </ol>
        {historyFull && <p className="muted">Seuls les 10 derniers propriétaires sont conservés on-chain.</p>}
      </section>

      {isOwner && <TransferForm partAddress={address} onDone={part.refresh} />}

      <MetadataCard metadata={metadata} name={`part-${address}.json`} />
    </>
  );
}

function TimingStatus({ lockedUntil, lastActionAt }: { lockedUntil: number; lastActionAt: number }) {
  const config = useConfig();
  const cooldownSecs = config.data?.cooldownSecs.toNumber();
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const lockRemaining = Math.max(0, lockedUntil - now);
  const cooldownRemaining = cooldownSecs === undefined ? 0 : Math.max(0, lastActionAt + cooldownSecs - now);

  if (lockRemaining > 0) {
    const min = Math.floor(lockRemaining / 60);
    const sec = lockRemaining % 60;
    return <span className="tag tag--warn">Verrouillée ({min}m{sec.toString().padStart(2, "0")}s)</span>;
  }
  if (cooldownRemaining > 0) {
    const min = Math.floor(cooldownRemaining / 60);
    const sec = cooldownRemaining % 60;
    return <span className="tag tag--warn">Cooldown ({min}m{sec.toString().padStart(2, "0")}s)</span>;
  }
  if (cooldownSecs === undefined) {
    return <span className="muted">{config.loading ? "Chargement…" : "Cooldown indisponible"}</span>;
  }
  return <span className="tag tag--ok">Disponible</span>;
}

function TransferForm({ partAddress, onDone }: { partAddress: string; onDone: () => void }) {
  const { program } = useProgram();
  const { publicKey } = useWallet();
  const { state, run } = useTransaction();
  const [recipient, setRecipient] = useState("");
  const [error, setError] = useState<string>();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    let to: PublicKey;
    try {
      to = new PublicKey(recipient.trim());
    } catch {
      return setError("Adresse du destinataire invalide.");
    }
    const ok = await run(
      () =>
        program.methods
          .transferPart()
          .accountsPartial({
            owner: publicKey!,
            config: configPda(),
            part: new PublicKey(partAddress),
            fromProfile: userPda(publicKey!),
            toProfile: userPda(to),
          })
          .rpc(),
      "Pièce transférée."
    );
    if (ok) {
      setRecipient("");
      onDone();
    }
  };

  return (
    <section className="card">
      <h2>Transférer la pièce</h2>
      <form className="form form--inline" onSubmit={submit}>
        <input
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="Adresse du nouveau propriétaire (compte enregistré)"
        />
        <button type="submit" disabled={state.pending || !recipient.trim()}>
          Transférer
        </button>
      </form>
      {error && <p className="notice notice--error">{error}</p>}
      <TxStatus state={state} />
    </section>
  );
}

function MetadataCard({ metadata, name }: { metadata: ReturnType<typeof buildMetadata>; name: string }) {
  const [cid, setCid] = useState<string>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  const publish = async () => {
    setPending(true);
    setError(undefined);
    try {
      setCid((await uploadJsonToIpfs(metadata, name)).cid);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="card">
      <div className="section-head">
        <h2>Fiche JSON (métadonnées IPFS)</h2>
        <button className="button--secondary" onClick={publish} disabled={pending}>
          Publier l'état actuel sur IPFS
        </button>
      </div>
      <pre className="json">{JSON.stringify(metadata, null, 2)}</pre>
      {pending && <p className="notice notice--pending">Publication…</p>}
      {error && <p className="notice notice--error">{error}</p>}
      {cid && (
        <p className="notice notice--success">
          Fiche publiée :{" "}
          <a href={ipfsUrl(cid)} target="_blank" rel="noreferrer">
            {cid}
          </a>
        </p>
      )}
    </section>
  );
}
