# Matrice de couverture des tests

## Contraintes du sujet

| # | Contrainte | Instructions concernées | Fichier(s) de test | Tests de succès | Tests d'erreur |
| --- | --- | --- | --- | --- | --- |
| 1 | Tokenisation à niveaux (Occasion, Reconditionnée, Certifiée) | `mint_part` | `parts.test.ts` | supports the three categories | — |
| 2 | Échanges et règles de conversion (C1–C5) | `create_offer`, `accept_offer` | `trade.test.ts` | same category swap (C1), adjacent OK (C2), Occasion-Reconditionnée OK | InsufficientValue (C2), CategoryGapTooLarge (C3), TradeWithSelf, StaleOffer |
| 3 | Limite de 4 pièces par utilisateur | `mint_part`, `transfer_part`, `accept_offer` | `parts.test.ts`, `transfer.test.ts`, `trade.test.ts` | mint 4 OK, transfer to user with 3 OK | MaxPartsReached (5e mint), MaxPartsReached (transfer), part counts stable (exchange) |
| 4a | Cooldown 5 min entre deux actions | `transfer_part`, `create_offer`, `accept_offer` | `timing.test.ts` | transfer after cooldown, immediate with cooldown=0 | CooldownActive (transfer, create_offer, accept_offer) |
| 4b | Lock 10 min après acquisition | `transfer_part`, `create_offer`, `accept_offer` | `timing.test.ts` | re-transfer after lock expires, locked_until value, lock des deux pièces après échange | PartLocked (transfer, create_offer) |
| 5 | Stockage IPFS (document + fiche JSON) | `mint_part` (CID on-chain) | `parts.test.ts`, `metadata.test.ts` | valid CID stored, metadata JSON built | InvalidCid |
| 6 | Tests automatisés | — | tous | 38 (A) + 29 (B) = 67 tests | — |

## Codes d'erreur

### Partie A (Hugo)

| Code | Description | Test(s) |
| --- | --- | --- |
| `InvalidConfig` | Paramètres invalides | `parts.test.ts`: initialize/update_config avec max=0 ou durée négative |
| `Unauthorized` | Non-admin tente update_config | `parts.test.ts`: update_config par un tiers |
| `NotUpgradeAuthority` | Non-authority tente initialize | `parts.test.ts`: initialize par un tiers |
| `MaxPartsReached` | 5e pièce ou destinataire plein | `parts.test.ts`: 5e mint ; `transfer.test.ts`: transfer vers user avec 4 |
| `InvalidName` | Nom vide, blanc, ou > 32 octets | `parts.test.ts`: 3 cas |
| `InvalidCid` | CID vide, > 64, ou non-alphanumérique | `parts.test.ts`: 3 cas |
| `InvalidValue` | Valeur = 0 | `parts.test.ts` |
| `NotPartOwner` | Transfert par un non-propriétaire | `transfer.test.ts` |
| `TransferToSelf` | Transfert à soi-même | `transfer.test.ts` |

### Partie B (Hamza)

| Code | Description | Test(s) |
| --- | --- | --- |
| `CooldownActive` | Action pendant le cooldown | `timing.test.ts`: transfert immédiat après mint, `create_offer` et `accept_offer` pendant le cooldown |
| `PartLocked` | Action sur pièce verrouillée | `timing.test.ts`: re-transfert après acquisition, offre sur une pièce verrouillée (maker ou taker) |
| `CategoryGapTooLarge` | Occasion ↔ Certifiée | `trade.test.ts`: échange niveaux 1-3 |
| `InsufficientValue` | Valeur insuffisante (C2) | `trade.test.ts`: Reconditionnée 300 vs Certifiée 450 |
| `NotOfferMaker` | Annulation par un tiers | `trade.test.ts`: cancel par non-maker |
| `NotTakerPartOwner` | Taker ne possède pas la pièce | `trade.test.ts`: acceptation après transfert de la pièce du taker, par l'ancien et par le nouveau propriétaire |
| `SamePartTrade` | Offre pièce contre elle-même | `trade.test.ts` |
| `TradeWithSelf` | Offre entre deux pièces du même utilisateur | `trade.test.ts` |
| `StaleOffer` | Une pièce a changé de propriétaire depuis l'offre, puis est revenue | `trade.test.ts`: côté maker et côté taker |

## Récapitulatif par fichier de test

| Fichier | Tests | Partie |
| --- | --- | --- |
| `setup.test.ts` | 2 | A |
| `parts.test.ts` | 18 | A |
| `transfer.test.ts` | 9 | A (adapté pour B2) |
| `metadata.test.ts` | 9 | A |
| `timing.test.ts` | 10 | B |
| `trade.test.ts` | 19 | B |
| **Total** | **67** | |
