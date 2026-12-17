import { BN } from "@anchor-lang/core";
import { expect } from "chai";
import {
  admin,
  chainTime,
  configPda,
  DEFAULTS,
  ensureConfig,
  expectAnchorError,
  expectFailure,
  mintPart,
  newRegisteredUser,
  newUser,
  PartType,
  partPda,
  program,
  provider,
  registerUser,
  SAMPLE_CID,
  userPda,
} from "./helpers";

describe("parts: configuration", () => {
  const initialize = (maxParts: number, cooldown: number, lock: number) =>
    program.methods
      .initialize(maxParts, new BN(cooldown), new BN(lock))
      .accountsPartial({ admin: admin.publicKey, config: configPda() })
      .rpc();

  const updateConfig = (maxParts: number, cooldown: number, lock: number, signer = admin.payer) =>
    program.methods
      .updateConfig(maxParts, new BN(cooldown), new BN(lock))
      .accountsPartial({ admin: signer.publicKey, config: configPda() })
      .signers([signer])
      .rpc();

  it("initialize rejects a wallet that is not the upgrade authority (NotUpgradeAuthority)", async () => {
    const intruder = await newUser();
    await expectAnchorError(
      program.methods
        .initialize(4, new BN(300), new BN(600))
        .accountsPartial({ admin: intruder.publicKey, config: configPda() })
        .signers([intruder])
        .rpc(),
      "NotUpgradeAuthority",
    );
  });

  it("initialize rejects invalid parameters (InvalidConfig)", async function () {
    // Anchor creates the Config PDA before running the handler checks, so this
    // test needs a fresh program: Anchor.toml loads this file before the others.
    if (await provider.connection.getAccountInfo(configPda())) this.skip();
    await expectAnchorError(initialize(0, 300, 600), "InvalidConfig");
    await expectAnchorError(initialize(4, -1, 600), "InvalidConfig");
  });

  it("initialize creates Config with the subject's parameters", async () => {
    await ensureConfig();
    const config = await program.account.config.fetch(configPda());
    expect(config.admin.toBase58()).to.equal(admin.publicKey.toBase58());
    expect(config.maxParts).to.equal(DEFAULTS.maxParts);
    expect(config.cooldownSecs.toNumber()).to.equal(DEFAULTS.cooldownSecs);
    expect(config.lockSecs.toNumber()).to.equal(DEFAULTS.lockSecs);
  });

  it("initialize cannot run a second time", async () => {
    await expectFailure(initialize(4, 300, 600), "already in use");
  });

  it("exposes the default parameters as IDL constants", () => {
    const constants = Object.fromEntries(program.idl.constants!.map((c) => [c.name, c.value]));
    // The TypeScript client exposes IDL names in camelCase.
    expect(constants.defaultMaxParts).to.equal("4");
    expect(constants.defaultCooldownSecs).to.equal("300");
    expect(constants.defaultLockSecs).to.equal("600");
  });

  it("update_config lets the admin change the parameters", async () => {
    await updateConfig(5, 0, 0);
    let config = await program.account.config.fetch(configPda());
    expect(config.maxParts).to.equal(5);
    expect(config.cooldownSecs.toNumber()).to.equal(0);
    expect(config.lockSecs.toNumber()).to.equal(0);

    await updateConfig(DEFAULTS.maxParts, DEFAULTS.cooldownSecs, DEFAULTS.lockSecs);
    config = await program.account.config.fetch(configPda());
    expect(config.maxParts).to.equal(DEFAULTS.maxParts);
  });

  it("update_config rejects a signer that is not the admin (Unauthorized)", async () => {
    const intruder = await newUser();
    await expectAnchorError(updateConfig(10, 0, 0, intruder), "Unauthorized");
  });

  it("update_config rejects negative durations (InvalidConfig)", async () => {
    await expectAnchorError(updateConfig(4, -1, 600), "InvalidConfig");
    await expectAnchorError(updateConfig(4, 300, -1), "InvalidConfig");
  });
});

describe("parts: register_user", () => {
  before(ensureConfig);

  it("creates a UserProfile with a zero part count and an on-chain timestamp", async () => {
    const user = await newUser();
    const before = await chainTime();
    await registerUser(user);
    const after = await chainTime();

    const profile = await program.account.userProfile.fetch(userPda(user.publicKey));
    expect(profile.owner.toBase58()).to.equal(user.publicKey.toBase58());
    expect(profile.partCount).to.equal(0);
    expect(profile.registeredAt.toNumber()).to.be.within(before, after);
  });

  it("cannot register the same wallet twice", async () => {
    const user = await newRegisteredUser();
    await expectFailure(registerUser(user), "already in use");
  });
});

