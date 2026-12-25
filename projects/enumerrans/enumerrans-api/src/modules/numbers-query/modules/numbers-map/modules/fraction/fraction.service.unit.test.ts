import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FractionService } from "./fraction.service";

describe(FractionService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FractionService);

    expect(instance).toBeInstanceOf(FractionService);
  });
});
