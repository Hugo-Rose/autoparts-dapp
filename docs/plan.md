# Plan de répartition Git – DApp traçabilité pièces auto (Solana + Anchor)

Dec 17, 2026 · @Hugo

## Principe de répartition

Le projet est coupé en deux parties : la **partie A**, faite par Hugo, puis la **partie B**, faite par Hamza. Chacun code ses instructions Rust, ses tests, ses écrans et sa partie du rapport, si bien que l’historique Git montre les deux membres sur le programme, les tests, le front et la doc.

| Partie | Responsable | Contenu | Contraintes du sujet couvertes | Semaines |
| --- | --- | --- | --- | --- |
| A | Hugo | Cycle de vie d’une pièce : setup, enregistrement, mint, transfert, historique, IPFS, front de base | 1. Tokenisation à niveaux · 3. Limite de 4 pièces · 5. IPFS | S1 à S3 |
| B | Hamza | Marché d’échange et règles temporelles : offres, conversion entre catégories, cooldown, lock, couverture | 2. Échanges et règles · 4. Cooldown 5 min et lock 10 min | S4 à S6 |

Hamza peut commencer B1 et B2 dès que le compte `Part` (A5) est fusionné, sans attendre la fin de la partie A.

À la fin de la partie A, la DApp permet déjà de créer, consulter et transférer des pièces : c’est une démo complète en soi. La contrainte 6 (tests) et la documentation sont traitées dans chaque partie.

Catégories de pièces retenues : **Occasion**, **Reconditionnée**, **Certifiée**. Les règles exactes de conversion entre catégories sont à fixer dans le document de cas d’usage (tâche A3).

## Structure du dépôt et branches

Un seul dépôt (monorepo Anchor). Chaque fichier a un propriétaire principal : le membre qui le crée et y fait la majorité des commits.

```
autoparts-dapp/
├── programs/autoparts/src/
│   ├── lib.rs                  # Hugo, complété par Hamza
│   ├── constants.rs            # Hugo
│   ├── errors.rs               # Hugo puis Hamza (chacun ajoute ses codes)
│   ├── state/
│   │   ├── config.rs           # Hugo
│   │   ├── user_profile.rs     # Hugo
│   │   ├── part.rs             # Hugo
│   │   └── offer.rs            # Hamza
│   └── instructions/
│       ├── initialize.rs       # Hugo
│       ├── register_user.rs    # Hugo
│       ├── mint_part.rs        # Hugo
│       ├── transfer_part.rs    # Hugo
│       ├── timing.rs           # Hamza (helpers cooldown / lock)
│       ├── trade_rules.rs      # Hamza (règles de conversion, offres périmées)
│       ├── create_offer.rs     # Hamza
│       ├── cancel_offer.rs     # Hamza
│       └── accept_offer.rs     # Hamza
├── tests/
│   ├── helpers.ts              # Hugo
│   ├── parts.test.ts           # Hugo
│   ├── transfer.test.ts        # Hugo
│   ├── timing.test.ts          # Hamza (durées courtes via update_config)
│   └── trade.test.ts           # Hamza
├── metadata/                   # Hugo : exemples JSON + script d'upload IPFS
├── app/                        # socle et écrans pièces Hugo, écrans marché Hamza
├── docs/
│   ├── plan.md                 # ce plan
│   ├── cas-usage.md            # Hugo
│   └── rapport-technique.md    # sections A Hugo, sections B Hamza
├── .github/workflows/ci.yml    # Hugo
├── Anchor.toml
└── README.md
```

Stratégie de branches (GitHub Flow) :

- `main` protégée : aucun push direct, fusion uniquement par pull request relue par l’autre membre.
- Une branche par tâche, nommée `<type>/<sujet>` : `feat/mint-part`, `feat/accept-offer`, `test/timing`, `docs/rapport`.
- Branches courtes (2 à 3 jours maximum), rebasées sur `main` avant fusion pour limiter les conflits dans `lib.rs` et `errors.rs`.
- Un tag par jalon : `v0.1-setup`, `v0.5-partie-a` (démo pièces de bout en bout), `v1.0-rendu`.

Tests des contraintes temporelles : réduire les durées avec `update_config` plutôt que d’attendre 5 et 10 minutes réelles (choix final ; `solana-bankrun` était envisagé au départ). Les durées sont stockées dans le compte `Config` pour rester paramétrables.

## Tâches par membre

Vingt-trois tâches : 14 en partie A pour Hugo, 9 en partie B pour Hamza. Chaque tâche correspond à une branche et à au moins une pull request.

### Partie A — cycle de vie des pièces · Hugo (S1 à S3)

