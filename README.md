# AutoParts DApp – traçabilité de pièces automobiles sur Solana

Projet Web3 SUPINFO réalisé en binôme.

## Description

AutoParts DApp enregistre chaque pièce automobile comme un compte on-chain sur Solana.
Une pièce possède une catégorie (**Occasion**, **Reconditionnée**, **Certifiée**), une valeur,
un document de référence stocké sur IPFS (CID), un historique de ses propriétaires et
des horodatages de création et de dernier transfert.

Règles principales :

- un utilisateur possède **4 pièces au maximum** ;
- les pièces peuvent être transférées et échangées ; l'historique des propriétaires est conservé ;
- un **cooldown de 5 minutes** entre deux actions et un **verrou de 10 minutes** après acquisition ;
- les paramètres (`max_parts`, `cooldown_secs`, `lock_secs`) sont stockés dans un compte `Config`
  et restent modifiables ;
- les métadonnées JSON (`name`, `type`, `value`, `hash`, `previousOwners`, `createdAt`,
  `lastTransferAt`) sont publiées sur IPFS.

## Équipe

| Membre | Rôle |
| --- | --- |
| Hugo Rose | Partie A : cycle de vie des pièces (setup, enregistrement, mint, transfert, historique, IPFS, front de base) |
| Hamza | Partie B : marché d'échange et règles temporelles (offres, conversions, cooldown, lock) |

## Organisation

- Plan de répartition détaillé : [`docs/plan.md`](docs/plan.md).
- GitHub Flow : `main` protégée, une branche par tâche (`<type>/<sujet>`), fusion par pull request relue
  par l'autre membre, CI verte obligatoire.
- Commits au format [Conventional Commits](https://www.conventionalcommits.org/).
- Jalons taggés : `v0.1-setup`, `v0.5-partie-a`, `v1.0-rendu`.

## Stack

- **Programme on-chain** : Rust, [Anchor](https://www.anchor-lang.com/), Solana
- **Tests** : TypeScript, Mocha/Chai, `solana-bankrun` pour les règles temporelles
- **Stockage décentralisé** : IPFS via Pinata
- **Front** : React + Vite, `@solana/wallet-adapter` (Phantom), `@coral-xyz/anchor`
- **CI** : GitHub Actions

## Démarrage

Les instructions d'installation et de lancement seront ajoutées avec le workspace Anchor (tâche A1).
