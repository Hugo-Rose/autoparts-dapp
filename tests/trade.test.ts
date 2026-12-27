import { expect } from "chai";
import {
  acceptOffer,
  cancelOffer,
  chainTime,
  createOffer,
  DEFAULTS,
  ensureConfig,
  expectAnchorError,
  mintPart,
  newRegisteredUser,
  offerPda,
  PartType,
  program,
  transferPart,
  updateConfig,
  userPda,
} from "./helpers";

describe("trade: create_offer and cancel_offer (B3)", () => {
  before(async () => {
    await ensureConfig();
    // Disable timing for offer tests (tested separately in timing.test.ts).
    await updateConfig(DEFAULTS.maxParts, 0, 0);
  });

  after(async () => {
    await updateConfig(DEFAULTS.maxParts, DEFAULTS.cooldownSecs, DEFAULTS.lockSecs);
  });

  it("creates an offer and stores the correct data", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice);
    const { part: bobPart } = await mintPart(bob);

    const offerAddr = await createOffer(alice, alicePart, bobPart);
    const offer = await program.account.tradeOffer.fetch(offerAddr);

    expect(offer.maker.toBase58()).to.equal(alice.publicKey.toBase58());
    expect(offer.makerPart.toBase58()).to.equal(alicePart.toBase58());
    expect(offer.takerPart.toBase58()).to.equal(bobPart.toBase58());
    expect(offer.taker.toBase58()).to.equal(bob.publicKey.toBase58());
  });

  it("rejects an offer for a part the maker does not own (NotPartOwner)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: bobPart1 } = await mintPart(bob);
    const { part: bobPart2 } = await mintPart(bob);

    // Alice tries to offer Bob's part.
    await expectAnchorError(
      createOffer(alice, bobPart1, bobPart2),
      "NotPartOwner"
    );
  });

  it("rejects an offer trading a part with itself (SamePartTrade)", async () => {
    const alice = await newRegisteredUser();
    const { part } = await mintPart(alice);

    await expectAnchorError(createOffer(alice, part, part), "SamePartTrade");
  });

  it("rejects an offer between two parts of the same user (TradeWithSelf)", async () => {
    const alice = await newRegisteredUser();
    const { part: first } = await mintPart(alice);
    const { part: second } = await mintPart(alice);

    await expectAnchorError(createOffer(alice, first, second), "TradeWithSelf");
  });

  it("cancels an offer and returns rent to maker", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice);
    const { part: bobPart } = await mintPart(bob);

    const offerAddr = await createOffer(alice, alicePart, bobPart);
    await cancelOffer(alice, offerAddr);

    // The offer account should no longer exist.
    const info = await program.provider.connection.getAccountInfo(offerAddr);
    expect(info).to.be.null;
  });

  it("rejects cancel from someone other than the maker (NotOfferMaker)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice);
    const { part: bobPart } = await mintPart(bob);

    const offerAddr = await createOffer(alice, alicePart, bobPart);
    await expectAnchorError(cancelOffer(bob, offerAddr), "NotOfferMaker");
  });
});

