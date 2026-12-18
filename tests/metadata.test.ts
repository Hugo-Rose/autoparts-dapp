import * as fs from "fs";
import * as path from "path";
import { expect } from "chai";
import { buildMetadata, partTypeLabel, validateMetadata } from "../metadata/metadata";
import { gatewayUrl, PINATA_UPLOAD_URL, uploadJson, uploadToPinata } from "../metadata/pinata";
import {
  DEFAULTS,
  ensureConfig,
  mintPart,
  newRegisteredUser,
  PartType,
  program,
  SAMPLE_CID,
  transferPart,
  updateConfig,
} from "./helpers";

const EXAMPLES = path.join(__dirname, "..", "metadata", "examples");

describe("metadata: JSON format", () => {
  before(async () => {
    await ensureConfig();
    await updateConfig(DEFAULTS.maxParts, 0, 0);
  });

  after(async () => {
    await updateConfig(DEFAULTS.maxParts, DEFAULTS.cooldownSecs, DEFAULTS.lockSecs);
  });

  it("builds the imposed JSON format from an on-chain part", async () => {
    const owner = await newRegisteredUser();
    const { part } = await mintPart(owner, {
      name: "Démarreur Bosch",
      partType: PartType.certifiee,
      value: 15_000,
    });
    const onChain = await program.account.part.fetch(part);

    const metadata = buildMetadata(onChain);
    expect(Object.keys(metadata)).to.have.members([
      "name",
      "type",
      "value",
      "hash",
      "previousOwners",
      "createdAt",
      "lastTransferAt",
    ]);
    expect(metadata).to.include({
      name: "Démarreur Bosch",
      type: "Certifiée",
      value: 15_000,
      hash: SAMPLE_CID,
      lastTransferAt: null,
    });
    expect(metadata.previousOwners).to.deep.equal([]);
    expect(metadata.createdAt).to.equal(
      new Date(onChain.createdAt.toNumber() * 1000).toISOString()
    );
    expect(validateMetadata(metadata)).to.deep.equal([]);
  });

  it("reflects transfers in previousOwners and lastTransferAt", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part } = await mintPart(alice);
    await transferPart(alice, part, bob.publicKey);
    const onChain = await program.account.part.fetch(part);

    const metadata = buildMetadata(onChain);
    expect(metadata.previousOwners).to.deep.equal([alice.publicKey.toBase58()]);
    expect(metadata.lastTransferAt).to.equal(
      new Date(onChain.lastTransferAt.toNumber() * 1000).toISOString()
    );
  });

  it("maps the three categories to their labels", () => {
    expect(partTypeLabel(PartType.occasion)).to.equal("Occasion");
    expect(partTypeLabel(PartType.reconditionnee)).to.equal("Reconditionnée");
    expect(partTypeLabel(PartType.certifiee)).to.equal("Certifiée");
    expect(() => partTypeLabel({} as any)).to.throw("Unknown part type");
  });

  it("accepts every example in metadata/examples", () => {
    const files = fs.readdirSync(EXAMPLES).filter((f) => f.endsWith(".json"));
    expect(files).to.not.be.empty;
    for (const file of files) {
      const json = JSON.parse(fs.readFileSync(path.join(EXAMPLES, file), "utf8"));
      expect(validateMetadata(json), file).to.deep.equal([]);
    }
  });

  it("reports missing, unexpected and malformed fields", () => {
    expect(validateMetadata(null)).to.deep.equal(["metadata must be a JSON object"]);
    const errors = validateMetadata({
      name: "",
      type: "Neuve",
      value: 0,
      hash: "ipfs://x",
      previousOwners: "alice",
      createdAt: "17/12/2026",
      color: "red",
    });
    expect(errors).to.include('missing field "lastTransferAt"');
    expect(errors).to.include('unexpected field "color"');
    expect(errors).to.include("name must be a non-empty string");
    expect(errors.some((e) => e.startsWith("type must be one of"))).to.equal(true);
    expect(errors).to.include("value must be a positive integer (euro cents)");
    expect(errors.some((e) => e.startsWith("hash must be"))).to.equal(true);
    expect(errors).to.include("previousOwners must be an array of addresses");
    expect(errors).to.include("createdAt must be an ISO 8601 UTC date");
  });
});

describe("metadata: Pinata upload", () => {
  /** Fake fetch recording the request and answering like the Pinata v3 API. */
  function fakeFetch(status = 200) {
    const calls: { url: string; init: any }[] = [];
    const impl = async (url: string, init: any) => {
      calls.push({ url, init });
      return {
        ok: status >= 200 && status < 300,
        status,
        json: async () => ({ data: { cid: "bafkreifakecid", name: "part.json", size: 42 } }),
        text: async () => "invalid credentials",
      };
    };
    return { calls, impl };
  }

  it("uploads JSON as a public file with the JWT as bearer token", async () => {
    const { calls, impl } = fakeFetch();
    const result = await uploadJson({ name: "x" }, "part.json", "test-jwt", impl);

    expect(result.cid).to.equal("bafkreifakecid");
    expect(calls).to.have.length(1);
    expect(calls[0].url).to.equal(PINATA_UPLOAD_URL);
    expect(calls[0].init.method).to.equal("POST");
    expect(calls[0].init.headers.Authorization).to.equal("Bearer test-jwt");
    const form = calls[0].init.body as FormData;
    expect(form.get("network")).to.equal("public");
    expect(form.get("name")).to.equal("part.json");
    const file = form.get("file") as Blob;
    expect(JSON.parse(await file.text())).to.deep.equal({ name: "x" });
  });

  it("refuses to upload without a key", async () => {
    const { calls, impl } = fakeFetch();
    try {
      await uploadToPinata(new Blob(["doc"]), "doc.txt", "", impl);
      expect.fail("should have thrown");
    } catch (err: any) {
      expect(err.message).to.contain("PINATA_JWT is missing");
    }
    expect(calls).to.be.empty;
  });

  it("surfaces Pinata HTTP errors", async () => {
    const { impl } = fakeFetch(401);
    try {
      await uploadToPinata(new Blob(["doc"]), "doc.txt", "bad-jwt", impl);
      expect.fail("should have thrown");
    } catch (err: any) {
      expect(err.message).to.equal("Pinata upload failed (401): invalid credentials");
    }
  });

  it("builds gateway URLs", () => {
    expect(gatewayUrl("bafy123")).to.equal("https://gateway.pinata.cloud/ipfs/bafy123");
    expect(gatewayUrl("bafy123", "https://my.gateway/")).to.equal("https://my.gateway/ipfs/bafy123");
  });
});
