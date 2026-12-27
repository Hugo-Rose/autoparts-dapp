import { expect } from "chai";
import {
  acceptOffer,
  chainTime,
  createOffer,
  DEFAULTS,
  ensureConfig,
  expectAnchorError,
  mintPart,
  newRegisteredUser,
  program,
  transferPart,
  updateConfig,
} from "./helpers";

/** Short cooldown/lock for tests: 2 seconds each. */
const SHORT_COOLDOWN = 2;
const SHORT_LOCK = 2;

/** Wait `ms` milliseconds. */
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("timing: cooldown and lock (B2)", () => {
  before(async () => {
    await ensureConfig();
    await updateConfig(DEFAULTS.maxParts, SHORT_COOLDOWN, SHORT_LOCK);
  });

  after(async () => {
    await updateConfig(DEFAULTS.maxParts, DEFAULTS.cooldownSecs, DEFAULTS.lockSecs);
  });

  it("rejects a transfer during cooldown (CooldownActive)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part } = await mintPart(alice);

    // Part was just minted: last_action_at = now, cooldown blocks immediate transfer.
    await expectAnchorError(
      transferPart(alice, part, bob.publicKey),
      "CooldownActive"
    );
  });

  it("allows transfer after cooldown expires", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part } = await mintPart(alice);

    // Wait for cooldown to expire.
    await sleep((SHORT_COOLDOWN + 1) * 1000);

    await transferPart(alice, part, bob.publicKey);
    const data = await program.account.part.fetch(part);
    expect(data.owner.toBase58()).to.equal(bob.publicKey.toBase58());
  });

  it("applies lock after transfer, blocking immediate re-transfer (PartLocked)", async () => {
    // Disable cooldown so the lock check is the one that fires.
    await updateConfig(DEFAULTS.maxParts, 0, SHORT_LOCK);

    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const carol = await newRegisteredUser();
    const { part } = await mintPart(alice);

    await transferPart(alice, part, bob.publicKey);

    // Part is now locked at Bob; cooldown=0 so only lock fires.
    await expectAnchorError(
      transferPart(bob, part, carol.publicKey),
      "PartLocked"
    );

    // Restore short cooldown for remaining tests.
    await updateConfig(DEFAULTS.maxParts, SHORT_COOLDOWN, SHORT_LOCK);
  });

  it("allows re-transfer after lock expires", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const carol = await newRegisteredUser();
    const { part } = await mintPart(alice);

    await sleep((SHORT_COOLDOWN + 1) * 1000);
    await transferPart(alice, part, bob.publicKey);

    // Wait for lock to expire.
    await sleep((SHORT_LOCK + 1) * 1000);
    await transferPart(bob, part, carol.publicKey);

    const data = await program.account.part.fetch(part);
    expect(data.owner.toBase58()).to.equal(carol.publicKey.toBase58());
  });

  it("sets locked_until correctly after transfer", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part } = await mintPart(alice);

    await sleep((SHORT_COOLDOWN + 1) * 1000);

    const before = await chainTime();
    await transferPart(alice, part, bob.publicKey);
    const after = await chainTime();

    const data = await program.account.part.fetch(part);
    // locked_until should be approximately now + SHORT_LOCK.
    expect(data.lockedUntil.toNumber()).to.be.within(
      before + SHORT_LOCK,
      after + SHORT_LOCK
    );
  });

  it("with cooldown=0 and lock=0, transfer is immediate", async () => {
    await updateConfig(DEFAULTS.maxParts, 0, 0);

    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const carol = await newRegisteredUser();
    const { part } = await mintPart(alice);

    await transferPart(alice, part, bob.publicKey);
    await transferPart(bob, part, carol.publicKey);

    const data = await program.account.part.fetch(part);
    expect(data.owner.toBase58()).to.equal(carol.publicKey.toBase58());

    // Restore short values for remaining tests.
    await updateConfig(DEFAULTS.maxParts, SHORT_COOLDOWN, SHORT_LOCK);
  });
});

describe("timing: cooldown and lock on offers (C5)", () => {
  const { maxParts, cooldownSecs, lockSecs } = DEFAULTS;

  before(ensureConfig);

  beforeEach(async () => {
    await updateConfig(maxParts, 0, 0);
  });

  after(async () => {
    await updateConfig(maxParts, cooldownSecs, lockSecs);
  });

  it("create_offer rejects a part under cooldown (CooldownActive)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice);
    const { part: bobPart } = await mintPart(bob);

    await updateConfig(maxParts, cooldownSecs, 0);
    await expectAnchorError(createOffer(alice, alicePart, bobPart), "CooldownActive");
  });

  it("create_offer rejects a locked part on either side (PartLocked)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: received } = await mintPart(alice);
    const { part: alicePart } = await mintPart(alice);
    const { part: bobPart } = await mintPart(bob);

    await updateConfig(maxParts, 0, lockSecs);
    await transferPart(alice, received, bob.publicKey);

    await expectAnchorError(createOffer(bob, received, alicePart), "PartLocked");
    await expectAnchorError(createOffer(alice, alicePart, received), "PartLocked");
    // Bob's other part is not locked.
    await createOffer(alice, alicePart, bobPart);
  });

  it("accept_offer rejects parts under cooldown (CooldownActive)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice);
    const { part: bobPart } = await mintPart(bob);
    const offer = await createOffer(alice, alicePart, bobPart);

    await updateConfig(maxParts, cooldownSecs, 0);
    await expectAnchorError(
      acceptOffer(bob, offer, alicePart, bobPart, alice.publicKey),
      "CooldownActive"
    );
  });

  it("accept_offer locks both parts at their new owners", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice);
    const { part: bobPart } = await mintPart(bob);
    const offer = await createOffer(alice, alicePart, bobPart);

    await updateConfig(maxParts, 0, lockSecs);
    await acceptOffer(bob, offer, alicePart, bobPart, alice.publicKey);

    for (const part of [alicePart, bobPart]) {
      const data = await program.account.part.fetch(part);
      expect(data.lockedUntil.toNumber()).to.equal(data.lastTransferAt.toNumber() + lockSecs);
    }
    await expectAnchorError(transferPart(bob, alicePart, alice.publicKey), "PartLocked");
    await expectAnchorError(transferPart(alice, bobPart, bob.publicKey), "PartLocked");
  });
});
