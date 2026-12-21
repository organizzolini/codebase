import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DivisorsService } from "./divisors.service";

describe(DivisorsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DivisorsService);

    expect(instance).toBeInstanceOf(DivisorsService);
  });
});
