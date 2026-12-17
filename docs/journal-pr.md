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

## A2 – CI GitHub Actions (anchor build + anchor test) · PR #2 (https://github.com/Hugo-Rose/autoparts-dapp/pull/2)

- **Ce qui a été fait**
  - `.github/workflows/ci.yml` : un job `anchor build + test` sur chaque pull request et chaque push sur `main`.
  - Installation reproductible : Rust via `rust-toolchain.toml`, Solana CLI 4.1.2 (installeur Anza versionné), Anchor 1.2.2 (binaire précompilé de la release GitHub), Node 26.
  - Caches GitHub Actions : registre cargo, `target/`, platform-tools Solana, CLI Solana, cache npm.
  - Génération d'une keypair de programme en CI + `anchor keys sync`, puis `anchor build` qui échoue au moindre warning, puis `npm test -- --skip-build`.
  - Badge CI dans le README.
- **Pourquoi ces choix**
  - Binaire Anchor téléchargé plutôt que `cargo install avm` : quelques secondes au lieu de plusieurs minutes de compilation par run.
  - Versions épinglées (Solana, Anchor, Rust) : la CI reproduit exactement l'environnement local ; un `latest` pourrait casser la CI sans changement de code.
  - Keypair générée en CI : la vraie n'est pas versionnée (clé privée). `anchor keys sync` aligne `declare_id!` et `Anchor.toml` sur la clé du run ; rien n'est recommité.
  - Warnings traités comme des erreurs : consigne « vert sans avertissement ».
  - Écarté : un job séparé build / test (artefacts à transférer entre jobs, plus lent pour un petit programme) ; Surfpool (installation supplémentaire).
- **Contraintes du sujet couvertes** : 6 (les tests tournent automatiquement sur chaque PR).
- **Tests ajoutés** : aucun nouveau test ; le workflow exécute `setup.test.ts` (2 tests) et tous les tests à venir.
- **À savoir pour l'oral**
  - *Que se passe-t-il si quelqu'un pousse un code qui ne compile pas ?* La PR affiche un check rouge ; la règle du projet interdit la fusion tant que la CI n'est pas verte.
  - *Pourquoi la CI n'a-t-elle pas la keypair du programme ?* C'est une clé privée ; pour des tests sur validateur local, n'importe quelle adresse convient tant que `declare_id!` et `Anchor.toml` sont alignés, ce que fait `anchor keys sync`.
  - *Comment la CI obtient-elle le validateur local ?* `solana-test-validator` est fourni par la CLI Solana ; `anchor test --validator legacy` le démarre, déploie le programme puis lance Mocha.
- **Points ouverts / dette technique**
  - Le check CI n'est pas encore déclaré « obligatoire » dans la protection de `main` ; la règle est appliquée manuellement.
  - Le front (A12) devra ajouter son propre build à la CI.
