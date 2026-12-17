# Métadonnées IPFS

Chaque pièce a deux contenus sur IPFS :

1. **Le document de référence** (facture, certificat, photo) : son CID est stocké on-chain dans
   `Part.ipfs_cid` au moment du `mint_part`. C'est le champ `hash` des métadonnées.
2. **La fiche JSON de la pièce** : un instantané de l'état on-chain, au format imposé.

## Format

| Champ | Type | Source on-chain |
| --- | --- | --- |
| `name` | string | `Part.name` |
| `type` | `"Occasion"` \| `"Reconditionnée"` \| `"Certifiée"` | `Part.part_type` |
| `value` | entier, centimes d'euro | `Part.value` |
| `hash` | CID IPFS du document | `Part.ipfs_cid` |
| `previousOwners` | adresses base58, du plus ancien au plus récent | `Part.previous_owners` |
| `createdAt` | date ISO 8601 UTC | `Part.created_at` |
| `lastTransferAt` | date ISO 8601 UTC ou `null` | `Part.last_transfer_at` (0 = jamais) |

Exemples : [`examples/`](examples/).

## Utilisation

```bash
cp .env.example .env               # puis renseigner PINATA_JWT
npm run ipfs -- doc facture.pdf    # upload du document -> CID à passer à mint_part
npm run ipfs -- part <adresse>     # fiche JSON construite depuis la chaîne puis uploadée
npm run ipfs -- json metadata/examples/demarreur-certifie.json   # valide puis uploade un JSON
```

Le code est découpé en deux modules testés dans `tests/metadata.test.ts` :

- `metadata.ts` : `buildMetadata` (compte `Part` -> JSON) et `validateMetadata` ;
- `pinata.ts` : upload via l'API Pinata v3 (réseau public), clé lue dans `PINATA_JWT`.