| # | Tâche | Branche | Dépend de |
| --- | --- | --- | --- |
| A1 | Initialiser le workspace Anchor, la structure et le README | `chore/setup` | — |
| A2 | CI GitHub Actions (`anchor build` + `anchor test`) | `chore/ci` | A1 |
| A3 | Rédiger le cas d’usage et fixer les règles de conversion | `docs/cas-usage` | — |
| A4 | Comptes `Config` et `UserProfile`, `constants.rs`, `errors.rs` | `feat/state-user` | A1 |
| A5 | Compte `Part` avec les métadonnées imposées, plus `locked_until` et `last_action_at` prévus pour la partie B | `feat/state-part` | A1 |
| A6 | `initialize` et `register_user` | `feat/register` | A4 |
| A7 | `mint_part` : catégorie, valeur, CID IPFS, `createdAt` | `feat/mint-part` | A5, A6 |
| A8 | `transfer_part` : `previousOwners`, `lastTransferAt`, limite de 4 pièces | `feat/transfer` | A7 |
| A9 | `helpers.ts` + tests enregistrement, mint, limite de 4 | `test/parts` | A7 |
| A10 | Tests transfert et historique des propriétaires | `test/transfer` | A8 |
| A11 | Script d’upload IPFS (document + JSON de métadonnées) | `feat/ipfs` | A5 |
| A12 | Socle front : wallet adapter (Phantom), client Anchor, layout | `feat/app-base` | A6 |
| A13 | Écrans « Mes pièces », création avec upload IPFS, historique d’une pièce | `feat/app-parts` | A11, A12 |
| A14 | Rapport technique : sections tokenisation, limites, IPFS | `docs/rapport-a` | A10 |

### Partie B — échanges et règles temporelles · Hamza (S4 à S6)

| # | Tâche | Branche | Dépend de |
| --- | --- | --- | --- |
| B1 | Compte `TradeOffer` | `feat/state-offer` | A5 |
| B2 | Helpers cooldown 5 min et lock 10 min, branchés sur mint et transfert | `feat/timing` | A8 |
| B3 | `create_offer` et `cancel_offer` | `feat/offers` | B1, B2 |
| B4 | `accept_offer` : échange atomique et règles de conversion | `feat/accept-offer` | A3, B3 |
| B5 | Tests cooldown et lock | `test/timing` | B2 |
| B6 | Tests offres, échanges, règles de conversion, cas d’erreur | `test/trade` | B4 |
| B7 | Écrans marché et offres, affichage du cooldown et du lock restants | `feat/app-market` | B4 |
| B8 | Rapport technique : sections échanges et temps | `docs/rapport-b` | B6 |
| B9 | Matrice de couverture des tests + README final | `docs/couverture` | B5, B6 |

Issues GitHub de la partie B (label `partie-b`, assignées à Hamza) : B1 #19 · B2 #20 · B3 #21 · B4 #22 · B5 #23 · B6 #24 · B7 #25 · B8 #26 · B9 #27.

Si l’un termine en avance, il écrit des tests supplémentaires sur le code de l’autre plutôt que de reprendre une tâche déjà attribuée.

## Planning par phases

Six semaines relatives : la partie A de S1 à S3, puis la partie B de S4 à S6. Hugo porte la partie A, Hamza la partie B.

*Diagram: Hugo livre la partie A en S3, Hamza la partie B en S6 (Roadmap · partie A Hugo, partie B Hamza, 2 jalons)*

Le tag v0.5-partie-a marque la fin de la partie A : création, transfert et historique des pièces fonctionnent et sont testés. Hamza peut démarrer B1 et B2 plus tôt, dès que A5 et A8 sont fusionnées. La date de rendu n’est pas connue ici ; décaler les semaines en conséquence.

## Règles de contribution Git

L’objectif : un historique où la part de chacun se lit sans explication, avec des commits réguliers des deux côtés.

- **Identité** : chacun configure `git config user.name` et `user.email` avec l’adresse de son compte GitHub, sur chaque machine. Un commit avec une mauvaise adresse n’est pas attribué au bon profil.
- **Pas de commit pour l’autre** : celui qui code commit. En cas de travail à deux sur un poste, ajouter le trailer `Co-authored-by: Nom <email>`.
- **Commits petits et fréquents** : un changement logique par commit, au moins quelques commits par séance de travail. Éviter un gros commit final.
- **Messages** au format Conventional Commits : `feat(program): add transfer_part with 4-part limit`, `test(timing): cover cooldown with clock warp`, `fix(offer): reject expired offer`, `docs(rapport): IPFS section`.
- **Pull requests** : une PR par tâche, description avec le numéro de tâche et ce qui a été testé. L’autre membre relit et approuve avant fusion. Les commentaires de revue comptent aussi comme contribution visible.
- **CI verte obligatoire** : pas de fusion si `anchor build` ou `anchor test` échoue.
- **Issues GitHub** : une issue par tâche du tableau, assignée au membre, fermée par la PR (`Closes #7`). Un tableau GitHub Projects suit l’avancement.
- **Fichiers partagés** (`lib.rs`, `errors.rs`) : ajouter uniquement ses lignes, rebaser sur `main` juste avant la PR, résoudre les conflits soi-même.
- **Code produit avec une IA** : le relire, le comprendre et pouvoir l’expliquer à l’oral. Le sujet sanctionne la copie.

## Checklist avant rendu

- [ ] `git shortlog -sne` : les deux membres apparaissent avec un nombre de commits comparable, sous la bonne adresse
- [ ] Chaque membre a des commits dans `programs/`, `tests/`, `app/` et `docs/`
- [ ] Toutes les PR sont fusionnées et relues, aucune branche orpheline
- [ ] CI verte sur `main`, tag `v1.0-rendu` posé
- [ ] Les 6 contraintes du sujet sont chacune couvertes par au moins un test de succès et un test d’erreur
- [ ] Métadonnées conformes au format imposé (`name`, `type`, `value`, `hash`, `previousOwners`, `createdAt`, `lastTransferAt`) et accessibles par une passerelle IPFS
- [ ] Document de cas d’usage, rapport technique et README livrés
- [ ] Chacun sait expliquer les fonctionnalités de l’autre
