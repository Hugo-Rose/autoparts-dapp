# Rapport technique – AutoParts DApp

Traçabilité de pièces automobiles sur Solana · Projet Web3 SUPINFO

| Partie | Auteur | Sections |
| --- | --- | --- |
| A – cycle de vie des pièces | Hugo | 1 à 6 |
| B – échanges et règles temporelles | Hamza | 7 et suivantes (à rédiger, tâche B8) |

---

## 1. Architecture générale

```
 Navigateur (React + Vite)                Solana (programme Anchor « autoparts »)
 ┌──────────────────────────┐   tx signées  ┌───────────────────────────────────┐
 │ Phantom (wallet adapter) │ ────────────▶ │ initialize · update_config        │
 │ client @anchor-lang/core │ ◀──────────── │ register_user · mint_part         │
 │ écrans pièces            │  lecture RPC  │ transfer_part · (partie B : offres)│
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
- **Qualité** : 38 tests Mocha sur validateur local, CI GitHub Actions (build sans warning, tests,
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

## Partie B – échanges et règles temporelles (Hamza, tâche B8)

*Sections à rédiger : modèle `TradeOffer`, `create_offer` / `cancel_offer` / `accept_offer`,
règles de conversion C1 à C5, cooldown et lock, tests avec bankrun.*
