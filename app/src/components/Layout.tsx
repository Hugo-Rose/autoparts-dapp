import type { ReactNode } from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { CLUSTER_LABEL } from "../config";
import { href, type Route } from "../lib/router";
import { shortKey } from "../lib/format";
import { PROGRAM_ID } from "../solana/program";

const NAV: { label: string; route: Route }[] = [
  { label: "Mes pièces", route: { name: "parts" } },
  { label: "Nouvelle pièce", route: { name: "new" } },
  { label: "Marché", route: { name: "market" } },
];

export function Layout({ route, children }: { route: Route; children: ReactNode }) {
  return (
    <div className="layout">
      <header className="header">
        <a className="brand" href={href({ name: "parts" })}>
          <span className="brand__mark" aria-hidden>
            ⚙
          </span>
          AutoParts
          <span className="brand__sub">traçabilité de pièces auto</span>
        </a>
        <nav className="nav">
          {NAV.map((item) => (
            <a
              key={item.label}
              href={href(item.route)}
              className={item.route.name === route.name ? "nav__link nav__link--active" : "nav__link"}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <WalletMultiButton />
      </header>
      <main className="main">{children}</main>
      <footer className="footer">
        Réseau : <strong>{CLUSTER_LABEL}</strong> · Programme : <code>{shortKey(PROGRAM_ID)}</code>
      </footer>
    </div>
  );
}
