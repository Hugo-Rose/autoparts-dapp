import { useState, type FormEvent } from "react";
import { BN } from "@anchor-lang/core";
import { useWallet } from "@solana/wallet-adapter-react";
import { buildMetadata, PART_TYPE_LABELS, type PartTypeKey } from "../../../metadata/metadata";
import { StatusPanel } from "../components/StatusPanel";
import { describeError } from "../lib/errors";
import { ipfsUrl } from "../lib/format";
import { uploadJsonToIpfs, uploadToIpfs } from "../lib/ipfs";
import { href, navigate } from "../lib/router";
import { configPda, partPda, useProgram, userPda } from "../solana/program";

type Step = "idle" | "document" | "mint" | "metadata" | "done";

const STEP_LABEL: Record<Step, string> = {
  idle: "",
  document: "1/3 · Envoi du document sur IPFS…",
  mint: "2/3 · Création de la pièce on-chain (signature dans Phantom)…",
  metadata: "3/3 · Publication de la fiche JSON sur IPFS…",
  done: "",
};

const MAX_NAME_BYTES = 32;
const CID_PATTERN = /^[A-Za-z0-9]{1,64}$/;

export function NewPartPage() {
  const { publicKey } = useWallet();
  const { program, canSign } = useProgram();

  const [name, setName] = useState("");
  const [partType, setPartType] = useState<PartTypeKey>("occasion");
  const [euros, setEuros] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [manualCid, setManualCid] = useState("");
  const [step, setStep] = useState<Step>("idle");
  const [error, setError] = useState<string>();
  const [warning, setWarning] = useState<string>();
  const [created, setCreated] = useState<string>();

  const nameBytes = new TextEncoder().encode(name).length;
  const cents = Math.round(Number(euros.replace(",", ".")) * 100);

  const validate = (): string | undefined => {
    if (!name.trim() || nameBytes > MAX_NAME_BYTES) return "Le nom doit faire entre 1 et 32 octets.";
    if (!Number.isFinite(cents) || cents <= 0) return "La valeur doit être supérieure à zéro.";
    if (!file && !CID_PATTERN.test(manualCid)) return "Joignez un document ou indiquez un CID IPFS valide.";
    return undefined;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setWarning(undefined);
    const invalid = validate();
    if (invalid) return setError(invalid);

    try {
      // 1. Reference document: its CID is the part's `hash`, stored on-chain.
      let cid = manualCid.trim();
      if (file) {
        setStep("document");
        cid = (await uploadToIpfs(file, file.name)).cid;
      }

      // 2. Mint: the part PDA is derived from the current part counter.
      setStep("mint");
      const config = await program.account.config.fetch(configPda());
      const part = partPda(config.partCount);
      await program.methods
        .mintPart(name.trim(), { [partType]: {} } as never, new BN(cents), cid)
        .accountsPartial({
          owner: publicKey!,
          config: configPda(),
          userProfile: userPda(publicKey!),
          part,
        })
        .rpc();

      // 3. Metadata JSON snapshot, built from the account as stored on-chain.
      setStep("metadata");
      try {
        const metadata = buildMetadata(await program.account.part.fetch(part));
        await uploadJsonToIpfs(metadata, `part-${part.toBase58()}.json`);
      } catch (err) {
        // The part exists on-chain: stay here to show why the JSON is missing.
        setStep("done");
        setCreated(part.toBase58());
        setWarning(`Pièce créée, mais la fiche JSON n'a pas pu être publiée : ${describeError(err)}`);
        return;
      }

      setStep("done");
      navigate({ name: "part", address: part.toBase58() });
    } catch (err) {
      console.error(err);
      setStep("idle");
      setError(describeError(err));
    }
  };

  const busy = step !== "idle" && step !== "done";

  return (
    <>
      <StatusPanel />
      <section className="card">
        <h2>Nouvelle pièce</h2>
        {!canSign ? (
          <p className="muted">Connectez votre wallet pour créer une pièce.</p>
        ) : (
          <form className="form" onSubmit={submit}>
            <label>
              Nom
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Alternateur Valeo 14V" />
              <small className={nameBytes > MAX_NAME_BYTES ? "error" : "muted"}>
                {nameBytes} / {MAX_NAME_BYTES} octets
              </small>
            </label>

            <fieldset>
              <legend>Catégorie</legend>
              <div className="segmented">
                {(Object.keys(PART_TYPE_LABELS) as PartTypeKey[]).map((key, i) => (
                  <label key={key} className={partType === key ? "segmented__item segmented__item--on" : "segmented__item"}>
                    <input type="radio" name="partType" value={key} checked={partType === key} onChange={() => setPartType(key)} />
                    <span>{PART_TYPE_LABELS[key]}</span>
                    <small>Niveau {i + 1}</small>
                  </label>
                ))}
              </div>
            </fieldset>

            <label>
              Valeur (€)
              <input inputMode="decimal" value={euros} onChange={(e) => setEuros(e.target.value)} placeholder="180,00" />
            </label>

            <label>
              Document de référence (facture, certificat, photo)
              <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              <small className="muted">Envoyé sur IPFS ; son CID est enregistré on-chain.</small>
            </label>

            {!file && (
              <label>
                … ou CID IPFS d'un document déjà publié
                <input value={manualCid} onChange={(e) => setManualCid(e.target.value)} placeholder="bafkrei…" />
              </label>
            )}

            <div className="actions">
              <button type="submit" disabled={busy}>
                Créer la pièce
              </button>
              <a className="button button--secondary" href={href({ name: "parts" })}>
                Annuler
              </a>
            </div>
            {busy && <p className="notice notice--pending">{STEP_LABEL[step]}</p>}
            {error && <p className="notice notice--error">{error}</p>}
            {warning && (
              <p className="notice notice--pending">
                {warning}{" "}
                {created && <a href={href({ name: "part", address: created })}>Voir la pièce</a>}
              </p>
            )}
            {manualCid && CID_PATTERN.test(manualCid) && (
              <p className="muted">
                Aperçu : <a href={ipfsUrl(manualCid)} target="_blank" rel="noreferrer">{manualCid}</a>
              </p>
            )}
          </form>
        )}
      </section>
    </>
  );
}
