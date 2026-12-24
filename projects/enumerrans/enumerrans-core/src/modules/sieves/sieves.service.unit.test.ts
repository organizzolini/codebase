import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SievesService } from "./sieves.service";

describe(SievesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SievesService);

    expect(instance).toBeInstanceOf(SievesService);
  });
});