describe("parts: mint_part", () => {
  before(ensureConfig);

  it("mints a part with its metadata, timestamps and counters", async () => {
    const owner = await newRegisteredUser();
    const configBefore = await program.account.config.fetch(configPda());

    const before = await chainTime();
    const { part, id } = await mintPart(owner, {
      name: "Démarreur Bosch",
      partType: PartType.certifiee,
      value: 15_000,
    });
    const after = await chainTime();

    const data = await program.account.part.fetch(part);
    expect(data.owner.toBase58()).to.equal(owner.publicKey.toBase58());
    expect(data.id.toString()).to.equal(id.toString());
    expect(data.name).to.equal("Démarreur Bosch");
    expect(data.partType).to.deep.equal(PartType.certifiee);
    expect(data.value.toNumber()).to.equal(15_000);
    expect(data.ipfsCid).to.equal(SAMPLE_CID);
    expect(data.previousOwners).to.be.empty;
    expect(data.createdAt.toNumber()).to.be.within(before, after);
    expect(data.lastTransferAt.toNumber()).to.equal(0);
    expect(data.lockedUntil.toNumber()).to.equal(0);
    expect(data.lastActionAt.toNumber()).to.equal(data.createdAt.toNumber());

    const configAfter = await program.account.config.fetch(configPda());
    expect(configAfter.partCount.toNumber()).to.equal(configBefore.partCount.toNumber() + 1);
    const profile = await program.account.userProfile.fetch(userPda(owner.publicKey));
    expect(profile.partCount).to.equal(1);
  });

  it("supports the three categories", async () => {
    const owner = await newRegisteredUser();
    for (const partType of [PartType.occasion, PartType.reconditionnee, PartType.certifiee]) {
      const { part } = await mintPart(owner, { partType });
      const data = await program.account.part.fetch(part);
      expect(data.partType).to.deep.equal(partType);
    }
  });

  it("enforces the 4-part limit (MaxPartsReached)", async () => {
    const owner = await newRegisteredUser();
    for (let i = 0; i < DEFAULTS.maxParts; i++) {
      await mintPart(owner, { name: `Piece ${i + 1}` });
    }
    await expectAnchorError(mintPart(owner, { name: "Piece 5" }), "MaxPartsReached");

    const profile = await program.account.userProfile.fetch(userPda(owner.publicKey));
    expect(profile.partCount).to.equal(DEFAULTS.maxParts);
  });

  it("rejects an empty, blank or too long name (InvalidName)", async () => {
    const owner = await newRegisteredUser();
    await expectAnchorError(mintPart(owner, { name: "" }), "InvalidName");
    await expectAnchorError(mintPart(owner, { name: "   " }), "InvalidName");
    await expectAnchorError(mintPart(owner, { name: "x".repeat(33) }), "InvalidName");
    // 32 bytes is the maximum: 16 two-byte characters.
    await mintPart(owner, { name: "é".repeat(16) });
  });

  it("rejects a value of zero (InvalidValue)", async () => {
    const owner = await newRegisteredUser();
    await expectAnchorError(mintPart(owner, { value: 0 }), "InvalidValue");
  });

  it("rejects an empty, too long or non-alphanumeric CID (InvalidCid)", async () => {
    const owner = await newRegisteredUser();
    await expectAnchorError(mintPart(owner, { cid: "" }), "InvalidCid");
    await expectAnchorError(mintPart(owner, { cid: "a".repeat(65) }), "InvalidCid");
    await expectAnchorError(mintPart(owner, { cid: `ipfs://${SAMPLE_CID}` }), "InvalidCid");
  });

  it("rejects a wallet that is not registered", async () => {
    const stranger = await newUser();
    await expectFailure(mintPart(stranger), "AccountNotInitialized");
  });

  it("rejects the profile of another user", async () => {
    const owner = await newRegisteredUser();
    const other = await newRegisteredUser();
    const config = await program.account.config.fetch(configPda());
    const tx = program.methods
      .mintPart("Piece", PartType.occasion, new BN(100), SAMPLE_CID)
      .accountsPartial({
        owner: owner.publicKey,
        config: configPda(),
        userProfile: userPda(other.publicKey),
        part: partPda(config.partCount),
      })
      .signers([owner])
      .rpc();
    await expectAnchorError(tx, "ConstraintSeeds");
  });
});
