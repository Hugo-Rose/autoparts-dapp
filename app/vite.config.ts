import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const stub = (name: string) => fileURLToPath(new URL(`./src/stubs/${name}`, import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // @anchor-lang/core only uses these Node modules in NodeWallet.local(),
      // which reads a keypair file and is never called in the browser.
      fs: stub("fs.ts"),
      process: stub("process.ts"),
    },
  },
  build: {
    // web3.js + Anchor + wallet adapter weigh ~0.9 MB minified (~265 kB gzip):
    // expected for a Solana dApp, so the default 500 kB warning is raised.
    chunkSizeWarningLimit: 1000,
  },
});
