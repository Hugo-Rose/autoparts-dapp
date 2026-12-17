/**
 * IPFS upload script (Pinata).
 *
 *   npm run ipfs -- doc <file>          upload a reference document, print its CID
 *                                       (the CID to pass to mint_part as ipfs_cid)
 *   npm run ipfs -- part <address>      read a Part on-chain, build its metadata JSON
 *                                       and upload it
 *   npm run ipfs -- json <file.json>    validate and upload an existing metadata JSON
 *
 * Configuration (.env, see .env.example): PINATA_JWT, PINATA_GATEWAY, RPC_URL.
 */
import * as fs from "fs";
import * as path from "path";
import { Program, web3 } from "@anchor-lang/core";
import { buildMetadata, validateMetadata } from "./metadata";
import { DEFAULT_GATEWAY, gatewayUrl, uploadJson, uploadToPinata } from "./pinata";

const ROOT = path.resolve(__dirname, "..");

function loadEnv(): void {
  const envFile = path.join(ROOT, ".env");
  if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
}

function usage(): never {
  console.error("usage: npm run ipfs -- doc <file> | part <address> | json <file.json>");
  process.exit(1);
}

async function uploadDocument(file: string, jwt: string, gateway: string): Promise<void> {
  const bytes = fs.readFileSync(file);
  const result = await uploadToPinata(new Blob([bytes]), path.basename(file), jwt);
  console.log(`Document CID : ${result.cid}`);
  console.log(`Gateway URL  : ${gatewayUrl(result.cid, gateway)}`);
  console.log(`=> pass this CID as ipfs_cid to mint_part`);
}

async function uploadPartMetadata(address: string, jwt: string, gateway: string): Promise<void> {
  const idlPath = path.join(ROOT, "target", "idl", "autoparts.json");
  if (!fs.existsSync(idlPath)) throw new Error("IDL not found: run `anchor build` first");
  const idl = JSON.parse(fs.readFileSync(idlPath, "utf8"));

  const connection = new web3.Connection(process.env.RPC_URL ?? "http://127.0.0.1:8899", "confirmed");
  const program = new Program(idl, { connection });
  const part = await (program.account as any).part.fetch(new web3.PublicKey(address));

  const metadata = buildMetadata(part);
  const result = await uploadJson(metadata, `part-${address}.json`, jwt);
  console.log(JSON.stringify(metadata, null, 2));
  console.log(`Metadata CID : ${result.cid}`);
  console.log(`Gateway URL  : ${gatewayUrl(result.cid, gateway)}`);
}

async function uploadMetadataFile(file: string, jwt: string, gateway: string): Promise<void> {
  const json = JSON.parse(fs.readFileSync(file, "utf8"));
  const errors = validateMetadata(json);
  if (errors.length) throw new Error(`invalid metadata:\n- ${errors.join("\n- ")}`);
  const result = await uploadJson(json, path.basename(file), jwt);
  console.log(`Metadata CID : ${result.cid}`);
  console.log(`Gateway URL  : ${gatewayUrl(result.cid, gateway)}`);
}

async function main(): Promise<void> {
  loadEnv();
  const [command, arg] = process.argv.slice(2);
  if (!command || !arg) usage();

  const jwt = process.env.PINATA_JWT ?? "";
  const gateway = process.env.PINATA_GATEWAY || DEFAULT_GATEWAY;

  switch (command) {
    case "doc":
      return uploadDocument(arg, jwt, gateway);
    case "part":
      return uploadPartMetadata(arg, jwt, gateway);
    case "json":
      return uploadMetadataFile(arg, jwt, gateway);
    default:
      usage();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
