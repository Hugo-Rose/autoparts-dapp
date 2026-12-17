import { useWallet } from "@solana/wallet-adapter-react";
import { PartTypeBadge } from "../components/PartTypeBadge";
import { StatusPanel } from "../components/StatusPanel";
import { formatDate, formatEuros } from "../lib/format";
import { href } from "../lib/router";
import { useConfig } from "../solana/accounts";
import { useMyParts } from "../solana/parts";

export function MyPartsPage() {
  const { publicKey } = useWallet();
  const parts = useMyParts();
  const config = useConfig();
  const max = config.data?.maxParts ?? 4;
  const count = parts.data?.length ?? 0;

  return (
    <>
      <StatusPanel onChange={parts.refresh} />
      <section className="card">
        <div className="section-head">
          <h2>Mes pièces</h2>
          {publicKey && (
            <span className="muted">
              {count} / {max}
            </span>
          )}
          {publicKey && count < max && (
            <a className="button" href={href({ name: "new" })}>
              Nouvelle pièce
            </a>
          )}
        </div>

        {!publicKey ? (
          <p className="muted">Connectez votre wallet pour voir vos pièces.</p>
        ) : parts.error ? (
          <p className="notice notice--error">Lecture des pièces impossible.</p>
        ) : parts.loading && !parts.data ? (
          <p className="muted">Chargement…</p>
        ) : count === 0 ? (
          <p className="muted">Aucune pièce pour l'instant.</p>
        ) : (
          <ul className="part-grid">
            {parts.data!.map(({ publicKey: address, account }) => (
              <li key={address.toBase58()}>
                <a className="part-card" href={href({ name: "part", address: address.toBase58() })}>
                  <div className="part-card__top">
                    <PartTypeBadge partType={account.partType} />
                    <span className="muted">#{account.id.toString()}</span>
                  </div>
                  <strong className="part-card__name">{account.name}</strong>
                  <span>{formatEuros(account.value.toNumber())}</span>
                  <span className="muted">Créée le {formatDate(account.createdAt.toNumber())}</span>
                  <span className="muted">
                    {account.previousOwners.length === 0
                      ? "Premier propriétaire"
                      : `${account.previousOwners.length} propriétaire(s) précédent(s)`}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
