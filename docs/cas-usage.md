# Cas d'usage – AutoParts DApp

## 1. Contexte

Le marché des pièces automobiles d'occasion souffre d'un manque de confiance : origine inconnue,
kilométrage ou état invérifiable, factures perdues, pièces volées remises en circulation. AutoParts DApp
enregistre chaque pièce sur Solana avec sa catégorie, sa valeur déclarée, un document de référence stocké
sur IPFS et l'historique complet de ses propriétaires. Personne, pas même l'équipe du projet, ne peut
réécrire cet historique.

## 2. Acteurs

| Acteur | Description | Ce qu'il fait dans la DApp |
| --- | --- | --- |
| **Administrateur** | Déployeur du programme (l'équipe projet) | Initialise le compte `Config` et ajuste les paramètres (`max_parts`, `cooldown_secs`, `lock_secs`) |
| **Particulier** | Automobiliste qui vend ou achète une pièce | S'enregistre, crée ses pièces, les transfère ou les échange |
| **Garage / reconditionneur** | Professionnel qui remet des pièces en état | Crée des pièces reconditionnées ou certifiées, joint factures et rapports de contrôle |
| **Acheteur / vérificateur** | Toute personne qui consulte une pièce | Lit l'historique on-chain et le document IPFS, sans wallet obligatoire |

## 3. Catégories de pièces (tokenisation à niveaux)

Chaque pièce appartient à l'un des trois niveaux suivants, du moins au plus fiable :

| Niveau | Catégorie | Signification | Document IPFS attendu |
| --- | --- | --- | --- |
| 1 | **Occasion** | Pièce démontée d'un véhicule, vendue en l'état | Photo, facture d'origine si disponible |
| 2 | **Reconditionnée** | Pièce remise en état par un professionnel | Facture de reconditionnement |
| 3 | **Certifiée** | Pièce reconditionnée et contrôlée selon une norme | Certificat ou rapport de contrôle |

La catégorie est fixée à la création (`mint_part`) et n'est pas modifiable par le propriétaire.

## 4. Règles métier

| # | Règle | Où elle est appliquée |
| --- | --- | --- |
| R1 | Un utilisateur doit s'enregistrer (`register_user`) avant de posséder une pièce | Compte `UserProfile` requis par `mint_part` et `transfer_part` |
| R2 | Un utilisateur possède **4 pièces au maximum** (`Config.max_parts`) | `mint_part`, `transfer_part` (côté destinataire), `accept_offer` |
| R3 | Une pièce a un nom (1 à 32 octets), une valeur strictement positive et un CID IPFS (1 à 64 caractères) | `mint_part` |
| R4 | Seul le propriétaire courant peut transférer une pièce, et pas à lui-même | `transfer_part` |
| R5 | Chaque transfert ajoute l'ancien propriétaire à `previous_owners` et met à jour `last_transfer_at` | `transfer_part`, `accept_offer` |
| R6 | `previous_owners` garde les **10 derniers** propriétaires (taille de compte bornée) ; au-delà, le plus ancien sort de la liste | `transfer_part` |
| R7 | **Cooldown** : 5 minutes (`Config.cooldown_secs`) minimum entre deux actions sur une même pièce | Partie B (`timing.rs`) |
| R8 | **Lock** : une pièce acquise est bloquée 10 minutes (`Config.lock_secs`) avant de pouvoir repartir | Partie B (`timing.rs`) |
| R9 | Tous les horodatages proviennent de l'horloge du réseau (`Clock::get()`), jamais du client | Toutes les instructions |

## 5. Règles de conversion entre catégories (échanges)

Un échange (`accept_offer`, partie B) est **une pièce contre une pièce**, atomique : soit les deux
transferts ont lieu, soit aucun. Les règles ci-dessous fixent quelles catégories peuvent s'échanger.

| # | Règle | Exemple autorisé | Exemple refusé |
| --- | --- | --- | --- |
| C1 | Même catégorie : échange libre | Occasion ↔ Occasion | — |
| C2 | Catégories voisines (écart d'un niveau) : échange autorisé si la pièce de niveau inférieur a une valeur **au moins égale** à celle de niveau supérieur | Reconditionnée (500) ↔ Certifiée (450) | Reconditionnée (300) ↔ Certifiée (450) |
| C3 | Écart de deux niveaux (Occasion ↔ Certifiée) : **interdit** | — | Occasion ↔ Certifiée, quelle que soit la valeur |
| C4 | Un échange ne change jamais la catégorie d'une pièce : il change seulement son propriétaire | — | — |
| C5 | Les deux pièces doivent être hors cooldown et hors lock (R7, R8) ; après l'échange, chacune est verrouillée chez son nouveau propriétaire | — | — |

Justification :

- **C2** empêche de « blanchir » une pièce de faible valeur en l'échangeant contre une pièce mieux
  qualifiée : on ne monte d'un niveau qu'en cédant au moins autant de valeur déclarée.
- **C3** bloque le saut direct d'Occasion à Certifiée, qui passerait outre l'étape de reconditionnement.
- Un échange 1 contre 1 ne change pas le nombre de pièces de chaque participant : R2 est respectée
  automatiquement, mais `accept_offer` la vérifie quand même par sécurité.

Une offre ne peut pas porter sur deux pièces du même utilisateur (`TradeWithSelf`). Elle devient
définitivement inacceptable dès qu'une des deux pièces change de propriétaire, même si la pièce revient
ensuite (`StaleOffer`) : le maker l'annule et en crée une nouvelle.

Ces règles sont implémentées par Hamza dans `trade_rules.rs` et vérifiées par `create_offer` puis `accept_offer` ; toute modification doit être
reportée ici.

## 6. Scénarios

### S1 – Un garage enregistre une pièce reconditionnée

1. Le garage connecte Phantom et s'enregistre (`register_user`).
2. Il dépose la facture de reconditionnement : le front l'envoie sur IPFS (Pinata) et récupère le CID.
3. Il crée la pièce (`mint_part`) : nom « Alternateur Valeo 14V », catégorie Reconditionnée,
   valeur 18 000 (centimes), CID de la facture.
4. Le programme horodate la création (`created_at`) et incrémente le compteur de pièces du garage.
5. Le front publie sur IPFS la fiche JSON de la pièce (`name`, `type`, `value`, `hash`, `previousOwners`,
   `createdAt`, `lastTransferAt`).

### S2 – Un particulier achète la pièce

1. Le particulier s'enregistre.
2. Le garage transfère la pièce (`transfer_part`) vers le profil du particulier.
3. `previous_owners` contient maintenant le garage ; `last_transfer_at` est mis à jour.
4. Le particulier voit la pièce dans « Mes pièces » avec son historique.

### S3 – Limite de 4 pièces

Un utilisateur qui possède déjà 4 pièces ne peut ni en créer une cinquième (`MaxPartsReached` dans
`mint_part`), ni en recevoir une (`MaxPartsReached` dans `transfer_part`). Il doit d'abord en céder une.

### S4 – Vérification avant achat

Un acheteur reçoit l'adresse d'une pièce. Sans wallet, il consulte la page de la pièce : catégorie,
valeur, propriétaires successifs avec dates, lien vers le document sur une passerelle IPFS. Il vérifie
que le CID du document correspond bien au fichier présenté par le vendeur.

### S5 – Échange entre deux particuliers (partie B)

Alice propose son alternateur Reconditionné (valeur 18 000) contre le démarreur Certifié de Bob
(valeur 15 000). C2 est respectée (18 000 ≥ 15 000) ; si les deux pièces sont hors cooldown et hors lock,
Bob accepte et l'échange est exécuté en une seule transaction.

## 7. Hors périmètre

- Paiement en SOL ou en jeton lors d'un transfert : le transfert on-chain matérialise la cession,
  le paiement se fait hors chaîne.
- Vérification de l'identité réelle des garages (pas de KYC) : la catégorie est déclarative.
- Montée en catégorie d'une pièce existante (reconditionnement d'une pièce Occasion) : on crée une
  nouvelle pièce avec le nouveau document.
