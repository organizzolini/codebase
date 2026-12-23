import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { HclSyntaxService } from "./modules/hcl-syntax/hcl-syntax.service";
import { SyntaxService } from "./syntax.service";

describe(SyntaxService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SyntaxService, {
      providers: [HclSyntaxService],
    });

    expect(instance).toBeInstanceOf(SyntaxService);
  });

  it("parses HCL into its tree", async () => {
    const { instance } = await buildTestingModule(SyntaxService, {
      providers: [HclSyntaxService],
    });

    expect(instance.parseHcl("locals {}").body).toMatchObject([
      { kind: "locals", type: "Block" },
    ]);
  });
});
