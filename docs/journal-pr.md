# Journal des pull requests

## A1 – Initialiser le workspace Anchor, la structure et le README · PR #1 (https://github.com/Hugo-Rose/autoparts-dapp/pull/1)

- **Ce qui a été fait**
  - Workspace Anchor 1.2.2 généré par `anchor init` : `Anchor.toml`, `Cargo.toml`, `rust-toolchain.toml` (Rust 1.89.0), `package.json`, `tsconfig.json`, `migrations/deploy.ts`.
  - Programme `programs/autoparts` réduit à la structure du plan : `lib.rs`, `constants.rs`, `errors.rs`, `state.rs`, `instructions.rs` (vides), `#[program]` sans instruction.
  - Test de fumée `tests/setup.test.ts`, script de test d'`Anchor.toml` restreint à `tests/**/*.test.ts`.
  - `npm test` = `anchor test --validator legacy`, `npm run build` = `anchor build`.
  - README : prérequis (WSL2), gestion du program ID, commandes, structure.
- **Pourquoi ces choix**
  - Anchor 1.2.2 est la version installée par `avm install latest` ; le plan ne fixait pas de version. Le client TypeScript de cette version est `@anchor-lang/core` (et non plus `@coral-xyz/anchor`), il sert aux tests et servira au front.
  - Le modèle « counter » est supprimé plutôt que gardé : un faux `initialize` aurait été confondu avec celui d'A6.
  - Validateur : Anchor 1.x démarre Surfpool par défaut. On garde `solana-test-validator`, fourni avec la CLI Solana : un outil de moins à installer en local et en CI. Aucune clé d'`Anchor.toml` ne permet ce choix, d'où le flag `--validator legacy` dans `npm test`.
  - Mocha 9 (version du modèle) plante sous Node 26 (`yargs` chargé comme module ES) : passage à Mocha 11 et ts-mocha 11.
  - `security.json` (métadonnées de sécurité remplies d'exemples fictifs) n'est pas versionné ; la keypair du programme non plus (c'est une clé privée).
- **Contraintes du sujet couvertes** : aucune directement (socle technique), prépare la 6 (tests).
- **Tests ajoutés**
  - `setup › deploys the program at the declared address` → le compte du programme existe sur le validateur local et il est exécutable.
  - `setup › exposes an IDL matching the program id` → l'adresse de l'IDL utilisé par le client TypeScript est celle du programme.
- **À savoir pour l'oral**
  - *Qu'est-ce que le program ID et d'où vient-il ?* La clé publique de `target/deploy/autoparts-keypair.json`, recopiée dans `declare_id!` et `Anchor.toml` ; Anchor vérifie à chaque appel que le programme exécuté est bien celui attendu.
  - *Pourquoi un test qui ne teste « rien » ?* Il valide toute la chaîne build → déploiement → IDL → client avant d'écrire de la logique ; si la CI casse plus tard, on sait que ce n'est pas l'outillage.
  - *Pourquoi `overflow-checks = true` ?* En release, Rust ignore sinon les dépassements d'entiers ; ici le programme échoue plutôt que de calculer un compteur ou une valeur faux.
- **Points ouverts / dette technique**
  - La keypair du programme doit être transmise à Hamza par un canal privé (sinon `anchor keys sync` en local).
  - Pas encore de CI : A1 n'a été testé qu'en local (WSL2 Ubuntu 26.04).
