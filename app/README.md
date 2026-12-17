# AutoParts – front

React + Vite + TypeScript, wallet Phantom via `@solana/wallet-adapter`, client Anchor `@anchor-lang/core`
(la même bibliothèque que les tests).

## Lancer en local

```bash
# terminal 1 : validateur local avec le programme déployé
cd .. && anchor build
solana-test-validator --reset --bpf-program $(solana address -k target/deploy/autoparts-keypair.json) target/deploy/autoparts.so

# terminal 2 : le front
npm install
npm run dev          # http://localhost:5173
```

Dans Phantom : **Paramètres → Paramètres développeur → Mode testnet**, puis choisir le réseau
**Solana Localnet** (`http://127.0.0.1:8899`). Le bouton « Airdrop 2 SOL » du front crédite le wallet.

Au premier lancement, « Initialiser le programme » crée la `Config` (4 pièces, 5 min, 10 min) avec le wallet
connecté comme admin, puis « S'enregistrer » crée le profil.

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
├── App.tsx               # routage par hash (#/, #/new, #/part/<adresse>)
├── config.ts             # RPC, passerelle IPFS
├── solana/               # WalletContext, client Anchor + PDA, lecture des comptes
├── components/           # Layout, panneau d'état, retour de transaction
├── lib/                  # formatage, erreurs en français, hooks
└── stubs/                # modules Node (fs, process) absents du navigateur
```
