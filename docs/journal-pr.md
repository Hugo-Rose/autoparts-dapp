# Journal des pull requests

## Résumé de la partie A (Hugo) · tag `v0.5-partie-a`

Les 14 tâches de la partie A sont fusionnées dans `main` (squash) ; de A2 à A14, chaque fusion a eu lieu avec une CI verte (A1 précède la CI et a été testée en local).
État final : programme Anchor de 5 instructions (initialize, update_config, register_user, mint_part, transfer_part), 37 tests Mocha verts, front React avec 3 écrans,
script IPFS, rapport technique (sections A).

| Tâche | Branche | PR | Statut |
| --- | --- | --- | --- |
| A1 – Workspace Anchor, structure, README | `chore/setup` | [#1](https://github.com/Hugo-Rose/autoparts-dapp/pull/1) | fusionnée (avant la CI : testée en local) |
| A2 – CI GitHub Actions | `chore/ci` | [#2](https://github.com/Hugo-Rose/autoparts-dapp/pull/2) | fusionnée, CI verte |
| A3 – Cas d'usage et règles de conversion | `docs/cas-usage` | [#3](https://github.com/Hugo-Rose/autoparts-dapp/pull/3) | fusionnée, CI verte |
| A4 – `Config`, `UserProfile`, constantes, erreurs | `feat/state-user` | [#4](https://github.com/Hugo-Rose/autoparts-dapp/pull/4) | fusionnée, CI verte |
| A5 – Compte `Part` | `feat/state-part` | [#5](https://github.com/Hugo-Rose/autoparts-dapp/pull/5) | fusionnée, CI verte |
| A6 – `initialize`, `update_config`, `register_user` | `feat/register` | [#6](https://github.com/Hugo-Rose/autoparts-dapp/pull/6) | fusionnée, CI verte |
| A7 – `mint_part` | `feat/mint-part` | [#7](https://github.com/Hugo-Rose/autoparts-dapp/pull/7) | fusionnée, CI verte |
| A9 – Helpers + tests enregistrement, mint, limite | `test/parts` | [#8](https://github.com/Hugo-Rose/autoparts-dapp/pull/8) | fusionnée, CI verte |
| A8 – `transfer_part` | `feat/transfer` | [#9](https://github.com/Hugo-Rose/autoparts-dapp/pull/9) | fusionnée, CI verte |
| A10 – Tests transfert et historique | `test/transfer` | [#10](https://github.com/Hugo-Rose/autoparts-dapp/pull/10) | fusionnée, CI verte |
| A11 – Script d'upload IPFS | `feat/ipfs` | [#11](https://github.com/Hugo-Rose/autoparts-dapp/pull/11) | fusionnée, CI verte |
| A12 – Socle front | `feat/app-base` | [#12](https://github.com/Hugo-Rose/autoparts-dapp/pull/12) | fusionnée, CI verte (1er run rouge : bug du contrôle d'IDL, corrigé avant fusion) |
| A13 – Écrans pièces | `feat/app-parts-screens` ⚠ | [#13](https://github.com/Hugo-Rose/autoparts-dapp/pull/13) | fusionnée, CI verte |
| A14 – Rapport technique (sections A) | `docs/rapport-a` | [#14](https://github.com/Hugo-Rose/autoparts-dapp/pull/14) | fusionnée, CI verte |

Ordre suivi : A9 avant A8 (autorisé par les dépendances) pour tester `mint_part` avant d'écrire le transfert.

### Suivis après le tag

| Suivi | PR | Statut |
| --- | --- | --- |
| README : client Anchor du front `@anchor-lang/core` | [#16](https://github.com/Hugo-Rose/autoparts-dapp/pull/16) | fusionnée, CI verte |
| `initialize` réservé à l'upgrade authority | [#17](https://github.com/Hugo-Rose/autoparts-dapp/pull/17) | fusionnée, CI verte |
| Jobs CI déclarés status checks obligatoires sur `main` | [#18](https://github.com/Hugo-Rose/autoparts-dapp/pull/18) | fusionnée, CI verte |
| Issues B1 à B9 (#19 à #27) + journal | [#28](https://github.com/Hugo-Rose/autoparts-dapp/pull/28) | fusionnée, CI verte |

**À partir de la partie B, plus de fusion avec `--admin`** : chaque PR attend l'approbation de l'autre membre et les deux checks CI.

### Points ouverts

**Organisation et Git**

1. **Aucune PR de la partie A (ni les suivis #16 à #28) n'a été relue par Hamza** : toutes ont été fusionnées avec `gh pr merge --squash --admin`, comme demandé. Hamza peut encore commenter les PR fusionnées. À partir de la partie B, fusion uniquement après relecture.
2. ~~La CI n'est pas déclarée « check obligatoire »~~ : **résolu** par #18. Reste : `enforce_admins` est à `false`, donc un admin peut encore contourner la règle.
3. Les commits squashés sur `main` sont attribués à l'adresse principale du compte GitHub (`rosehugo15@…`) alors que les commits locaux utilisent l'adresse noreply : `git shortlog -sne` affiche deux lignes pour Hugo, toutes deux rattachées au compte `Hugo-Rose`.
4. Les messages de squash reprennent les trailers `Co-Authored-By: Claude` des commits de branche : Claude apparaît comme co-auteur sur `main`. Décision à prendre (garder, ou l'assumer explicitement à l'oral).
5. A13 a été faite sur `feat/app-parts-screens` au lieu de `feat/app-parts` : cette branche était déjà extraite dans un worktree `/home/hugo/autoparts-a13` d'origine inconnue (propre, aucune modification), laissé intact. À vérifier puis supprimer (`git worktree remove /home/hugo/autoparts-a13 && git branch -D feat/app-parts`).
6. Issues : **résolu pour la partie B** (#19 à #27, label `partie-b`, assignées à Hamza). Les tâches A, déjà terminées, n'ont pas d'issue. Le tableau GitHub Projects n'est pas créé (`gh project` demande le scope `project` sur le jeton).
7. Hamza est collaborateur (écriture) mais pas admin : il faudrait une organisation GitHub.
8. La keypair du programme (`target/deploy/autoparts-keypair.json`) doit être transmise à Hamza par un canal privé.
9. ~~Le dossier Windows `D:\Projets\autoparts-dapp` n'est plus à jour~~ : il a été resynchronisé sur `main`. Le dépôt de travail reste `~/autoparts-dapp` dans WSL.

**Programme**

10. ~~`initialize` appelable par n'importe qui~~ : **résolu** par #17 (réservé à l'upgrade authority). Pour la démo locale, lancer le validateur avec `--upgradeable-program` (voir `app/README.md`).
11. Baisser `max_parts` sous le nombre de pièces déjà possédées ne retire rien (l'utilisateur ne peut juste plus en recevoir).
12. Règles de conversion C1 à C5 (`docs/cas-usage.md`) à valider par Hamza avant B4.
13. Partie B : brancher cooldown et lock (`timing.rs`) sur `mint_part` / `transfer_part` ; les tests de `transfer.test.ts` qui enchaînent les transferts devront alors passer `cooldown_secs` à 0 via `update_config` ou utiliser bankrun.

**IPFS et front**

14. Aucun upload réel vers Pinata n'a été testé (pas de clé dans l'environnement de développement) : à valider avec une vraie clé (`npm run ipfs -- json metadata/examples/demarreur-certifie.json`).
15. Les parcours signés avec Phantom (création, transfert depuis le front) n'ont pas pu être testés automatiquement ; la logique on-chain est couverte par les tests Anchor, la lecture par une vérification Playwright.
16. Le proxy Pinata n'existe qu'avec `vite dev` / `vite preview` (pas d'hébergement statique sans fonction serveur).
17. Pas de tests automatisés du front.

---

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

## A3 – Cas d'usage et règles de conversion entre catégories · PR #3 (https://github.com/Hugo-Rose/autoparts-dapp/pull/3)

- **Ce qui a été fait**
  - `docs/cas-usage.md` : contexte (confiance sur le marché de la pièce d'occasion), quatre acteurs (administrateur, particulier, garage, vérificateur).
  - Les trois niveaux de tokenisation : 1 Occasion, 2 Reconditionnée, 3 Certifiée, avec le document IPFS attendu pour chacun.
  - Règles métier R1 à R9 (enregistrement, 4 pièces max, validation des champs, propriétaire seul à transférer, historique borné à 10, cooldown, lock, horloge on-chain), avec l'instruction qui applique chacune.
  - Règles de conversion C1 à C5 pour `accept_offer` (partie B) ; cinq scénarios (S1 à S5) ; hors périmètre.
  - README : liens vers le cas d'usage et ce journal.
- **Pourquoi ces choix**
  - Échange 1 contre 1 : le nombre de pièces de chaque participant ne change pas, la limite de 4 reste respectée sans cas particulier.
  - C2 (écart d'un niveau, la pièce de niveau inférieur doit valoir au moins autant) et C3 (Occasion ↔ Certifiée interdit) : une règle simple, vérifiable on-chain avec deux comparaisons, qui empêche de « monter » de catégorie gratuitement. Écartés : un taux de conversion pondéré par catégorie (plus difficile à expliquer et à tester) et une montée de catégorie par l'administrateur (nouvelle instruction hors plan).
  - La catégorie est immuable après le mint : la traçabilité repose sur le document fourni à la création.
  - Historique borné à 10 propriétaires : un compte Solana a une taille fixe allouée à la création ; une liste non bornée est impossible.
- **Contraintes du sujet couvertes** : 1 (niveaux), 2 (règles d'échange, spécifiées), 3 (limite de 4), 4 (cooldown/lock, spécifiés), 5 (document IPFS).
- **Tests ajoutés** : aucun (documentation) ; CI verte.
- **À savoir pour l'oral**
  - *Pourquoi interdire Occasion ↔ Certifiée ?* Pour ne pas sauter l'étape de reconditionnement : on ne gagne qu'un niveau par échange, et seulement en cédant au moins autant de valeur.
  - *Qui garantit qu'une pièce « Certifiée » l'est vraiment ?* La catégorie est déclarative ; la preuve est le document IPFS (certificat) dont le CID est inscrit on-chain et donc infalsifiable après coup. Pas de KYC (hors périmètre).
  - *Pourquoi le paiement n'est-il pas géré ?* Le transfert matérialise la cession ; gérer le paiement demanderait un séquestre, hors du sujet.
- **Points ouverts / dette technique**
  - Les règles C1 à C5 sont une proposition : Hamza doit les valider avant B4 et mettre à jour le document s'il les change.

## A4 – Comptes Config et UserProfile, constantes et codes d'erreur · PR #4 (https://github.com/Hugo-Rose/autoparts-dapp/pull/4)

- **Ce qui a été fait**
  - `constants.rs` : seeds `CONFIG_SEED = "config"`, `USER_SEED = "user"` ; valeurs par défaut `DEFAULT_MAX_PARTS = 4`, `DEFAULT_COOLDOWN_SECS = 300`, `DEFAULT_LOCK_SECS = 600`, exposées dans l'IDL avec `#[constant]` (le front et les tests les lisent sans les recopier).
  - `errors.rs` : `InvalidConfig` (6000), `Unauthorized` (6001), `MaxPartsReached` (6002) ; commentaire « ajouter à la fin uniquement » pour Hamza.
  - `state/config.rs` : compte `Config` (`admin`, `max_parts`, `cooldown_secs`, `lock_secs`, `part_count`, `bump`), `validate_params` et `can_own_one_more`.
  - `state/user_profile.rs` : compte `UserProfile` (`owner`, `part_count`, `registered_at`, `bump`).
- **Pourquoi ces choix**
  - `Config` est un PDA unique (`["config"]`) : une seule configuration globale, retrouvable par tous sans connaître d'adresse. Les paramètres y sont stockés plutôt qu'en constantes compilées : on peut les changer sans redéployer (consigne « paramétrables »).
  - `part_count` dans `Config` sert d'identifiant incrémental pour les PDA des pièces (A5/A7) : adresses déterministes, pas de keypair à générer côté client.
  - `UserProfile.part_count` : la limite de 4 est vérifiée en O(1). Écarté : compter les comptes `Part` du propriétaire, impossible dans un programme (pas de requête sur l'état global) et non fiable côté client.
  - `bump` stocké dans chaque PDA : on revérifie l'adresse sans recalculer `find_program_address` (moins de calcul).
  - `#[derive(InitSpace)]` calcule la taille des comptes à partir des types, au lieu d'une taille codée à la main.
  - Durées en `i64` : même type que `Clock::unix_timestamp`, pas de conversion lors des comparaisons.
- **Contraintes du sujet couvertes** : 3 (compteur de pièces par utilisateur, `max_parts`), 4 (`cooldown_secs`, `lock_secs` stockés).
- **Tests ajoutés** : aucun dans cette PR, ces comptes ne sont encore utilisés par aucune instruction ; ils sont testés via `initialize` / `register_user` / `mint_part` (A9). `anchor build` sans warning, `npm test` vert.
- **À savoir pour l'oral**
  - *Qu'est-ce qu'un PDA ?* Une adresse dérivée des seeds et du program ID, sans clé privée : seul le programme peut signer pour elle, et n'importe qui peut la recalculer.
  - *Pourquoi ne jamais réordonner les erreurs ?* Anchor les numérote à partir de 6000 dans l'ordre de déclaration ; réordonner changerait les codes attendus par le front et les tests.
  - *Comment la taille du compte est-elle calculée ?* 8 octets de discriminant Anchor + `INIT_SPACE` généré par `InitSpace` (32 + 1 + 8 + 8 + 8 + 1 = 58 octets pour `Config`).
- **Points ouverts / dette technique**
  - `max_parts` est un `u8` : 255 pièces maximum par utilisateur, largement suffisant ici.

## A5 – Compte Part (métadonnées, historique, champs de la partie B) · PR #5 (https://github.com/Hugo-Rose/autoparts-dapp/pull/5)

- **Ce qui a été fait**
  - `state/part.rs` : enum `PartType { Occasion, Reconditionnee, Certifiee }` avec `level()` (1 à 3), utile aux règles de conversion C2/C3 de la partie B.
  - Compte `Part` : `owner`, `id`, `name` (32 octets max), `part_type`, `value` (centimes d'euro), `ipfs_cid` (64 caractères max), `previous_owners` (`Vec<Pubkey>`, 10 max), `created_at`, `last_transfer_at`, `locked_until`, `last_action_at`, `bump`.
  - `constants.rs` : `PART_SEED = "part"`, `MAX_NAME_LEN`, `MAX_CID_LEN`, `MAX_PREVIOUS_OWNERS`.
  - Taille du compte : 8 (discriminant) + 510 octets = 518 octets, soit environ 0,0045 SOL de rent-exemption.
- **Pourquoi ces choix**
  - Toutes les tailles sont bornées (`#[max_len]`) : un compte Solana a une taille fixée à sa création ; une `String` ou un `Vec` non borné est impossible.
  - `owner` en premier champ : le front liste les pièces d'un wallet avec un seul filtre `memcmp` à l'offset 8, sans lire tous les comptes.
  - PDA `["part", id]` avec un id séquentiel plutôt que `["part", owner, …]` : l'adresse d'une pièce ne change pas quand elle change de propriétaire, l'historique reste attaché à la même adresse.
  - `value` en `u64` de centimes : pas de flottants on-chain (non déterministes et non supportés par Borsh de façon sûre).
  - Identifiants Rust sans accents (`Reconditionnee`, `Certifiee`) : les accents ne sont pas autorisés dans les identifiants de l'IDL ; le front affiche les libellés accentués.
  - `locked_until` et `last_action_at` ajoutés dès maintenant (consigne) : Hamza peut écrire `timing.rs` sans migrer le compte.
  - `last_transfer_at = 0` signifie « jamais transférée » ; écarté : `Option<i64>` (1 octet de plus et des `match` partout pour un cas simple).
- **Contraintes du sujet couvertes** : 1 (catégories à niveaux), 4 (champs `locked_until` / `last_action_at`), 5 (`ipfs_cid`).
- **Tests ajoutés** : aucun dans cette PR (le compte n'est créé par aucune instruction) ; couvert par les tests de `mint_part` en A9. `anchor build` sans warning, `npm test` vert.
- **À savoir pour l'oral**
  - *Pourquoi limiter l'historique à 10 propriétaires ?* La taille du compte est fixe ; 10 clés = 320 octets. Au-delà, on garde les 10 plus récents (A8) ; l'historique complet reste reconstructible à partir des transactions on-chain.
  - *Où est le « hash » du format JSON ?* C'est `ipfs_cid` : un CID IPFS est lui-même une empreinte (multihash) du document, donc modifier le document change le CID.
  - *Qui paie le compte ?* Le créateur de la pièce, au mint : environ 0,0045 SOL, récupérable si le compte était un jour fermé.
- **Points ouverts / dette technique**
  - Hamza peut démarrer B1 (`TradeOffer`) dès cette fusion.

## A6 – Instructions initialize, update_config et register_user · PR #6 (https://github.com/Hugo-Rose/autoparts-dapp/pull/6)

- **Ce qui a été fait**
  - `instructions/initialize.rs` : `initialize(max_parts, cooldown_secs, lock_secs)` crée le PDA `Config` (`init`, seeds `["config"]`), le signataire devient `admin`, `part_count = 0`.
  - `instructions/update_config.rs` : `update_config(...)` réservé à l'admin (`has_one = admin @ Unauthorized`), mêmes validations.
  - `instructions/register_user.rs` : `register_user()` crée le PDA `UserProfile` (`["user", owner]`), `part_count = 0`, `registered_at` = `Clock::get()`.
  - `lib.rs` : les trois handlers branchés dans `#[program]` ; un fichier par instruction, `lib.rs` ne fait que déléguer.
- **Pourquoi ces choix**
  - Paramètres passés à `initialize` plutôt que codés en dur : les valeurs du sujet (4, 300, 600) sont les valeurs par défaut (`DEFAULT_*` dans l'IDL) mais restent paramétrables.
  - `update_config` ajouté au plan : sans lui, « paramétrable » voudrait dire « redéployer ». Il permet aussi à la partie B de tester avec un cooldown court sur le validateur local.
  - Contrôle d'accès déclaratif (`has_one = admin @ ErrorCode::Unauthorized`) : Anchor vérifie `config.admin == admin.key()` avant d'exécuter le handler.
  - `init` sur un PDA : un deuxième `initialize` ou un deuxième `register_user` échoue nativement (compte déjà existant), sans code d'erreur à écrire.
  - Horodatage via `Clock::get()` : le client ne peut pas mentir sur la date d'enregistrement.
- **Contraintes du sujet couvertes** : 3 (profil utilisateur qui porte le compteur), 4 (durées paramétrables dans `Config`).
- **Tests ajoutés** : aucun dans cette PR ; les tests de succès et d'erreur (`InvalidConfig`, `Unauthorized`, double enregistrement) sont la tâche A9, comme prévu par le plan. `anchor build` sans warning, `npm test` vert, IDL vérifié (3 instructions).
- **À savoir pour l'oral**
  - *Qu'est-ce qui empêche un inconnu de modifier les paramètres ?* `has_one = admin` : la clé `admin` stockée dans `Config` doit être le signataire, sinon `Unauthorized` (6001).
  - *Pourquoi un utilisateur doit-il s'enregistrer ?* Son `UserProfile` porte le compteur de pièces qui applique la limite de 4 ; sans profil, impossible de vérifier la limite en O(1).
  - *Que se passe-t-il si on appelle `initialize` deux fois ?* La contrainte `init` échoue car le PDA `["config"]` existe déjà : la configuration ne peut pas être écrasée.
- **Points ouverts / dette technique**
  - N'importe qui peut appeler `initialize` le premier après un déploiement (et devenir admin). Acceptable en localnet/devnet ; en production il faudrait restreindre à l'autorité de mise à jour du programme.
  - Baisser `max_parts` sous le nombre de pièces déjà possédées ne retire rien : l'utilisateur garde ses pièces mais ne peut plus en recevoir.

## A7 – mint_part (catégorie, valeur, CID IPFS, createdAt, limite de 4) · PR #7 (https://github.com/Hugo-Rose/autoparts-dapp/pull/7)

- **Ce qui a été fait**
  - `instructions/mint_part.rs` : `mint_part(name, part_type, value, ipfs_cid)` crée le PDA `Part` `["part", config.part_count (u64 LE)]`, payé et possédé par le signataire.
  - Remplissage : `created_at` et `last_action_at` = `Clock::get()`, `last_transfer_at = 0`, `locked_until = 0`, `previous_owners` vide, `id = config.part_count`.
  - Limite : `config.can_own_one_more(profile.part_count)` sinon `MaxPartsReached` ; puis incrément de `Config.part_count` et `UserProfile.part_count`.
  - `Part::validate_metadata` et trois codes ajoutés à la fin de l'enum : `InvalidName` (6003), `InvalidCid` (6004), `InvalidValue` (6005).
- **Pourquoi ces choix**
  - Le `UserProfile` est retrouvé par ses seeds `["user", owner]` : impossible de passer le profil de quelqu'un d'autre pour contourner la limite, et un utilisateur non enregistré est rejeté (compte inexistant).
  - Validations explicites avant écriture plutôt que de laisser Borsh échouer : un message d'erreur clair (`InvalidName`) au lieu d'un `AccountDidNotSerialize` obscur.
  - CID limité aux caractères alphanumériques : couvre CIDv0 (base58) et CIDv1 (base32) et refuse les URL complètes (`ipfs://…`, `https://…`) qui n'ont pas leur place on-chain.
  - Nom « blanc » (que des espaces) refusé : la pièce doit être identifiable.
  - Écarté : réserver la catégorie Certifiée à l'admin. Le sujet ne le demande pas, et la preuve de certification est le document IPFS (voir cas d'usage, hors périmètre).
- **Contraintes du sujet couvertes** : 1 (catégorie choisie au mint), 3 (limite de 4 au mint), 5 (CID IPFS stocké).
- **Tests ajoutés** : aucun dans cette PR ; la tâche A9 (PR suivante) teste le succès et chaque code d'erreur de `mint_part`. `anchor build` sans warning, `npm test` vert.
- **À savoir pour l'oral**
  - *Comment le client connaît-il l'adresse de la nouvelle pièce ?* Il lit `config.part_count` puis calcule le PDA `["part", part_count]` ; Anchor revérifie ces seeds on-chain.
  - *Que se passe-t-il si deux utilisateurs mintent en même temps ?* Le second utilise un `part_count` périmé : les seeds ne correspondent plus, la transaction échoue sans effet et le client recommence avec le compteur à jour.
  - *Pourquoi la vérification de la limite est-elle dans le handler et pas dans les contraintes ?* Les deux fonctionnent (la transaction est annulée dans tous les cas) ; dans le handler, la règle se lit en une ligne à côté des incréments qu'elle protège.
- **Points ouverts / dette technique**
  - Concurrence sur `part_count` : en cas de forte charge, les mints sont sérialisés ; acceptable pour le projet.
  - Partie B : `last_action_at` est déjà initialisé au mint ; Hamza branche le cooldown dessus (B2).

## A9 – Helpers de test et tests enregistrement, mint, limite de 4 · PR #8 (https://github.com/Hugo-Rose/autoparts-dapp/pull/8)

- **Ce qui a été fait**
  - `tests/helpers.ts` : provider et client Anchor partagés, calcul des PDA (`configPda`, `userPda`, `partPda`), `chainTime()` (lit le sysvar Clock), `newUser` (airdrop), `ensureConfig`, `registerUser`, `newRegisteredUser`, `mintPart`.
  - Assertions `expectAnchorError(promise, "Code")` (erreur Anchor par nom) et `expectFailure(promise, "fragment")` (erreurs système, lues dans le message et les logs).
  - `tests/parts.test.ts` : 17 tests répartis en trois `describe` (configuration, `register_user`, `mint_part`).
  - Tâche faite avant A8 (le plan l'autorise : A9 ne dépend que d'A7) pour tester `mint_part` avant d'écrire le transfert.
- **Pourquoi ces choix**
  - Un utilisateur neuf par test (`newRegisteredUser`) : les tests sont indépendants malgré le validateur partagé (la limite de 4 d'un test ne pollue pas les autres).
  - Horodatages vérifiés contre l'horloge du validateur (`chainTime()` avant/après) et non contre l'heure du PC : c'est la même source que `Clock::get()`.
  - Erreurs vérifiées par **nom** (`MaxPartsReached`) et non par numéro (6002) : le test reste lisible et ne casse pas si Hamza ajoute des codes à la suite.
  - `update_config` remet les valeurs par défaut à la fin de son test : les fichiers de test suivants (partie B) partent d'une configuration connue.
  - Écarté : bankrun pour ces tests. Il n'y a pas d'horloge à avancer ici ; le validateur local suffit et teste le vrai déploiement. Bankrun reste prévu pour les tests temporels (B5).
- **Contraintes du sujet couvertes** : 1 (trois catégories), 3 (limite de 4 au mint), 5 (CID stocké et validé), 6 (tests : succès + chaque code d'erreur des instructions A6/A7).
- **Tests ajoutés**
  - `initialize rejects max_parts = 0 (InvalidConfig)` → paramètres invalides refusés avant création.
  - `initialize creates Config with the subject's parameters` → admin = signataire, 4 / 300 / 600.
  - `initialize cannot run a second time` → le PDA `config` existe déjà.
  - `exposes the default parameters as IDL constants` → `defaultMaxParts = 4`, `defaultCooldownSecs = 300`, `defaultLockSecs = 600`.
  - `update_config lets the admin change the parameters` → modification puis retour aux valeurs par défaut.
  - `update_config rejects a signer that is not the admin (Unauthorized)`.
  - `update_config rejects negative durations (InvalidConfig)` → cooldown ou lock négatif.
  - `register_user › creates a UserProfile…` → owner, compteur à 0, `registered_at` dans l'intervalle de l'horloge.
  - `register_user › cannot register the same wallet twice`.
  - `mint_part › mints a part with its metadata, timestamps and counters` → tous les champs, `created_at`, compteurs `Config` et `UserProfile`.
  - `mint_part › supports the three categories` → Occasion, Reconditionnée, Certifiée.
  - `mint_part › enforces the 4-part limit (MaxPartsReached)` → 4 mints OK, le 5e refusé, compteur resté à 4.
  - `mint_part › rejects an empty, blank or too long name (InvalidName)` → et 32 octets (16 « é ») accepté.
  - `mint_part › rejects a value of zero (InvalidValue)`.
  - `mint_part › rejects an empty, too long or non-alphanumeric CID (InvalidCid)`.
  - `mint_part › rejects a wallet that is not registered` → `AccountNotInitialized`.
  - `mint_part › rejects the profile of another user` → `ConstraintSeeds` : impossible de contourner la limite avec le profil d'un autre.
- **À savoir pour l'oral**
  - *Comment prouvez-vous que la limite de 4 ne peut pas être contournée ?* Trois tests : le 5e mint échoue, un wallet non enregistré ne peut pas minter, et passer le profil d'un autre utilisateur échoue sur les seeds.
  - *Pourquoi tester 32 octets avec des « é » ?* La limite porte sur les octets UTF-8, pas sur les caractères ; « é » fait 2 octets, donc 16 « é » = 32 octets, la limite exacte.
  - *Comment les tests obtiennent-ils des SOL ?* Par `requestAirdrop` sur le validateur local, qui crée des SOL de test gratuitement.
- **Points ouverts / dette technique**
  - Le test `initialize rejects max_parts = 0` est ignoré (`skip`) si la configuration existe déjà (par exemple avec `--skip-local-validator`) ; `InvalidConfig` reste couvert par `update_config`.
  - Les tests de la partie B qui feront des actions rapprochées devront baisser le cooldown via `update_config` ou utiliser bankrun.

## A8 – transfer_part (previousOwners, lastTransferAt, limite de 4) · PR #9 (https://github.com/Hugo-Rose/autoparts-dapp/pull/9)

- **Ce qui a été fait**
  - `instructions/transfer_part.rs` : `transfer_part()` avec les comptes `owner` (signataire), `config`, `part`, `from_profile`, `to_profile`.
  - Contrôles : `has_one = owner @ NotPartOwner` sur la pièce, seeds de `from_profile` liées au signataire, `to_profile.owner != owner @ TransferToSelf`, puis `MaxPartsReached` si le destinataire a déjà `max_parts` pièces.
  - `Part::record_transfer(new_owner, now)` : ajoute l'ancien propriétaire à `previous_owners` (au-delà de 10, le plus ancien sort), met à jour `owner`, `last_transfer_at` et `last_action_at`.
  - Compteurs : `from_profile.part_count - 1`, `to_profile.part_count + 1`.
  - Codes ajoutés à la fin de l'enum : `NotPartOwner` (6006), `TransferToSelf` (6007).
- **Pourquoi ces choix**
  - Destinataire désigné par son `UserProfile` (et non par une simple clé publique) : un wallet non enregistré ne peut pas recevoir de pièce, et son compteur existe forcément pour appliquer la limite.
  - Les seeds de `to_profile` sont calculées à partir de son propre champ `owner` : on prouve que c'est bien un profil du programme, sans paramètre supplémentaire.
  - `record_transfer` est une méthode de `Part` : la même logique d'historique servira dans `accept_offer` (partie B), sans duplication.
  - Historique « fenêtre glissante » (on retire le plus ancien) plutôt qu'une erreur quand la liste est pleine : sinon une pièce deviendrait intransférable après 10 propriétaires.
  - **Problème rencontré** : Anchor 1.x refuse un compte mutable passé deux fois (`ConstraintDuplicateMutableAccount`) *avant* les contraintes personnalisées ; un transfert à soi-même renvoyait donc cette erreur générique au lieu de `TransferToSelf`. Changer l'ordre des champs ne suffit pas. Solution : l'attribut `dup` sur `to_profile` (prévu par Anchor) désactive ce contrôle pour ce champ ; notre contrainte `TransferToSelf` garantit que les deux profils ne sont jamais le même compte quand le handler s'exécute. Alternative écartée : supprimer `TransferToSelf` et laisser l'erreur générique (message moins clair, code d'erreur du sujet perdu).
  - Les règles de la partie B (cooldown, lock) ne sont pas appliquées ici : `last_action_at` est mis à jour pour que Hamza les branche (B2).
- **Contraintes du sujet couvertes** : 3 (limite de 4 côté destinataire), historique des propriétaires et `lastTransferAt` (format de métadonnées imposé).
- **Tests ajoutés** : dans la PR A10 (plan). Vérifié en local avant la PR : les 9 tests de transfert passent contre ce code (28 passing au total). Cette PR : `anchor build` sans warning, `npm test` 19 passing.
- **À savoir pour l'oral**
  - *Qu'est-ce qui empêche Mallory de transférer la pièce d'Alice ?* `has_one = owner` : le champ `part.owner` doit être égal au signataire, sinon `NotPartOwner` ; et la signature est vérifiée par le runtime Solana.
  - *Et si Alice passe le profil de Carol comme expéditeur pour ne pas décrémenter le sien ?* Les seeds de `from_profile` sont `["user", signataire]` : tout autre profil échoue sur `ConstraintSeeds` (testé en A10).
  - *Pourquoi `dup` n'ouvre-t-il pas de faille ?* Le seul cas où les deux profils sont identiques est le transfert à soi-même, rejeté par `TransferToSelf` avant l'exécution du handler.
- **Points ouverts / dette technique**
  - Partie B : `transfer_part` devra appeler les helpers de `timing.rs` (cooldown sur `last_action_at`, `locked_until` posé chez le destinataire).

## A10 – Tests transfert et historique des propriétaires · PR #10 (https://github.com/Hugo-Rose/autoparts-dapp/pull/10)

- **Ce qui a été fait**
  - `tests/helpers.ts` : `transferPart(owner, part, recipient, { fromProfile? })`, avec la possibilité de forcer un faux profil expéditeur pour les tests d'attaque.
  - `tests/transfer.test.ts` : 9 tests sur `transfer_part` (4 succès, 5 refus).
  - Suite complète : 28 tests (2 setup + 17 parts + 9 transfer), environ 40 s en local, 1 min 15 en CI.
- **Pourquoi ces choix**
  - Chaque test de refus vérifie aussi que l'état n'a pas bougé (propriétaire, historique vide) : on prouve l'atomicité, pas seulement le message d'erreur.
  - Le test de la borne fait 11 transferts entre 12 utilisateurs distincts plutôt que des allers-retours entre deux : chaque entrée de l'historique est identifiable, on vérifie précisément *quelle* entrée a été retirée (la plus ancienne).
  - Les champs immuables (nom, catégorie, valeur, CID, `createdAt`) sont revérifiés après transfert : la traçabilité repose sur le fait qu'ils ne changent jamais.
  - Utilisateurs créés en parallèle (`Promise.all`) pour réduire la durée des tests.
- **Contraintes du sujet couvertes** : 3 (limite de 4 côté destinataire), 6 (succès + chaque code d'erreur de `transfer_part`), historique `previousOwners` / `lastTransferAt` du format de métadonnées.
- **Tests ajoutés**
  - `moves the part, records the previous owner and lastTransferAt` → nouveau propriétaire, `previousOwners = [alice]`, `lastTransferAt` dans l'intervalle de l'horloge, `lastActionAt = lastTransferAt`, champs immuables inchangés.
  - `updates the part counters of both profiles` → Alice 0, Bob 1.
  - `keeps the ownership history in order across several transfers` → Alice → Bob → Carol → Alice donne `[alice, bob, carol]`.
  - `keeps only the last 10 previous owners` → après 11 transferts, 10 entrées, `users[0]` retiré.
  - `rejects a signer that does not own the part (NotPartOwner)` → la pièce reste à Alice.
  - `rejects a transfer to the current owner (TransferToSelf)`.
  - `rejects a recipient that already owns 4 parts (MaxPartsReached)` → la pièce reste à Alice, historique vide.
  - `rejects a recipient that is not registered` → `AccountNotInitialized`.
  - `rejects a forged sender profile` → `ConstraintSeeds` (Alice ne peut pas décrémenter le compteur de Carol).
- **À savoir pour l'oral**
  - *Comment savez-vous que l'historique ne peut pas être falsifié ?* Il n'est écrit que par `record_transfer`, appelée par le programme lors d'un transfert signé par le propriétaire ; aucune instruction ne permet de l'éditer, et le test des 11 transferts vérifie son contenu exact.
  - *Qu'arrive-t-il à une transaction refusée ?* Elle est annulée en bloc : aucun compte n'est modifié (vérifié dans les tests de refus) ; seuls les frais de transaction sont prélevés.
  - *Pourquoi ne pas tester le cooldown ici ?* C'est la partie B ; il faut avancer l'horloge (bankrun), ce que fait `timing.test.ts`.
- **Points ouverts / dette technique**
  - Quand Hamza branchera le cooldown (5 min) sur `transfer_part`, les tests à transferts successifs de ce fichier devront tourner avec `cooldown_secs = 0` (via `update_config` dans un `before`) ou être portés sur bankrun.

## A11 – Script d'upload IPFS (document + JSON de métadonnées) · PR #11 (https://github.com/Hugo-Rose/autoparts-dapp/pull/11)

- **Ce qui a été fait**
  - `metadata/metadata.ts` : type `PartMetadata` (format imposé `name`, `type`, `value`, `hash`, `previousOwners`, `createdAt`, `lastTransferAt`), `buildMetadata(part)` (compte on-chain → JSON), `validateMetadata(json)` (liste des problèmes).
  - `metadata/pinata.ts` : `uploadToPinata` / `uploadJson` (API Pinata v3, `network=public`), `gatewayUrl`. JWT lu dans `PINATA_JWT`, `fetch` injectable.
  - `metadata/upload.ts` + script `npm run ipfs -- doc <fichier> | part <adresse> | json <fichier.json>`.
  - `metadata/examples/` (deux fiches valides), `metadata/README.md` (format et usage), `.env.example` (`PINATA_JWT`, `PINATA_GATEWAY`, `RPC_URL`). `.env` est ignoré par git.
  - `tsconfig.json` : `es2022`, types Node (`@types/node`) ; `Anchor.toml` charge `setup` et `parts` en premier.
- **Pourquoi ces choix**
  - Deux objets IPFS distincts : le **document** (facture, certificat) dont le CID est gravé on-chain au mint (champ `hash`), et la **fiche JSON**, instantané de l'état on-chain. Écarté : stocker le CID de la fiche on-chain, car la fiche change à chaque transfert alors que le document, lui, est figé ; la chaîne reste la source de vérité.
  - `createdAt` / `lastTransferAt` en ISO 8601 (lisible dans une passerelle) et `lastTransferAt: null` quand la pièce n'a jamais été transférée (plutôt que 1970-01-01). `value` reste en centimes, comme on-chain, pour éviter les arrondis.
  - `type` avec les libellés accentués (« Reconditionnée ») : c'est la vue destinée aux humains ; l'enum Rust garde des identifiants ASCII.
  - Pinata API v3 (`uploads.pinata.cloud/v3/files`) en réseau **public** : sinon le fichier est privé et inaccessible depuis une passerelle publique. Pas de SDK Pinata : `fetch` et `FormData` sont natifs dans Node 26, une dépendance de moins.
  - `.env` chargé par `process.loadEnvFile` (natif Node), pas de `dotenv`.
  - **Problème rencontré** : `metadata.test.ts` passe alphabétiquement avant `parts.test.ts` et créait la `Config` le premier ; le test « initialize rejette des paramètres invalides » aurait été ignoré. Tentative écartée : valider les paramètres dans une contrainte de compte. Anchor crée les comptes `init` avant d'évaluer les contraintes, donc l'erreur devenait « account already in use ». Solution retenue : `Anchor.toml` charge explicitement `setup.test.ts` et `parts.test.ts` en premier ; un fichier listé deux fois n'est exécuté qu'une fois (cache `require`).
- **Contraintes du sujet couvertes** : 5 (IPFS : document et métadonnées au format imposé), 6 (tests).
- **Tests ajoutés**
  - `metadata: JSON format › builds the imposed JSON format from an on-chain part` → exactement les 7 champs, libellé « Certifiée », `hash` = CID on-chain, `lastTransferAt` null, `createdAt` ISO = horodatage on-chain, JSON valide.
  - `› reflects transfers in previousOwners and lastTransferAt` → après un transfert réel : `[alice]` et date ISO du transfert.
  - `› maps the three categories to their labels` → et erreur sur une catégorie inconnue.
  - `› accepts every example in metadata/examples` → les exemples livrés respectent le format.
  - `› reports missing, unexpected and malformed fields` → 8 types d'erreurs détectés.
  - `metadata: Pinata upload › uploads JSON as a public file with the JWT as bearer token` → URL, POST, en-tête `Authorization`, `network=public`, nom, contenu du fichier.
  - `› refuses to upload without a key` → aucun appel réseau sans `PINATA_JWT`.
  - `› surfaces Pinata HTTP errors` → message avec le statut 401.
  - `› builds gateway URLs`.
- **À savoir pour l'oral**
  - *Pourquoi le CID suffit-il à prouver l'authenticité du document ?* Le CID est dérivé du contenu (hash) : le moindre octet modifié donne un autre CID. Comme le CID est on-chain et immuable, on vérifie un document en recalculant son CID.
  - *Où est la clé Pinata ?* Dans `.env`, ignoré par git ; le dépôt ne contient que `.env.example`. La CI n'en a pas besoin : les tests remplacent `fetch` par un faux.
  - *Si Pinata disparaît, les données sont-elles perdues ?* Les données de traçabilité sont on-chain ; IPFS ne fait que les exposer. Le document reste récupérable tant qu'un nœud IPFS l'épingle (on peut le ré-épingler ailleurs avec le même CID).
- **Points ouverts / dette technique**
  - Pas d'upload réel testé ici (aucune clé disponible dans l'environnement de développement) : à valider une fois avec une vraie clé avant la démo (`npm run ipfs -- json metadata/examples/demarreur-certifie.json`).
  - Les adresses de `previousOwners` des exemples sont fictives.

## A12 – Socle front (Phantom, client Anchor, layout) · PR #12 (https://github.com/Hugo-Rose/autoparts-dapp/pull/12)

- **Ce qui a été fait**
  - `app/` : React 19 + Vite 8 + TypeScript, lint oxlint en mode « warnings = erreurs ».
  - `src/solana/WalletContext.tsx` (Phantom via `@solana/wallet-adapter`), `src/solana/program.ts` (`useProgram()` : client `@anchor-lang/core` signataire si un wallet est connecté, lecture seule sinon ; PDA `config` / `user` / `part`), `src/solana/accounts.ts` (`useConfig`, `useUserProfile`).
  - `src/components/Layout.tsx` (en-tête, navigation, bouton wallet, pied de page réseau/programme), `StatusPanel.tsx` (paramètres de la `Config`, profil, solde ; boutons Initialiser / S'enregistrer / Airdrop), `TxStatus.tsx`.
  - `src/lib/` : `errors.ts` (codes du programme → messages en français), `router.ts` (routage par hash), `useAsync`, `useTransaction`, `format.ts` (dates, euros, liens IPFS et Explorer).
  - CI : job `app lint + build` et contrôle que `app/src/idl` (copie de l'IDL et des types) correspond à l'IDL généré par `anchor build`.
- **Pourquoi ces choix**
  - `@anchor-lang/core` dans le front, la même bibliothèque que les tests (consigne) : un seul client, les mêmes types générés `Autoparts`.
  - Copie de l'IDL dans `app/src/idl` plutôt qu'un import de `../target` : le front se construit sans compiler le programme (CI plus rapide) ; la CI détecte une copie périmée. Le champ `address` est exclu de la comparaison car la CI utilise sa propre keypair de programme.
  - Client en lecture seule sans wallet : un vérificateur peut consulter une pièce sans Phantom (scénario S4 du cas d'usage).
  - Routage par hash (`#/part/<adresse>`) plutôt que `react-router` : trois écrans, aucune dépendance de plus, fonctionne sur n'importe quel hébergement statique.
  - Valeurs par défaut d'`initialize` lues dans les constantes de l'IDL (`defaultMaxParts`…) : aucune duplication entre Rust et front.
  - **Problèmes rencontrés** :
    1. `vite build` avertissait que `@anchor-lang/core` importe `fs` et `process` (utilisés uniquement par `NodeWallet.local()`, jamais appelé dans le navigateur). Remplacement explicite par des stubs (`src/stubs/`) via `resolve.alias`.
    2. Bundle de 880 kB (265 kB gzip), au-dessus du seuil d'avertissement de 500 kB : taille normale pour web3.js + Anchor + wallet adapter ; seuil relevé à 1 000 kB avec un commentaire. Écarté : découper le bundle (peu de gain, tout est nécessaire dès l'écran d'accueil).
    3. Le lint React signalait un `setState` synchrone dans un effet et des dépendances non vérifiables dans `useAsync` : réécrit avec une clé texte et une `ref` pour la fonction.
    4. Premier run CI **rouge** : le contrôle d'IDL comparait avec `app/src/autoparts.json` au lieu de `app/src/idl/autoparts.json` (bug de chemin dans le workflow, pas dans l'IDL). Corrigé, vérifié en local, PR fusionnée seulement après une CI verte.
  - TypeScript 7 et Vite 8 sont les versions générées par `create-vite` ; conservées.
- **Contraintes du sujet couvertes** : interface de la DApp (wallet Phantom, client Anchor) ; prépare 1, 3 et 5 côté utilisateur (A13).
- **Tests ajoutés** : pas de tests automatisés du front (hors périmètre du plan). Vérifications : `npm run lint` 0 warning, `npm run build` sans warning ; validateur local + `vite preview` ouverts dans Playwright : la page s'affiche, le client lit la chaîne (« Programme : Non initialisé »), aucune erreur console. Non vérifiable ici : la signature avec Phantom (extension de navigateur).
- **À savoir pour l'oral**
  - *Comment le front signe-t-il une transaction ?* `useAnchorWallet()` fournit l'interface de signature de Phantom ; `AnchorProvider` construit la transaction, Phantom affiche la demande, l'utilisateur signe, le provider l'envoie au RPC. La clé privée ne quitte jamais Phantom.
  - *Pourquoi un polyfill `Buffer` ?* web3.js et Anchor manipulent des `Buffer` (API Node) ; le navigateur n'en a pas, on installe le paquet `buffer` en global avant tout import.
  - *Comment Phantom parle-t-il au validateur local ?* Mode testnet de Phantom + réseau « Solana Localnet » (`127.0.0.1:8899`) ; le front utilise le même RPC.
- **Points ouverts / dette technique**
  - Pas de tests automatisés du front (un test Playwright avec un wallet simulé serait possible).
  - Le bouton « Initialiser le programme » est visible pour tout wallet tant que la `Config` n'existe pas (cohérent avec la dette d'A6).

## A13 – Écrans Mes pièces, création avec upload IPFS, historique d'une pièce · PR #13 (https://github.com/Hugo-Rose/autoparts-dapp/pull/13)

- **Ce qui a été fait**
  - `app/src/pages/MyPartsPage.tsx` : pièces du wallet via `program.account.part.all` + filtre `memcmp` sur `owner` (offset 8), cartes avec badge de catégorie, valeur, date, nombre d'anciens propriétaires, compteur n / 4.
  - `app/src/pages/NewPartPage.tsx` : formulaire (nom, catégorie, valeur en €, document) ; enchaînement upload du document sur IPFS → `mint_part` (PDA depuis `config.part_count`) → fiche JSON construite depuis le compte on-chain et publiée sur IPFS. Repli : saisie d'un CID existant sans clé Pinata.
  - `app/src/pages/PartDetailPage.tsx` : page publique d'une pièce (détails, liens IPFS et Explorer, historique des propriétaires, fiche JSON + « Publier l'état actuel sur IPFS ») ; formulaire `transfer_part` pour le propriétaire uniquement.
  - `app/src/lib/ipfs.ts` + proxy `/pinata` dans `vite.config.ts` ; `PartTypeBadge`, `solana/parts.ts` (`useMyParts`, `usePart`).
  - Le front importe `metadata/metadata.ts` (A11) : le script et le front produisent le même JSON.
- **Pourquoi ces choix**
  - **Clé Pinata jamais dans le navigateur** : une variable `VITE_*` serait copiée dans le bundle JavaScript et lisible par tout visiteur. Le serveur Vite relaie `/pinata` vers Pinata et ajoute l'en-tête `Authorization` à partir de `PINATA_JWT` (même `.env` que le script). Alternative écartée : une fonction serverless dédiée (un service de plus à déployer pour une démo locale).
  - La fiche JSON est construite **après** le mint, à partir du compte relu on-chain : `createdAt` vient de `Clock::get()`, pas de l'horloge du navigateur.
  - Si la publication de la fiche échoue après un mint réussi, l'écran le dit et propose d'ouvrir la pièce (la pièce existe, seule la fiche manque ; elle peut être republiée depuis sa page).
  - Validation côté client (octets UTF-8 du nom, valeur, CID) en plus des contrôles on-chain : l'utilisateur voit l'erreur avant de signer et ne paie pas une transaction vouée à échouer.
  - Page d'une pièce lisible sans wallet : scénario S4 du cas d'usage (vérification avant achat).
  - Les dates des anciens propriétaires ne sont pas affichées : le compte ne stocke que leur adresse (taille fixe) ; elles restent consultables dans l'historique des transactions (lien Explorer).
  - **Problème rencontré** : la branche du plan `feat/app-parts` existait déjà, extraite dans un worktree `/home/hugo/autoparts-a13` créé à 19 h 17 (après le commit A12) que je n'ai pas créé, propre et sans travail en cours, sans session active sur ce dépôt. Git interdit d'extraire une branche dans deux worktrees ; plutôt que de supprimer un worktree inconnu, A13 a été faite sur `feat/app-parts-screens`. Le worktree et sa branche sont laissés intacts.
- **Contraintes du sujet couvertes** : 1 (choix et affichage des catégories), 3 (compteur n / 4, erreur `MaxPartsReached` traduite), 5 (upload du document et de la fiche JSON sur IPFS, liens passerelle).
- **Tests ajoutés** : pas de tests automatisés du front. Vérifications : lint 0 warning, build sans warning ; validateur local alimenté par un script (initialisation, 2 utilisateurs, 2 mints, 1 transfert) puis page Pièce ouverte dans Playwright sans wallet : catégorie « Reconditionnée » niveau 2, 180,00 €, historique « créateur → propriétaire actuel », JSON au format imposé, aucune erreur console ; « Publier » sans clé : le proxy relaie, Pinata répond 401, le message « Clé Pinata absente ou refusée » s'affiche. Capture : `docs/img/fiche-piece.png`. Non vérifiable ici : les parcours signés avec Phantom (création, transfert), dont la logique on-chain est couverte par les tests Anchor.
- **À savoir pour l'oral**
  - *Comment l'écran « Mes pièces » trouve-t-il mes pièces ?* `getProgramAccounts` filtré par discriminant `Part` et par `memcmp` : les 32 octets à l'offset 8 (champ `owner`) doivent être ma clé publique. C'est le RPC qui filtre, pas le navigateur.
  - *La clé Pinata est-elle exposée ?* Non : elle reste dans `.env` côté serveur ; le navigateur n'appelle que `/pinata` sur le serveur local.
  - *Que vérifie un acheteur sur la page d'une pièce ?* Que l'historique et le CID du document sont ceux inscrits on-chain ; il peut recalculer le CID du document reçu et le comparer.
- **Points ouverts / dette technique**
  - Le proxy n'existe qu'avec `vite dev` / `vite preview` : pour un hébergement statique, il faudrait une petite fonction serveur équivalente.
  - Worktree `/home/hugo/autoparts-a13` (branche `feat/app-parts`) d'origine inconnue, à vérifier et supprimer si inutile.
  - Pas de test end-to-end avec un wallet simulé.

## A14 – Rapport technique, sections tokenisation, limites, IPFS · PR #14 (https://github.com/Hugo-Rose/autoparts-dapp/pull/14)

- **Ce qui a été fait**
  - `docs/rapport-technique.md`, sections 1 à 8 de la partie A : architecture, modèle de données (3 PDA, tailles), tokenisation à niveaux et `mint_part`, transfert et historique, limite de 4 / paramètres / horodatages, IPFS (document + fiche, format, clé, proxy), tests (un test par code d'erreur), limites connues.
  - Capture de la page d'une pièce intégrée (`docs/img/fiche-piece.png`).
  - Emplacement réservé pour les sections de la partie B (Hamza, B8) ; lien vers le rapport dans le README.
  - Résumé de la partie A ajouté en tête de ce journal.
- **Pourquoi ces choix**
  - Le rapport explique les *décisions* (PDA, tailles bornées, compteur O(1), CID immuable, clé hors navigateur) plutôt que de paraphraser le code ; chaque affirmation renvoie à un mécanisme vérifiable (contrainte Anchor, test).
  - Tous les chiffres (tailles de comptes, 37 tests, répartition par fichier) ont été recalculés à partir du code au moment de la rédaction.
  - Section « Limites connues » : mieux vaut annoncer les limites que les laisser découvrir à l'oral.
- **Contraintes du sujet couvertes** : documentation des contraintes 1, 3, 5 et 6 (partie A).
- **Tests ajoutés** : aucun (documentation) ; CI verte, 37 tests.
- **À savoir pour l'oral**
  - *En une phrase, pourquoi Solana + IPFS ?* La chaîne garantit qui possède quoi et depuis quand, sans tiers de confiance ; IPFS stocke les documents trop gros pour la chaîne, et leur CID inscrit on-chain prouve qu'ils n'ont pas été modifiés.
  - *Qu'est-ce qui coûte de l'argent à l'utilisateur ?* La rent des comptes créés (≈ 0,0045 SOL par pièce, ≈ 0,001 SOL par profil) et les frais de transaction ; les lectures sont gratuites.
  - *Quelle est la principale limite de sécurité ?* `initialize` non restreint après déploiement, et la catégorie déclarative (pas de vérification des garages).
- **Points ouverts / dette technique** : voir le résumé en tête de journal.

## Suivi 1 – README : client Anchor du front · PR #16 (https://github.com/Hugo-Rose/autoparts-dapp/pull/16)

- **Ce qui a été fait**
  - `README.md`, section « Stack » : `@coral-xyz/anchor` remplacé par `@anchor-lang/core`, le client réellement utilisé par le front (`app/package.json`) et par les tests.
- **Pourquoi ces choix** : la consigne impose la même bibliothèque pour le front et les tests. Avec Anchor 1.x, le paquet `@coral-xyz/anchor` a été renommé `@anchor-lang/core`, et le README d'origine (A1) n'avait pas été mis à jour.
- **Contraintes du sujet couvertes** : aucune directement (documentation).
- **Tests ajoutés** : aucun (documentation).
- **À savoir pour l'oral**
  - *Pourquoi `@anchor-lang/core` et pas `@coral-xyz/anchor` ?* C'est le nom du client TypeScript à partir d'Anchor 1.x, et il doit correspondre à la version de la CLI qui génère l'IDL.
- **Points ouverts** : aucun.

## Suivi 2 – Restreindre initialize à l'upgrade authority · PR #17 (https://github.com/Hugo-Rose/autoparts-dapp/pull/17)

- **Ce qui a été fait**
  - `instructions/initialize.rs` : deux comptes ajoutés, `program: Program<Autoparts>` et `program_data: Account<ProgramData>` (seeds `[program.key()]`, `seeds::program = bpf_loader_upgradeable`), avec la contrainte `upgrade_authority_address == Some(admin)`.
  - `errors.rs` : `NotUpgradeAuthority` (6008), ajoutée en fin d'enum.
  - `Anchor.toml` : `[test] upgradeable = true`.
  - Front : IDL resynchronisée, message en français dans `lib/errors.ts`, commande du validateur local dans `app/README.md` (`--upgradeable-program … <adresse Phantom>`).
  - Rapport technique : sections 5, 7 et 8 mises à jour.
- **Pourquoi ces choix**
  - L'autorité de mise à jour est la seule identité liée au déploiement que le programme peut vérifier lui-même. L'adresse de `ProgramData` est dérivée du program ID : un attaquant ne peut pas passer un faux compte, et `Account<ProgramData>` vérifie en plus que son propriétaire est le loader.
  - Alternative écartée : coder l'adresse de l'admin en dur (`const ADMIN: Pubkey`). Il faudrait la même clé chez les deux membres, en CI et en démo, et recompiler pour en changer.
  - Seed dérivée du compte `program` plutôt que de `crate::ID`. **Problème rencontré** : avec `crate::ID`, l'IDL contient les 32 octets du program ID, que la CI (keypair générée puis `anchor keys sync`) ne peut pas reproduire, et le contrôle de dérive d'IDL, qui ne retire que les lignes `"address"`, aurait échoué. Avec `program.key()`, l'IDL ne contient qu'une référence au compte.
  - **Problème rencontré** : le premier essai refusait aussi l'admin. `anchor test --validator legacy` charge le programme avec `--bpf-program`, sans autorité de mise à jour. `upgradeable = true` le fait charger avec `--upgradeable-program … <wallet>`, comme un vrai `solana program deploy`.
- **Contraintes du sujet couvertes** : 3 (paramètres dans `Config` : seul l'admin légitime peut les fixer) et 6 (test d'erreur du nouveau code).
- **Tests ajoutés**
  - `initialize rejects a wallet that is not the upgrade authority (NotUpgradeAuthority)` : un wallet tiers financé par airdrop appelle `initialize` et reçoit `NotUpgradeAuthority`, et la config n'est pas créée (le test suivant crée la config avec l'admin et réussit).
  - Les tests existants (`initialize` par l'admin, `InvalidConfig`, double `initialize`) vérifient le cas autorisé. Résultat : 38 passing.
- **À savoir pour l'oral**
  - *Qu'est-ce que le compte ProgramData ?* Avec le loader upgradeable, le programme est séparé en deux comptes : le compte « programme », qui pointe vers le compte `ProgramData` (PDA `[program_id]` du loader). Ce dernier contient le bytecode et l'autorité de mise à jour.
  - *Et si l'autorité est révoquée (programme immuable) ?* `upgrade_authority_address` vaut `None` et plus personne ne peut appeler `initialize`. Il faut donc initialiser avant de rendre le programme immuable.
  - *Pourquoi ne pas vérifier simplement `admin == déployeur` côté client ?* Un contrôle côté client se contourne en appelant le programme directement : seul un contrôle on-chain protège.
- **Points ouverts / dette technique**
  - Démo locale : il faut lancer le validateur avec `--upgradeable-program` et l'adresse Phantom (documenté). Avec l'ancienne commande `--bpf-program`, personne ne peut plus initialiser.
  - Le transfert de l'autorité de mise à jour ne change pas l'admin déjà enregistré (`Config.admin`), ce qui est voulu.

## Suivi 3 – CI déclarée comme status check obligatoire sur main · PR #18 (https://github.com/Hugo-Rose/autoparts-dapp/pull/18)

- **Ce qui a été fait**
  - `.github/branch-protection.json` : protection complète de `main`. Elle ajoute les status checks requis `anchor build + test` et `app lint + build` (GitHub Actions, `app_id` 15368, `strict: true`) et conserve les règles existantes : 1 approbation, avis périmés annulés, ni force-push ni suppression.
  - `scripts/protect-main.sh` : applique le fichier via `gh api -X PUT repos/<repo>/branches/main/protection`.
  - Protection appliquée sur le dépôt et vérifiée avec `gh api …/protection` (les deux checks sont listés, `strict: true`).
  - README : règle décrite dans la section « Organisation ».
- **Pourquoi ces choix**
  - Les deux jobs sont requis, pas seulement `anchor build + test` : le job front contrôle le lint et le build de `app/`, qu'une PR de la partie B peut casser (IDL, types).
  - Les checks sont identifiés par `app_id` (GitHub Actions), pas seulement par leur nom : un autre service ne peut pas publier un statut du même nom pour débloquer la fusion.
  - `strict: true` : une PR doit être à jour avec `main` avant d'être fusionnée, donc la CI a tourné sur le code tel qu'il sera après la fusion. Contrepartie : quand les deux membres fusionnent en parallèle, il faut cliquer sur « Update branch » puis attendre la CI.
  - Configuration versionnée plutôt que réglée à la main dans l'interface : la règle est relue dans une PR, et on peut la réappliquer si le dépôt est recréé ou transféré dans une organisation.
  - `enforce_admins` reste à `false` : les admins peuvent encore contourner les règles. À partir de la partie B, on ne fusionne plus avec `--admin` : chaque PR attend l'approbation de l'autre membre. C'est une règle d'équipe ; on peut la rendre technique avec `enforce_admins: true` (voir points ouverts).
- **Contraintes du sujet couvertes** : aucune contrainte fonctionnelle ; organisation (GitHub Flow, CI).
- **Tests ajoutés** : aucun ; JSON validé (`python3 -m json.tool`), script exécuté avec succès, CI verte sur cette PR.
- **À savoir pour l'oral**
  - *Que se passe-t-il si un test échoue sur une PR ?* Le bouton de fusion est bloqué tant que les deux checks ne sont pas verts.
  - *Pourquoi exiger une branche à jour ?* Deux PR vertes séparément peuvent casser `main` une fois combinées ; avec `strict`, la CI valide la combinaison.
- **Points ouverts / dette technique**
  - Passer `enforce_admins` à `true` pour que la règle « pas de fusion sans relecture » s'applique aussi aux admins : il suffit de modifier le JSON et de relancer le script.

## Suivi 4 – Issues GitHub des tâches B1 à B9 · PR #28 (https://github.com/Hugo-Rose/autoparts-dapp/pull/28)

- **Ce qui a été fait**
  - Label `partie-b` créé (« Tâches de la partie B (Hamza) : échanges et règles temporelles »).
  - 9 issues créées, B1 #19 à B9 #27, avec le label `partie-b` et assignées à Hamza (`2zrhun`). Il avait déjà accepté l'invitation : collaborateur avec droit d'écriture, aucune invitation en attente.
  - Contenu de chaque issue : intitulé, branche et dépendances repris du tableau de `docs/plan.md`, fichiers concernés (structure du plan), contraintes du sujet, rappel des règles de contribution. Les dépendances sont liées : tâches A par leur PR (A3 #3, A5 #5, A8 #9), tâches B par leur issue.
  - `docs/plan.md` : liste des issues sous le tableau de la partie B.
  - Résumé en tête de ce journal : tableau des suivis #16 à #28, points ouverts 2, 6, 9 et 10 marqués comme résolus.
- **Pourquoi ces choix**
  - Une issue par tâche, que la PR fermera (`Closes #n`), comme le prévoient les règles de contribution du plan : l'avancement de la partie B se suit dans GitHub.
  - Une section « À savoir » dans les issues où la partie A impose quelque chose :
    - B2 : impact du cooldown sur `transfer.test.ts`, champs `locked_until` et `last_action_at` déjà présents ;
    - B4 : règles C1 à C5 à valider avant de coder ;
    - B5 : programme à charger comme upgradeable depuis #17 ;
    - B7 : synchronisation de l'IDL contrôlée par la CI.
  - Pas d'issue rétroactive pour les tâches A, terminées : la trace est dans leurs PR et dans ce journal.
  - **Problème rencontré** : au premier passage, le lien vers une dépendance B placée en fin de cellule n'a pas été ajouté (motif `sed` trop strict). Les issues B3 à B9 ont été corrigées par `gh issue edit` et vérifiées une par une.
- **Contraintes du sujet couvertes** : aucune directement (organisation) ; les issues indiquent les contraintes 2, 3, 4 et 6 traitées par chaque tâche B.
- **Tests ajoutés** : aucun (organisation et documentation).
- **À savoir pour l'oral**
  - *Comment suit-on l'avancement de la partie B ?* Avec les issues `partie-b`, qui se ferment automatiquement à la fusion des PR (`Closes #n`).
  - *Comment éviter les conflits sur `lib.rs` et `errors.rs` ?* Chacun ajoute uniquement ses lignes et rebase sur `main` juste avant la PR ; la protection exige en plus une branche à jour (#18).
- **Points ouverts / dette technique**
  - Le tableau GitHub Projects n'est pas créé : le jeton `gh` n'a pas le scope `project` (`gh auth refresh -s project` pour l'ajouter).

## Partie B – Marché d'échange et règles temporelles (B1 à B9) · PR #29 (https://github.com/Hugo-Rose/autoparts-dapp/pull/29)

- **Ce qui a été fait** : compte `TradeOffer` ; `timing.rs` branché sur `transfer_part` ; `create_offer`, `cancel_offer`, `accept_offer` ; tests `timing.test.ts` et `trade.test.ts` ; écran Marché et statut cooldown/lock ; sections 9 à 14 du rapport ; matrice de couverture.
- **Organisation** : les 9 tâches ont été livrées dans une seule PR, approuvée par Hugo et fusionnée avec une CI verte. Les issues #19 à #27 sont fermées.
- **Contraintes du sujet couvertes** : 2, 3, 4 et 6.
- **Écart avec le plan** : pas de bankrun ; les durées sont réduites avec `update_config`.

## Suivi 5 – Finitions de la partie B · branche `fix/partie-b-finitions`

- **Ce qui a été fait**
  - `trade_rules.rs` : règles C1 à C3 partagées par `create_offer` et `accept_offer`. Une offre impossible à accepter est refusée dès sa création.
  - `TradeWithSelf` (6016) : pas d'offre entre deux pièces du même utilisateur.
  - `StaleOffer` (6017) : une offre antérieure au dernier transfert d'une des deux pièces n'est plus acceptable.
  - Front : message si l'adresse saisie est invalide, « Mes offres » rafraîchie après création, cooldown lu dans `Config`.
  - Documentation : nombre de tests, taille de `TradeOffer` (145 octets), mentions de bankrun, page Marché.
- **Pourquoi ces choix** : `StaleOffer` compare `Part.last_transfer_at` à `TradeOffer.created_at`, deux champs déjà présents : la structure des comptes ne change pas.
- **Tests ajoutés** : 9 (4 dans `timing.test.ts`, 5 dans `trade.test.ts`), 67 au total.
- **Points ouverts** : parcours Phantom du marché à vérifier à la main avec deux wallets.
