# AutoParts – front

React + Vite + TypeScript, wallet Phantom via `@solana/wallet-adapter`, client Anchor `@anchor-lang/core`
(la même bibliothèque que les tests).

## Lancer en local

```bash
# terminal 1 : validateur local avec le programme déployé
cd .. && anchor build
PHANTOM=<adresse de votre wallet Phantom>
solana-test-validator --reset --upgradeable-program \
  $(solana address -k target/deploy/autoparts-keypair.json) target/deploy/autoparts.so $PHANTOM

# terminal 2 : le front
npm install
npm run dev          # http://localhost:5173
```

Seule l'**autorité de mise à jour** du programme peut l'initialiser (`NotUpgradeAuthority` sinon) :
le dernier argument en fait votre wallet Phantom, qui peut alors cliquer sur « Initialiser le programme ».
Avec `--bpf-program`, le programme n'a pas d'autorité et personne ne peut l'initialiser.

Dans Phantom : **Paramètres → Paramètres développeur → Mode testnet**, puis choisir le réseau
**Solana Localnet** (`http://127.0.0.1:8899`). Le bouton « Airdrop 2 SOL » du front crédite le wallet.

Au premier lancement, « Initialiser le programme » crée la `Config` (4 pièces, 5 min, 10 min) avec le wallet
connecté comme admin, puis « S'enregistrer » crée le profil.

## Écrans

| Route | Écran |
| --- | --- |
| `#/` | **Mes pièces** : pièces du wallet connecté (filtre `memcmp` sur `owner`), compteur n / 4 |
| `#/new` | **Nouvelle pièce** : nom, catégorie, valeur, document → upload IPFS → `mint_part` → fiche JSON publiée sur IPFS |
| `#/part/<adresse>` | **Pièce** : détails, historique des propriétaires, transfert (propriétaire uniquement), fiche JSON |
| `#/market` | **Marché** : proposer un échange, accepter une offre reçue, annuler ses offres |

La page d'une pièce est lisible **sans wallet** : un acheteur peut vérifier une pièce à partir de son adresse.

## Upload IPFS (Pinata)

Le navigateur n'a jamais la clé Pinata. Il envoie les fichiers à `/pinata/...` ; le serveur Vite
(`npm run dev` ou `npm run preview`) relaie vers `uploads.pinata.cloud` en ajoutant l'en-tête
`Authorization` à partir de `PINATA_JWT`, lu dans le **`.env` à la racine du dépôt** (le même que le
script `npm run ipfs`). Sans clé, la création reste possible en saisissant le CID d'un document déjà publié.

## Configuration

Variables facultatives dans `app/.env.local` (non versionné) :

| Variable | Défaut |
| --- | --- |
| `VITE_RPC_URL` | `http://127.0.0.1:8899` |
| `VITE_CLUSTER_LABEL` | `localnet` si l'URL est locale |
| `VITE_IPFS_GATEWAY` | `https://gateway.pinata.cloud` |

## IDL

`src/idl/` contient une copie de l'IDL et des types générés par `anchor build`. Après toute modification
du programme : `npm run sync-idl` (la CI échoue si la copie n'est plus à jour).

## Structure

```
src/
├── main.tsx              # polyfill Buffer + fournisseurs wallet
├── App.tsx               # routage par hash (#/, #/new, #/part/<adresse>, #/market)
├── config.ts             # RPC, passerelle IPFS
├── solana/               # WalletContext, client Anchor + PDA, lecture des comptes
├── components/           # Layout, panneau d'état, retour de transaction
├── lib/                  # formatage, erreurs en français, hooks
└── stubs/                # modules Node (fs, process) absents du navigateur
```
