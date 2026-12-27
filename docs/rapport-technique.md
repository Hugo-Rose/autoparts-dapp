# Rapport technique – AutoParts DApp

Traçabilité de pièces automobiles sur Solana · Projet Web3 SUPINFO

| Partie | Auteur | Sections |
| --- | --- | --- |
| A – cycle de vie des pièces | Hugo | 1 à 8 |
| B – échanges et règles temporelles | Hamza | 9 à 14 |

---

## 1. Architecture générale

```
 Navigateur (React + Vite)                Solana (programme Anchor « autoparts »)
 ┌──────────────────────────┐   tx signées  ┌───────────────────────────────────┐
 │ Phantom (wallet adapter) │ ────────────▶ │ initialize · update_config        │
 │ client @anchor-lang/core │ ◀──────────── │ register_user · mint_part         │
 │ écrans pièces            │  lecture RPC  │ transfer_part · create_offer      │
 │                          │               │ cancel_offer · accept_offer       │
 └────────────┬─────────────┘               └───────────────────────────────────┘
              │ /pinata (proxy du serveur Vite, clé côté serveur)
              ▼
        IPFS (Pinata) : documents des pièces + fiches JSON
```

- **Programme on-chain** (`programs/autoparts`) : Rust + Anchor 1.2.2. Une instruction par fichier
  (`instructions/`), un compte par fichier (`state/`), constantes et codes d'erreur séparés.
- **Client** : le même client TypeScript `@anchor-lang/core` sert aux tests et au front ; il est typé
  à partir de l'IDL généré par `anchor build`.
