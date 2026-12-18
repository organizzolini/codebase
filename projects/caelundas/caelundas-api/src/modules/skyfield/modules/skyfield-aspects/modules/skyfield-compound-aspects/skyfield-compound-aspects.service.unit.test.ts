import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldCompoundAspectsService } from "./skyfield-compound-aspects.service";

describe(SkyfieldCompoundAspectsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SkyfieldCompoundAspectsService,
    );

    expect(instance).toBeInstanceOf(SkyfieldCompoundAspectsService);
  });
});
