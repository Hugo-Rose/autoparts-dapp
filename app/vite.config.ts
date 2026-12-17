import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, searchForWorkspaceRoot, type ProxyOptions } from "vite";

const stub = (name: string) => fileURLToPath(new URL(`./src/stubs/${name}`, import.meta.url));
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // PINATA_JWT is read from the repository's .env (the same file as the upload
  // script). It has no VITE_ prefix, so it is never bundled into the client:
  // the dev/preview server adds it to the requests it forwards to Pinata.
  const env = loadEnv(mode, repoRoot, "");
  const pinataProxy: Record<string, ProxyOptions> = {
    "/pinata": {
      target: "https://uploads.pinata.cloud",
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/pinata/, ""),
      headers: env.PINATA_JWT ? { Authorization: `Bearer ${env.PINATA_JWT}` } : {},
    },
  };

  return {
    plugins: [react()],
    resolve: {
      alias: {
        // @anchor-lang/core only uses these Node modules in NodeWallet.local(),
        // which reads a keypair file and is never called in the browser.
        fs: stub("fs.ts"),
        process: stub("process.ts"),
      },
    },
    server: {
      proxy: pinataProxy,
      // The front reuses metadata/metadata.ts (shared with the upload script).
      fs: { allow: [searchForWorkspaceRoot(process.cwd()), `${repoRoot}/metadata`] },
    },
    preview: { proxy: pinataProxy },
    build: {
      // web3.js + Anchor + wallet adapter weigh ~0.9 MB minified (~265 kB gzip):
      // expected for a Solana dApp, so the default 500 kB warning is raised.
      chunkSizeWarningLimit: 1000,
    },
  };
});
