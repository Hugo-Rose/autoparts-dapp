// Browser stub for Node's "fs" (see vite.config.ts).
export function readFileSync(): never {
  throw new Error("fs is not available in the browser");
}
export default { readFileSync };
