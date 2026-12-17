import * as anchor from "@anchor-lang/core";
import { Program } from "@anchor-lang/core";
import { expect } from "chai";
import { Autoparts } from "../target/types/autoparts";

// Smoke test for task A1: the workspace builds and the program is deployed
// on the local validator started by `anchor test`.
describe("setup", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.autoparts as Program<Autoparts>;

  it("deploys the program at the declared address", async () => {
    const info = await provider.connection.getAccountInfo(program.programId);

    expect(info, "program account not found").to.not.be.null;
    expect(info!.executable).to.equal(true);
  });

  it("exposes an IDL matching the program id", () => {
    expect(program.idl.address).to.equal(program.programId.toBase58());
  });
});
