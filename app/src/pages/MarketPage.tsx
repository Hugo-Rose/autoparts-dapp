import { useState, type FormEvent } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { PartTypeBadge } from "../components/PartTypeBadge";
import { TxStatus } from "../components/TxStatus";
import { shortKey, formatDate, formatEuros } from "../lib/format";
import { href } from "../lib/router";
import { useTransaction } from "../lib/useTransaction";
import { useConfig } from "../solana/accounts";
import { useIncomingOffers, useMyOffers } from "../solana/offers";
import { useMyParts } from "../solana/parts";
import { configPda, offerPda, useProgram, userPda } from "../solana/program";

export function MarketPage() {
  const { publicKey } = useWallet();

  return (
    <>
      {publicKey && <CreateOfferSection />}
      {publicKey && <IncomingOffersSection />}
      {publicKey && <MyOffersSection />}
      {!publicKey && (
        <section className="card">
          <p className="muted">Connectez votre wallet pour accéder au marché.</p>
        </section>
      )}
    </>
  );
}

function CreateOfferSection() {
  const { program } = useProgram();
  const { publicKey } = useWallet();
  const parts = useMyParts();
  const { state, run } = useTransaction();
  const [makerPartAddr, setMakerPartAddr] = useState("");
  const [takerPartAddr, setTakerPartAddr] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!publicKey) return;
    const makerPart = new PublicKey(makerPartAddr);
    const takerPart = new PublicKey(takerPartAddr);
    const offer = offerPda(publicKey, makerPart);

    await run(
      () =>
        program.methods
          .createOffer()
          .accountsPartial({
            maker: publicKey,
            config: configPda(),
            makerProfile: userPda(publicKey),
            makerPart,
            owner: publicKey,
            takerPart,
            offer,
          })
          .rpc(),
      "Offre créée."
    );
  };

  return (
    <section className="card">
      <h2>Proposer un échange</h2>
      <form className="form" onSubmit={submit}>
        <label>
          Votre pièce
          <select value={makerPartAddr} onChange={(e) => setMakerPartAddr(e.target.value)}>
            <option value="">— choisir —</option>
            {parts.data?.map(({ publicKey: addr, account }) => (
              <option key={addr.toBase58()} value={addr.toBase58()}>
                #{account.id.toString()} {account.name} ({formatEuros(account.value.toNumber())})
              </option>
            ))}
          </select>
        </label>
        <label>
          Pièce souhaitée (adresse)
          <input
            value={takerPartAddr}
            onChange={(e) => setTakerPartAddr(e.target.value)}
            placeholder="Adresse du compte Part"
          />
        </label>
        <button type="submit" disabled={state.pending || !makerPartAddr || !takerPartAddr}>
          Créer l'offre
        </button>
      </form>
      <TxStatus state={state} />
    </section>
  );
}

function IncomingOffersSection() {
  const { program } = useProgram();
  const { publicKey } = useWallet();
  const incoming = useIncomingOffers();
  const { state, run } = useTransaction();

  const accept = async (offerAddr: PublicKey, makerPart: PublicKey, takerPart: PublicKey, maker: PublicKey) => {
    if (!publicKey) return;
    await run(
      () =>
        program.methods
          .acceptOffer()
          .accountsPartial({
            taker: publicKey,
            config: configPda(),
            maker,
            makerProfile: userPda(maker),
            takerProfile: userPda(publicKey),
            makerPart,
            takerPart,
            offer: offerAddr,
          })
          .rpc(),
      "Échange effectué."
    );
    incoming.refresh();
  };

  if (!incoming.data?.length) return null;

  return (
    <section className="card">
      <h2>Offres reçues</h2>
      <ul className="offer-list">
        {incoming.data.map(({ publicKey: addr, account }) => (
          <OfferRow
            key={addr.toBase58()}
            offer={account}
            action={
              <button
                className="button"
                disabled={state.pending}
                onClick={() => accept(addr, account.makerPart, account.takerPart, account.maker)}
              >
                Accepter
              </button>
            }
          />
        ))}
      </ul>
      <TxStatus state={state} />
    </section>
  );
}

function MyOffersSection() {
  const { program } = useProgram();
  const { publicKey } = useWallet();
  const myOffers = useMyOffers();
  const { state, run } = useTransaction();

  const cancel = async (offerAddr: PublicKey) => {
    if (!publicKey) return;
    await run(
      () =>
        program.methods
          .cancelOffer()
          .accountsPartial({ maker: publicKey, offer: offerAddr })
          .rpc(),
      "Offre annulée."
    );
    myOffers.refresh();
  };

  if (!myOffers.data?.length) return null;

  return (
    <section className="card">
      <h2>Mes offres en cours</h2>
      <ul className="offer-list">
        {myOffers.data.map(({ publicKey: addr, account }) => (
          <OfferRow
            key={addr.toBase58()}
            offer={account}
            action={
              <button
                className="button--secondary"
                disabled={state.pending}
                onClick={() => cancel(addr)}
              >
                Annuler
              </button>
            }
          />
        ))}
      </ul>
      <TxStatus state={state} />
    </section>
  );
}

function OfferRow({ offer, action }: { offer: any; action: React.ReactNode }) {
  return (
    <li className="offer-row">
      <div>
        <span className="muted">De</span>{" "}
        <code>{shortKey(offer.maker)}</code>{" "}
        <span className="muted">pièce</span>{" "}
        <a href={href({ name: "part", address: offer.makerPart.toBase58() })}>
          <code>{shortKey(offer.makerPart)}</code>
        </a>
      </div>
      <div>
        <span className="muted">Contre pièce</span>{" "}
        <a href={href({ name: "part", address: offer.takerPart.toBase58() })}>
          <code>{shortKey(offer.takerPart)}</code>
        </a>{" "}
        <span className="muted">de</span>{" "}
        <code>{shortKey(offer.taker)}</code>
      </div>
      <div className="muted">{formatDate(offer.createdAt.toNumber())}</div>
      {action}
    </li>
  );
}