- **Stockage décentralisé** : IPFS via Pinata, pour les documents et les fiches de métadonnées.
- **Qualité** : 67 tests Mocha (38 en partie A, 29 en partie B) sur validateur local, CI GitHub Actions (build sans warning, tests,
  lint et build du front, cohérence de l'IDL embarqué dans le front).

La chaîne est la **source de vérité** : tout ce qui conditionne une règle (propriétaire, compteurs,
horodatages, catégorie) est on-chain. IPFS ne contient que ce qui est trop volumineux pour un compte
(le document) et une vue lisible de l'état (la fiche JSON).

## 2. Modèle de données

Tous les comptes sont des **PDA** (Program Derived Addresses) : leur adresse est dérivée de seeds et
du program ID, sans clé privée. N'importe qui peut la recalculer, seul le programme peut les modifier.

| Compte | Seeds | Champs | Taille |
| --- | --- | --- | --- |
| `Config` | `["config"]` | `admin`, `max_parts` (4), `cooldown_secs` (300), `lock_secs` (600), `part_count`, `bump` | 66 o |
| `UserProfile` | `["user", owner]` | `owner`, `part_count`, `registered_at`, `bump` | 50 o |
| `Part` | `["part", id u64 LE]` | `owner`, `id`, `name` (≤ 32 o), `part_type`, `value`, `ipfs_cid` (≤ 64), `previous_owners` (≤ 10), `created_at`, `last_transfer_at`, `locked_until`, `last_action_at`, `bump` | 518 o |

Choix structurants :

- **Tailles bornées partout** (`#[max_len]`) : un compte Solana a une taille fixée à sa création et
  payée en rent (≈ 0,0045 SOL pour une pièce). Une chaîne ou une liste non bornée est impossible.
- **`owner` en premier champ de `Part`** : le front liste les pièces d'un wallet avec un seul filtre
  `memcmp` à l'offset 8 (juste après le discriminant Anchor), exécuté par le nœud RPC.
- **Adresse de pièce indépendante du propriétaire** (`["part", id]`) : la pièce garde la même adresse
  toute sa vie ; son historique y reste attaché.
- **Valeurs entières** : `value` en centimes d'euro (`u64`), horodatages Unix en `i64` comme
  `Clock::unix_timestamp`. Aucun flottant on-chain.
- **Champs réservés à la partie B dès la création du compte** : `locked_until` et `last_action_at`.
  Ajouter un champ plus tard imposerait une migration de tous les comptes existants.

## 3. Tokenisation à niveaux (contrainte 1)

Chaque pièce est un compte unique et non fongible, possédé par un wallet : c'est un « jeton » au
sens de la traçabilité, sans passer par un standard de token (SPL), qui n'apporterait ici ni
historique ni catégorie.

```rust
pub enum PartType { Occasion, Reconditionnee, Certifiee }   // niveaux 1, 2, 3
```

- La catégorie est choisie au **mint** et n'est **jamais modifiable** : aucune instruction ne
  réécrit `part_type`. La confiance accordée à une pièce repose donc sur ce qui a été déclaré et
  prouvé (document IPFS) à sa création.
- `PartType::level()` renvoie 1 à 3 ; la partie B s'en sert pour les règles de conversion entre
  catégories (C1 à C5, `docs/cas-usage.md`) : même niveau libre, écart d'un niveau sous condition de
  valeur, Occasion ↔ Certifiée interdit.
- Les identifiants Rust sont en ASCII (`Reconditionnee`) car l'IDL n'accepte pas les accents ; le
  front et la fiche JSON affichent les libellés accentués.

### Création d'une pièce : `mint_part`

1. Validations : nom de 1 à 32 octets UTF-8 et non blanc (`InvalidName`), valeur > 0
   (`InvalidValue`), CID de 1 à 64 caractères alphanumériques (`InvalidCid`).
2. Limite : `UserProfile.part_count < Config.max_parts`, sinon `MaxPartsReached`.
3. Création du PDA `["part", config.part_count]`, `created_at = last_action_at = Clock::get()`,
   `last_transfer_at = 0`, historique vide.
4. Incrément de `Config.part_count` et de `UserProfile.part_count`.

Le `UserProfile` est retrouvé par ses seeds `["user", signataire]` : un utilisateur ne peut ni minter
sans être enregistré (`AccountNotInitialized`), ni passer le profil d'un autre pour contourner sa
limite (`ConstraintSeeds`). Les deux cas sont testés.

## 4. Transfert et historique des propriétaires

`transfer_part` déplace une pièce vers un **utilisateur enregistré**, désigné par son `UserProfile` :

| Contrôle | Mécanisme | Erreur |
| --- | --- | --- |
| Le signataire est le propriétaire | `has_one = owner` sur `Part` | `NotPartOwner` |
| Le profil expéditeur est celui du signataire | seeds `["user", owner]` | `ConstraintSeeds` |
| Le destinataire est enregistré | le compte `to_profile` doit exister | `AccountNotInitialized` |
| Pas de transfert à soi-même | `to_profile.owner != owner` | `TransferToSelf` |
| Le destinataire a moins de 4 pièces | `Config.can_own_one_more` | `MaxPartsReached` |

L'historique est tenu par `Part::record_transfer(new_owner, now)` : l'ancien propriétaire est ajouté
à la fin de `previous_owners`, `owner`, `last_transfer_at` et `last_action_at` sont mis à jour.
Au-delà de 10 entrées, la plus ancienne est retirée (fenêtre glissante) : la taille du compte reste
fixe et la pièce reste transférable. L'historique complet reste reconstructible à partir des
transactions, qui sont publiques et permanentes. La même méthode est réutilisable par `accept_offer`
(partie B).

**Point technique rencontré** : Anchor 1.x rejette un compte mutable passé deux fois avec une erreur
générique (`ConstraintDuplicateMutableAccount`) *avant* d'évaluer les contraintes du programme ; un
transfert à soi-même renvoyait donc cette erreur au lieu de `TransferToSelf`. L'attribut `dup` sur
`to_profile` désactive ce contrôle pour ce seul champ ; la contrainte `TransferToSelf` garantit que les
deux profils ne sont jamais le même compte quand le handler s'exécute.

## 5. Limites et paramètres (contrainte 3)

### Limite de 4 pièces

Le compteur `UserProfile.part_count` matérialise la règle :

| Événement | Effet sur les compteurs | Contrôle |
| --- | --- | --- |
| `mint_part` | `+1` pour le créateur | refus si déjà `max_parts` |
| `transfer_part` | `−1` expéditeur, `+1` destinataire | refus si le destinataire a déjà `max_parts` |
| `accept_offer` (B) | inchangés (échange 1 contre 1) | vérifié par sécurité |

Vérifier la limite en O(1) avec un compteur est indispensable : un programme Solana ne peut pas
« compter » les comptes `Part` d'un propriétaire (pas de requête sur l'état global pendant
l'exécution), et un comptage côté client ne serait pas une garantie.

### Paramètres modifiables

`max_parts`, `cooldown_secs` et `lock_secs` sont stockés dans `Config` et non compilés dans le
programme :

- `initialize(4, 300, 600)` crée la configuration ; les valeurs du sujet sont exposées dans l'IDL
  (`DEFAULT_MAX_PARTS`, `DEFAULT_COOLDOWN_SECS`, `DEFAULT_LOCK_SECS`), que le front relit.
- `initialize` est réservé à l'**autorité de mise à jour** du programme, qui devient l'admin : sans
  cela, n'importe qui surveillant le déploiement pourrait l'appeler le premier et prendre le rôle
  d'admin. Le programme lit l'autorité dans son compte `ProgramData` (loader BPF upgradeable), dont
  l'adresse est dérivée du program ID (`seeds = [program.key()]` avec `program: Program<Autoparts>`,
  `seeds::program = bpf_loader_upgradeable`) :
  impossible de lui substituer un autre compte. Sinon : `NotUpgradeAuthority`.
