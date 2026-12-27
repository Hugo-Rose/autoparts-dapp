# AutoParts DApp – traçabilité de pièces automobiles sur Solana

[![CI](https://github.com/Hugo-Rose/autoparts-dapp/actions/workflows/ci.yml/badge.svg)](https://github.com/Hugo-Rose/autoparts-dapp/actions/workflows/ci.yml)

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
- Cas d'usage, règles métier et règles de conversion : [`docs/cas-usage.md`](docs/cas-usage.md).
- Rapport technique : [`docs/rapport-technique.md`](docs/rapport-technique.md).
- Journal des pull requests : [`docs/journal-pr.md`](docs/journal-pr.md).
- GitHub Flow : `main` protégée, une branche par tâche (`<type>/<sujet>`), fusion par pull request relue
  par l'autre membre, CI verte obligatoire (les deux jobs de la CI sont des status checks requis,
  branche à jour avec `main` exigée ; configuration versionnée dans `.github/branch-protection.json`,
  appliquée par `scripts/protect-main.sh`).
- Commits au format [Conventional Commits](https://www.conventionalcommits.org/).
- Jalons taggés : `v0.1-setup`, `v0.5-partie-a`, `v1.0-rendu`.

## Stack

- **Programme on-chain** : Rust, [Anchor](https://www.anchor-lang.com/), Solana
- **Tests** : TypeScript, Mocha/Chai sur `solana-test-validator` ; durées réduites via `update_config` pour les règles temporelles
- **Stockage décentralisé** : IPFS via Pinata
- **Front** : React + Vite, `@solana/wallet-adapter` (Phantom), client Anchor `@anchor-lang/core` (le même que les tests)
- **CI** : GitHub Actions

## Démarrage

### Prérequis

Sous Windows, travailler dans **WSL2 (Ubuntu)** et cloner le dépôt côté Linux (`~/autoparts-dapp`),
pas sur `/mnt/c` ou `/mnt/d` : les builds y sont beaucoup plus rapides.

| Outil | Version utilisée | Installation |
| --- | --- | --- |
| Rust | toolchain fixée par `rust-toolchain.toml` (1.89.0) | `curl https://sh.rustup.rs -sSf \| sh` |
| Solana CLI (Agave) | 4.1.x | `sh -c "$(curl -sSfL https://release.anza.xyz/stable/install)"` |
| Anchor CLI | 1.2.2 | `cargo install --git https://github.com/coral-xyz/anchor avm --locked && avm install 1.2.2 && avm use 1.2.2` |
| Node.js / npm | 26.x / 11.x | via [nvm](https://github.com/nvm-sh/nvm) |

Paquets système Ubuntu : `build-essential pkg-config libudev-dev llvm libclang-dev protobuf-compiler libssl-dev`.

Un wallet local est nécessaire pour les tests : `solana-keygen new --no-bip39-passphrase`.

### Program ID

L'adresse du programme est fixée dans `declare_id!` (`programs/autoparts/src/lib.rs`) et dans `Anchor.toml`.
La keypair correspondante, `target/deploy/autoparts-keypair.json`, n'est **pas** versionnée : elle est
transmise entre membres par un canal privé. Sans elle, `anchor build` en génère une nouvelle ; lancer alors
`anchor keys sync` en local, sans committer le changement d'ID.

### Lancer le projet

```bash
npm install
npm run build   # anchor build
npm test        # anchor test sur solana-test-validator
```

`npm test` lance `anchor test --validator legacy`. Anchor 1.x utilise par défaut le validateur Surfpool ;
le projet reste sur `solana-test-validator`, fourni avec la CLI Solana.

### Structure

```
programs/autoparts/src/
├── lib.rs            # point d'entrée, declare_id!, liste des instructions
├── constants.rs      # seeds et paramètres par défaut
├── errors.rs         # codes d'erreur
├── state/
│   ├── config.rs     # Config (admin, limites, durées)
│   ├── user_profile.rs # UserProfile (compteur de pièces)
│   ├── part.rs       # Part (métadonnées, historique, timing)
│   └── offer.rs      # TradeOffer (offre d'échange ciblée)
└── instructions/
    ├── initialize.rs     # crée la Config (partie A)
    ├── register_user.rs  # crée le UserProfile (partie A)
    ├── update_config.rs  # modifie les paramètres (partie A)
    ├── mint_part.rs      # crée une pièce (partie A)
    ├── transfer_part.rs  # transfère une pièce (partie A, timing B)
    ├── timing.rs         # helpers cooldown/lock (partie B)
    ├── trade_rules.rs    # règles de conversion, offres périmées (partie B)
    ├── create_offer.rs   # crée une offre d'échange (partie B)
    ├── cancel_offer.rs   # annule une offre (partie B)
    └── accept_offer.rs   # accepte une offre, swap atomique (partie B)
tests/                # 67 tests Mocha/TypeScript (*.test.ts)
metadata/             # format JSON des métadonnées et script d'upload IPFS (Pinata)
app/                  # front React + Vite (voir app/README.md)
docs/
├── plan.md           # plan de répartition Git
├── cas-usage.md      # cas d'usage et règles métier
├── rapport-technique.md # rapport technique (parties A et B)
├── couverture.md     # matrice de couverture des tests
└── journal-pr.md     # journal des pull requests
```

### Front

```bash
cd app && npm install && npm run dev   # http://localhost:5173, validateur local requis
```

Détails (Phantom sur localnet, variables `VITE_*`, synchronisation de l'IDL) : [`app/README.md`](app/README.md).

## Documentation

- [Plan de répartition](docs/plan.md) — tâches, branches, responsabilités
- [Cas d'usage](docs/cas-usage.md) — acteurs, règles métier, scénarios, règles de conversion
- [Rapport technique](docs/rapport-technique.md) — architecture, modèle de données, instructions, tests
- [Matrice de couverture](docs/couverture.md) — 67 tests, tous les codes d'erreur couverts
- [Journal des PR](docs/journal-pr.md) — historique des pull requests
