import { expect } from "chai";
import {
  chainTime,
  DEFAULTS,
  ensureConfig,
  expectAnchorError,
  expectFailure,
  mintPart,
  newRegisteredUser,
  newUser,
  program,
  transferPart,
  updateConfig,
  userPda,
} from "./helpers";

/** Same value as MAX_PREVIOUS_OWNERS in constants.rs. */
const MAX_PREVIOUS_OWNERS = 10;

describe("transfer_part", () => {
  before(async () => {
    await ensureConfig();
    // Disable cooldown/lock so transfer tests run without time constraints.
    await updateConfig(DEFAULTS.maxParts, 0, 0);
  });

  after(async () => {
    // Restore default parameters for subsequent test files.
    await updateConfig(DEFAULTS.maxParts, DEFAULTS.cooldownSecs, DEFAULTS.lockSecs);
  });

  it("moves the part, records the previous owner and lastTransferAt", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part } = await mintPart(alice);
    const minted = await program.account.part.fetch(part);

    const before = await chainTime();
    await transferPart(alice, part, bob.publicKey);
    const after = await chainTime();

    const data = await program.account.part.fetch(part);
    expect(data.owner.toBase58()).to.equal(bob.publicKey.toBase58());
    expect(data.previousOwners.map((k) => k.toBase58())).to.deep.equal([
      alice.publicKey.toBase58(),
    ]);
    expect(data.lastTransferAt.toNumber()).to.be.within(before, after);
    expect(data.lastActionAt.toNumber()).to.equal(data.lastTransferAt.toNumber());
    // Immutable fields are untouched.
    expect(data.createdAt.toNumber()).to.equal(minted.createdAt.toNumber());
    expect(data.name).to.equal(minted.name);
    expect(data.partType).to.deep.equal(minted.partType);
    expect(data.value.toNumber()).to.equal(minted.value.toNumber());
    expect(data.ipfsCid).to.equal(minted.ipfsCid);
  });

  it("updates the part counters of both profiles", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part } = await mintPart(alice);

    await transferPart(alice, part, bob.publicKey);

    const aliceProfile = await program.account.userProfile.fetch(userPda(alice.publicKey));
    const bobProfile = await program.account.userProfile.fetch(userPda(bob.publicKey));
    expect(aliceProfile.partCount).to.equal(0);
    expect(bobProfile.partCount).to.equal(1);
  });

  it("keeps the ownership history in order across several transfers", async () => {
    const [alice, bob, carol] = await Promise.all([
      newRegisteredUser(),
      newRegisteredUser(),
      newRegisteredUser(),
    ]);
    const { part } = await mintPart(alice);

    await transferPart(alice, part, bob.publicKey);
    await transferPart(bob, part, carol.publicKey);
    await transferPart(carol, part, alice.publicKey);

    const data = await program.account.part.fetch(part);
    expect(data.owner.toBase58()).to.equal(alice.publicKey.toBase58());
    expect(data.previousOwners.map((k) => k.toBase58())).to.deep.equal(
      [alice, bob, carol].map((u) => u.publicKey.toBase58())
    );
  });

  it(`keeps only the last ${MAX_PREVIOUS_OWNERS} previous owners`, async () => {
    const users = await Promise.all(
      Array.from({ length: MAX_PREVIOUS_OWNERS + 2 }, () => newRegisteredUser())
    );
    const { part } = await mintPart(users[0]);

    // users[0] -> users[1] -> ... -> users[11]: 11 transfers, 11 previous owners.
    for (let i = 0; i < users.length - 1; i++) {
      await transferPart(users[i], part, users[i + 1].publicKey);
    }

    const data = await program.account.part.fetch(part);
    expect(data.owner.toBase58()).to.equal(users[users.length - 1].publicKey.toBase58());
    expect(data.previousOwners).to.have.length(MAX_PREVIOUS_OWNERS);
    // users[0] (the oldest) was dropped, users[1..10] remain, oldest first.
    expect(data.previousOwners.map((k) => k.toBase58())).to.deep.equal(
      users.slice(1, MAX_PREVIOUS_OWNERS + 1).map((u) => u.publicKey.toBase58())
    );
  });

  it("rejects a signer that does not own the part (NotPartOwner)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const mallory = await newRegisteredUser();
    const { part } = await mintPart(alice);

    // Mallory signs and passes her own profile as sender, but she is not the owner.
    await expectAnchorError(transferPart(mallory, part, bob.publicKey), "NotPartOwner");
    const data = await program.account.part.fetch(part);
    expect(data.owner.toBase58()).to.equal(alice.publicKey.toBase58());
  });

  it("rejects a transfer to the current owner (TransferToSelf)", async () => {
    const alice = await newRegisteredUser();
    const { part } = await mintPart(alice);

    await expectAnchorError(transferPart(alice, part, alice.publicKey), "TransferToSelf");
  });

  it("rejects a recipient that already owns 4 parts (MaxPartsReached)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    for (let i = 0; i < DEFAULTS.maxParts; i++) {
      await mintPart(bob, { name: `Piece Bob ${i + 1}` });
    }
    const { part } = await mintPart(alice);

    await expectAnchorError(transferPart(alice, part, bob.publicKey), "MaxPartsReached");

    const data = await program.account.part.fetch(part);
    expect(data.owner.toBase58()).to.equal(alice.publicKey.toBase58());
    expect(data.previousOwners).to.be.empty;
  });

  it("rejects a recipient that is not registered", async () => {
    const alice = await newRegisteredUser();
    const stranger = await newUser();
    const { part } = await mintPart(alice);

    await expectFailure(transferPart(alice, part, stranger.publicKey), "AccountNotInitialized");
  });

  it("rejects a forged sender profile", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const carol = await newRegisteredUser();
    const { part } = await mintPart(alice);

    // Alice tries to decrement Carol's counter instead of her own.
    await expectAnchorError(
      transferPart(alice, part, bob.publicKey, { fromProfile: userPda(carol.publicKey) }),
      "ConstraintSeeds"
    );
  });
});