- `update_config` permet à l'admin de les changer sans redéployer (`has_one = admin`, sinon
  `Unauthorized`) ; les paramètres invalides sont refusés (`InvalidConfig`).

### Horodatages

Tous les horodatages (`registered_at`, `created_at`, `last_transfer_at`, `last_action_at`) viennent
de `Clock::get()`, l'horloge du cluster : un client ne peut pas antidater une action. Les tests
comparent chaque horodatage à l'horloge du validateur lue avant et après la transaction.

### Sécurité des calculs

Le profil `release` active `overflow-checks` : un dépassement d'entier fait échouer la transaction au
lieu de produire un compteur faux. Toute transaction refusée est annulée en bloc (atomicité) ; les
tests de refus vérifient que l'état n'a pas changé.

## 6. Stockage IPFS (contrainte 5)

### Deux objets par pièce

| Objet | Contenu | Lien avec la chaîne |
| --- | --- | --- |
| **Document de référence** | facture, certificat, photo | son CID est inscrit dans `Part.ipfs_cid` au mint (champ `hash`) |
| **Fiche JSON** | instantané lisible de l'état on-chain | construite depuis le compte, republiable après chaque transfert |

Un **CID** est dérivé du contenu (multihash) : modifier un octet du document change son CID. Comme
le CID est gravé on-chain et immuable, il suffit de recalculer le CID d'un document présenté par un
vendeur pour savoir s'il est authentique. Le CID du document n'est pas stocké dans la fiche JSON
« à côté » de la chaîne : c'est le champ `hash` de la fiche, recopié depuis le compte.

### Format de la fiche (imposé)

```json
{
  "name": "Alternateur Valeo 14V",
  "type": "Reconditionnée",
  "value": 18000,
  "hash": "bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku",
  "previousOwners": ["DSJap8fAW5vVr9cuz2GdupGK59V6vr97BAfEKj2zyVnZ"],
  "createdAt": "2026-12-17T18:21:18.000Z",
  "lastTransferAt": "2026-12-17T18:21:19.000Z"
}
```

- `buildMetadata` (`metadata/metadata.ts`) convertit un compte `Part` en fiche : libellé de
  catégorie, valeur en centimes, adresses en base58, dates ISO 8601, `lastTransferAt: null` si la pièce
  n'a jamais été transférée. `validateMetadata` contrôle le format (champs manquants ou en trop, types).
- Le **même module** est utilisé par le script `npm run ipfs` et par le front : une seule définition
  du format.

### Upload et gestion de la clé