describe("trade: accept_offer and category rules (B4)", () => {
  before(async () => {
    await ensureConfig();
    await updateConfig(DEFAULTS.maxParts, 0, 0);
  });

  after(async () => {
    await updateConfig(DEFAULTS.maxParts, DEFAULTS.cooldownSecs, DEFAULTS.lockSecs);
  });

  it("swaps two parts atomically (same category, C1)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice, {
      name: "Part A",
      partType: PartType.occasion,
      value: 100,
    });
    const { part: bobPart } = await mintPart(bob, {
      name: "Part B",
      partType: PartType.occasion,
      value: 200,
    });

    const offerAddr = await createOffer(alice, alicePart, bobPart);
    await acceptOffer(bob, offerAddr, alicePart, bobPart, alice.publicKey);

    const partA = await program.account.part.fetch(alicePart);
    const partB = await program.account.part.fetch(bobPart);
    expect(partA.owner.toBase58()).to.equal(bob.publicKey.toBase58());
    expect(partB.owner.toBase58()).to.equal(alice.publicKey.toBase58());
  });

  it("records previous owners after exchange", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice, { partType: PartType.reconditionnee, value: 500 });
    const { part: bobPart } = await mintPart(bob, { partType: PartType.reconditionnee, value: 500 });

    const offerAddr = await createOffer(alice, alicePart, bobPart);
    await acceptOffer(bob, offerAddr, alicePart, bobPart, alice.publicKey);

    const partA = await program.account.part.fetch(alicePart);
    expect(partA.previousOwners.map((k) => k.toBase58())).to.include(alice.publicKey.toBase58());
    const partB = await program.account.part.fetch(bobPart);
    expect(partB.previousOwners.map((k) => k.toBase58())).to.include(bob.publicKey.toBase58());
  });

  it("allows adjacent categories when lower value >= higher (C2 OK)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    // Reconditionnee (level 2) value 500 vs Certifiee (level 3) value 400.
    // Lower-level part (Reconditionnee) has value 500 >= 400: allowed.
    const { part: alicePart } = await mintPart(alice, {
      partType: PartType.reconditionnee,
      value: 500,
    });
    const { part: bobPart } = await mintPart(bob, {
      partType: PartType.certifiee,
      value: 400,
    });

    const offerAddr = await createOffer(alice, alicePart, bobPart);
    await acceptOffer(bob, offerAddr, alicePart, bobPart, alice.publicKey);

    const partA = await program.account.part.fetch(alicePart);
    expect(partA.owner.toBase58()).to.equal(bob.publicKey.toBase58());
  });

  it("rejects adjacent categories when lower value < higher (C2 fail, InsufficientValue)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    // Reconditionnee (level 2) value 300 vs Certifiee (level 3) value 450.
    // Lower-level part has value 300 < 450: rejected.
    const { part: alicePart } = await mintPart(alice, {
      partType: PartType.reconditionnee,
      value: 300,
    });
    const { part: bobPart } = await mintPart(bob, {
      partType: PartType.certifiee,
      value: 450,
    });

    // Refused at creation, in both directions.
    await expectAnchorError(createOffer(alice, alicePart, bobPart), "InsufficientValue");
    await expectAnchorError(createOffer(bob, bobPart, alicePart), "InsufficientValue");
  });

  it("rejects Occasion <-> Certifiee (C3, CategoryGapTooLarge)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice, {
      partType: PartType.occasion,
      value: 10_000,
    });
    const { part: bobPart } = await mintPart(bob, {
      partType: PartType.certifiee,
      value: 100,
    });

    // Refused at creation, in both directions.
    await expectAnchorError(createOffer(alice, alicePart, bobPart), "CategoryGapTooLarge");
    await expectAnchorError(createOffer(bob, bobPart, alicePart), "CategoryGapTooLarge");
  });

  it("does not change part categories after exchange (C4)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice, {
      partType: PartType.occasion,
      value: 500,
    });
    const { part: bobPart } = await mintPart(bob, {
      partType: PartType.occasion,
      value: 500,
    });

    const offerAddr = await createOffer(alice, alicePart, bobPart);
    await acceptOffer(bob, offerAddr, alicePart, bobPart, alice.publicKey);

    const partA = await program.account.part.fetch(alicePart);
    const partB = await program.account.part.fetch(bobPart);
    expect(partA.partType).to.deep.equal(PartType.occasion);
    expect(partB.partType).to.deep.equal(PartType.occasion);
  });

  it("part counts stay the same after a 1-for-1 exchange", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice, { value: 100 });
    const { part: bobPart } = await mintPart(bob, { value: 100 });

    const aliceBefore = await program.account.userProfile.fetch(userPda(alice.publicKey));
    const bobBefore = await program.account.userProfile.fetch(userPda(bob.publicKey));

    const offerAddr = await createOffer(alice, alicePart, bobPart);
    await acceptOffer(bob, offerAddr, alicePart, bobPart, alice.publicKey);

    const aliceAfter = await program.account.userProfile.fetch(userPda(alice.publicKey));
    const bobAfter = await program.account.userProfile.fetch(userPda(bob.publicKey));
    expect(aliceAfter.partCount).to.equal(aliceBefore.partCount);
    expect(bobAfter.partCount).to.equal(bobBefore.partCount);
  });

  it("closes the offer account after acceptance", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice, { value: 100 });
    const { part: bobPart } = await mintPart(bob, { value: 100 });

    const offerAddr = await createOffer(alice, alicePart, bobPart);
    await acceptOffer(bob, offerAddr, alicePart, bobPart, alice.publicKey);

    const info = await program.provider.connection.getAccountInfo(offerAddr);
    expect(info).to.be.null;
  });

  it("Occasion <-> Reconditionnee allowed when value condition met (C2)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    // Occasion (level 1) value 800 vs Reconditionnee (level 2) value 600.
    // Lower-level (Occasion) value 800 >= 600: OK.
    const { part: alicePart } = await mintPart(alice, {
      partType: PartType.occasion,
      value: 800,
    });
    const { part: bobPart } = await mintPart(bob, {
      partType: PartType.reconditionnee,
      value: 600,
    });

    const offerAddr = await createOffer(alice, alicePart, bobPart);
    await acceptOffer(bob, offerAddr, alicePart, bobPart, alice.publicKey);

    const partA = await program.account.part.fetch(alicePart);
    expect(partA.owner.toBase58()).to.equal(bob.publicKey.toBase58());
  });

  it("rejects acceptance once the taker part changed hands (NotTakerPartOwner)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const carol = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice);
    const { part: bobPart } = await mintPart(bob);
    const offerAddr = await createOffer(alice, alicePart, bobPart);
    await transferPart(bob, bobPart, carol.publicKey);

    // Bob no longer owns the part; Carol owns it but the offer targets Bob.
    for (const taker of [bob, carol]) {
      await expectAnchorError(
        acceptOffer(taker, offerAddr, alicePart, bobPart, alice.publicKey),
        "NotTakerPartOwner"
      );
    }
  });

  it("rejects acceptance once the maker part changed hands (NotPartOwner)", async () => {
    const alice = await newRegisteredUser();
    const bob = await newRegisteredUser();
    const carol = await newRegisteredUser();
    const { part: alicePart } = await mintPart(alice);
    const { part: bobPart } = await mintPart(bob);
    const offerAddr = await createOffer(alice, alicePart, bobPart);
    await transferPart(alice, alicePart, carol.publicKey);

    await expectAnchorError(
      acceptOffer(bob, offerAddr, alicePart, bobPart, alice.publicKey),
      "NotPartOwner"
    );
  });

  // Each side in turn sends its part away and gets it back after the offer.
  for (const side of ["maker", "taker"] as const) {
    it(`rejects an old offer after the ${side} part left and came back (StaleOffer)`, async () => {
      const alice = await newRegisteredUser();
      const bob = await newRegisteredUser();
      const carol = await newRegisteredUser();
      const { part: alicePart } = await mintPart(alice);
      const { part: bobPart } = await mintPart(bob);
      const offerAddr = await createOffer(alice, alicePart, bobPart);
      const { createdAt } = await program.account.tradeOffer.fetch(offerAddr);

      // Timestamps are in seconds: let the chain clock move past the creation.
      while ((await chainTime()) <= createdAt.toNumber()) {
        await new Promise((r) => setTimeout(r, 200));
      }
      const [owner, part] = side === "maker" ? [alice, alicePart] : [bob, bobPart];
      await transferPart(owner, part, carol.publicKey);
      await transferPart(carol, part, owner.publicKey);

      await expectAnchorError(
        acceptOffer(bob, offerAddr, alicePart, bobPart, alice.publicKey),
        "StaleOffer"
      );

      // The maker can still withdraw it and make a new offer, which works.
      await cancelOffer(alice, offerAddr);
      await createOffer(alice, alicePart, bobPart);
      await acceptOffer(bob, offerAddr, alicePart, bobPart, alice.publicKey);
      const data = await program.account.part.fetch(alicePart);
      expect(data.owner.toBase58()).to.equal(bob.publicKey.toBase58());
    });
  }
});
