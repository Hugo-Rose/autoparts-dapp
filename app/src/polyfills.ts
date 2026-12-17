// The Anchor client and web3.js expect Node's Buffer global in the browser.
import { Buffer } from "buffer";

if (!("Buffer" in globalThis)) {
  (globalThis as unknown as { Buffer: typeof Buffer }).Buffer = Buffer;
}