- API Pinata v3, réseau **public** (sinon le fichier n'est pas accessible depuis une passerelle).
- La clé `PINATA_JWT` est dans `.env`, ignoré par git ; le dépôt ne contient que `.env.example`.
- **Script** : `npm run ipfs -- doc <fichier>` (document → CID à passer au mint),
  `part <adresse>` (fiche construite depuis la chaîne), `json <fichier>` (fiche validée puis envoyée).
- **Front** : le navigateur n'a jamais la clé. Il envoie les fichiers à `/pinata` ; le serveur Vite
  relaie vers Pinata en ajoutant l'en-tête `Authorization`. Une variable `VITE_*` aurait été copiée
  dans le JavaScript livré au navigateur.
- **Tests** : `fetch` est injectable ; les tests vérifient la requête (URL, `Bearer`, `network=public`,
  contenu) avec une fausse réponse Pinata, sans clé ni réseau en CI.

### Interface

Capture de la page d'une pièce (lisible sans wallet) : catégorie et niveau, valeur, lien vers le
document sur la passerelle IPFS, historique des propriétaires, fiche JSON et bouton de publication.

![Page d'une pièce](img/fiche-piece.png)

## 7. Tests de la partie A (contrainte 6)

38 tests Mocha exécutés sur `solana-test-validator` (`npm test`), en local et en CI :

| Fichier | Tests | Couverture |
| --- | --- | --- |
| `setup.test.ts` | 2 | déploiement, cohérence IDL / program ID |
| `parts.test.ts` | 18 | `initialize`, `update_config`, `register_user`, `mint_part`, limite de 4 |
| `transfer.test.ts` | 9 | transfert, compteurs, historique et sa borne, refus |
| `metadata.test.ts` | 9 | format JSON depuis la chaîne, exemples, validation, client Pinata |

Chaque code d'erreur de la partie A est déclenché par au moins un test :

| Code | Test(s) |
| --- | --- |
| `InvalidConfig` | `initialize` avec `max_parts = 0` ou durée négative ; `update_config` avec durée négative |
| `Unauthorized` | `update_config` signé par un autre wallet que l'admin |
| `NotUpgradeAuthority` | `initialize` signé par un autre wallet que l'autorité de mise à jour |
| `MaxPartsReached` | 5e mint ; transfert vers un utilisateur qui a déjà 4 pièces |
| `InvalidName` | nom vide, blanc, de 33 octets (32 octets accepté) |
| `InvalidCid` | CID vide, de 65 caractères, URL `ipfs://…` |
| `InvalidValue` | valeur 0 |
| `NotPartOwner` | transfert signé par un tiers |
| `TransferToSelf` | transfert au propriétaire actuel |

S'y ajoutent les refus natifs d'Anchor qui protègent les règles : double `initialize` et double
`register_user` (compte existant), wallet ou destinataire non enregistré (`AccountNotInitialized`),
profil d'un autre utilisateur (`ConstraintSeeds`).

## 8. Limites connues de la partie A

- La catégorie est déclarative : la preuve est le document IPFS, il n'y a pas de vérification
  d'identité des garages.
- L'historique on-chain est limité aux 10 derniers propriétaires (l'historique complet reste dans
  les transactions).
- Le proxy Pinata n'existe qu'avec le serveur Vite ; un hébergement statique demanderait une petite
  fonction serveur équivalente.
- Le front n'a pas de tests automatisés ; les parcours signés avec Phantom ont été vérifiés
  manuellement côté lecture seulement dans l'environnement de développement.

---

## Partie B – échanges et règles temporelles (Hamza)

## 9. Modèle `TradeOffer`

Le marché d'échange repose sur un compte supplémentaire :

| Compte | Seeds | Champs | Taille |
| --- | --- | --- | --- |
| `TradeOffer` | `["offer", maker, maker_part]` | `maker`, `maker_part`, `taker_part`, `taker`, `created_at`, `bump` | 145 o |

Une seule offre active par couple (maker, maker_part) : le maker doit annuler une offre existante avant
d'en créer une nouvelle pour la même pièce. L'offre est ciblée (elle désigne explicitement le taker et sa
pièce) pour éviter les swaps involontaires.

## 10. Cooldown et lock (contraintes R7, R8)

### Mécanisme

Deux gardes temporelles empêchent le trading trop rapide :

| Règle | Champ vérifié | Condition | Erreur |
| --- | --- | --- | --- |
| **Cooldown** (R7) | `Part.last_action_at` | `now >= last_action_at + Config.cooldown_secs` | `CooldownActive` |
| **Lock** (R8) | `Part.locked_until` | `now >= locked_until` | `PartLocked` |

Les deux vérifications sont factorisées dans `timing::require_tradeable(part, config, now)`, appelé par
`transfer_part`, `create_offer` et `accept_offer`. Après un transfert ou un échange, `timing::apply_lock`
fixe `locked_until = now + lock_secs` et met à jour `last_action_at`.

### Paramètres

Les durées sont dans `Config` (300 s et 600 s par défaut) et modifiables par l'admin sans redéployer.
Les tests utilisent `update_config` pour poser des durées courtes (2 s) au lieu d'attendre 5 ou 10 minutes
réelles. Les tests existants de `transfer_part` désactivent temporairement cooldown et lock (`update_config(4, 0, 0)`)
pour ne pas être impactés par la partie B.

### Affichage front

La page d'une pièce affiche un indicateur en temps réel : « Verrouillée (Xm Ys) », « Cooldown (Xm Ys) »
ou « Disponible ». Le composant `TimingStatus` calcule le temps restant depuis `lockedUntil` et
`lastActionAt` côté client, avec le cooldown lu dans `Config`, et se met à jour chaque seconde.

## 11. Instructions d'échange

### `create_offer`

1. Vérifie que le maker possède `maker_part` (`has_one = owner`).
2. Vérifie que les deux pièces sont différentes (`SamePartTrade`).
3. Vérifie cooldown et lock sur les deux pièces (`require_tradeable`).
4. Refuse une offre entre deux pièces du même utilisateur (`TradeWithSelf`).
5. Vérifie les règles de conversion C1 à C3 (`trade_rules::require_exchangeable`) : une offre que
   personne ne pourrait accepter n'est jamais créée.
6. Crée le PDA `TradeOffer` avec le taker déduit du propriétaire actuel de `taker_part`.

### `cancel_offer`

Seul le maker peut annuler (`NotOfferMaker`). Le compte est fermé (`close = maker`), le rent revient
au maker.

### `accept_offer`

L'instruction la plus complexe du programme :

1. **Vérifications temporelles** : les deux pièces doivent être hors cooldown et hors lock (C5).
2. **Vérifications de propriété** : le maker possède toujours `maker_part`, le taker (signataire)
   possède toujours `taker_part`. Aucune des deux pièces n'a changé de propriétaire depuis la création
   de l'offre (`last_transfer_at <= created_at`, sinon `StaleOffer`) : sans ce contrôle, une ancienne
   offre redeviendrait acceptable si la pièce revenait à son propriétaire.
3. **Règles de conversion** (C1 à C4), revérifiées avec la même fonction que `create_offer` :
   - C1 : même catégorie → échange libre, pas de condition de valeur.
   - C2 : catégories voisines (écart d'un niveau) → la pièce de niveau inférieur doit avoir une
     valeur ≥ celle de niveau supérieur (`InsufficientValue`).
   - C3 : Occasion ↔ Certifiée (écart de deux niveaux) → interdit (`CategoryGapTooLarge`).
   - C4 : les catégories ne changent jamais, seuls les propriétaires sont échangés.
4. **Vérification R2** : les compteurs de pièces ne changent pas (échange 1-pour-1), mais la limite
   est vérifiée par sécurité.
5. **Swap atomique** : `record_transfer` est appelé sur chaque pièce, puis `apply_lock` verrouille
   les deux pièces chez leur nouveau propriétaire.
6. L'offre est fermée (`close = maker`).

Le calcul de l'écart de niveau utilise `PartType::level()` (1 à 3) et la différence entre le niveau supérieur et le niveau inférieur.
L'atomicité est garantie par Solana : si une vérification échoue, toute la transaction est annulée.

## 12. Front-end du marché (B7)

### Écran « Marché » (`MarketPage`)

Trois sections :

1. **Proposer un échange** : formulaire avec sélection de sa pièce (dropdown) et saisie de l'adresse
   de la pièce souhaitée. Appelle `create_offer`.
2. **Offres reçues** : liste des offres où le wallet connecté est le taker. Chaque offre affiche les
   adresses abrégées des pièces et un bouton « Accepter » qui appelle `accept_offer`.
3. **Mes offres en cours** : offres créées par le wallet, avec un bouton « Annuler » (`cancel_offer`).

### Hooks

- `useMyOffers()` : filtre les offres par maker.
- `useIncomingOffers()` : filtre par taker.
- `useAllOffers()` : toutes les offres (pour une future page publique).

Les offres sont chargées via `program.account.tradeOffer.all()` puis filtrées côté client. Sur un
réseau avec beaucoup d'offres, un filtre `memcmp` sur le champ `maker` ou `taker` serait plus efficace.

### Navigation

Un lien « Marché » est ajouté à la barre de navigation (`Layout.tsx`). La route `#/market` est gérée
par le routeur hash existant.

## 13. Tests de la partie B (contrainte 6)

### Tests cooldown et lock (`timing.test.ts`, B5)

10 tests. Les transferts utilisent des durées courtes (2 secondes) ; les tests sur les offres changent la
configuration entre deux actions, sans attente :

| Test | Résultat attendu |
| --- | --- |
| Transfert immédiat après mint | `CooldownActive` |
| Transfert après expiration du cooldown | Succès |
| Re-transfert immédiat après acquisition | `PartLocked` |
| Re-transfert après expiration du lock | Succès |
| Vérification de `locked_until` | Valeur cohérente avec `now + lock_secs` |
| Cooldown=0 et lock=0 | Transferts chaînés immédiats |
| `create_offer` pendant le cooldown | `CooldownActive` |
| `create_offer` avec une pièce verrouillée (maker ou taker) | `PartLocked` |
| `accept_offer` pendant le cooldown | `CooldownActive` |
| Verrou après échange | Les deux pièces sont bloquées chez leur nouveau propriétaire |

### Tests offres et conversion (`trade.test.ts`, B6)

19 tests :

| Test | Règle | Résultat attendu |
| --- | --- | --- |
| Création d'offre avec données correctes | — | Compte créé |
| Offre pour une pièce non possédée | — | `NotPartOwner` |
| Offre d'une pièce avec elle-même | — | `SamePartTrade` |
| Offre entre deux pièces du même utilisateur | — | `TradeWithSelf` |
| Annulation par le maker | — | Compte fermé |
| Annulation par un tiers | — | `NotOfferMaker` |
| Échange même catégorie (C1) | C1 | Swap réussi |
| Historique des propriétaires après échange | R5 | Anciens propriétaires enregistrés |
| Reconditionnée ↔ Certifiée, valeur OK | C2 | Swap réussi |
| Occasion ↔ Reconditionnée, valeur OK | C2 | Swap réussi |
| Catégories voisines, valeur insuffisante | C2 | `InsufficientValue` dès `create_offer` |
| Occasion ↔ Certifiée | C3 | `CategoryGapTooLarge` dès `create_offer` |
| Catégories inchangées après échange (C4) | C4 | `partType` identique |
| Compteurs inchangés (R2) | R2 | `partCount` stable |
| Fermeture de l'offre après acceptation | — | Compte nul |
| Pièce du taker transférée après l'offre | — | `NotTakerPartOwner` |
| Pièce du maker transférée après l'offre | — | `NotPartOwner` |
| Pièce du maker partie puis revenue | — | `StaleOffer` |
| Pièce du taker partie puis revenue | — | `StaleOffer` |

### Couverture des erreurs de la partie B

| Code | Test(s) |
| --- | --- |
| `CooldownActive` | Transfert immédiat après mint ; `create_offer` et `accept_offer` pendant le cooldown |
| `PartLocked` | Re-transfert après acquisition ; `create_offer` sur une pièce verrouillée |
| `CategoryGapTooLarge` | Occasion ↔ Certifiée |
| `InsufficientValue` | Reconditionnée (300) ↔ Certifiée (450) |
| `NotOfferMaker` | Annulation par un tiers |
| `NotTakerPartOwner` | Acceptation après transfert de la pièce du taker |
| `SamePartTrade` | Offre d'une pièce avec elle-même |
| `TradeWithSelf` | Offre entre deux pièces du même utilisateur |
| `StaleOffer` | Acceptation après le départ puis le retour d'une pièce |

## 14. Limites connues de la partie B

- Le temps restant affiché par `TimingStatus` dépend de l'horloge du navigateur ; seule celle du réseau
  fait foi pour le programme.
- Une offre périmée reste visible dans le marché, et son compte reste ouvert, jusqu'à son annulation par
  le maker ; la tentative d'acceptation échoue avec un message explicite.
- `StaleOffer` compare des horodatages à la seconde : avec `lock_secs = 0`, un aller-retour dans la seconde
  de création de l'offre ne serait pas détecté. Le verrou de 10 minutes exclut ce cas.
- Les offres sont chargées en totalité puis filtrées côté client : sur un réseau avec beaucoup
  d'offres, un filtre `memcmp` RPC serait plus performant.
- Il n'y a pas de notification lorsqu'une offre est reçue : le taker doit consulter la page Marché.
- Les offres n'expirent pas automatiquement : le maker doit les annuler manuellement si elles ne
  sont plus pertinentes.
