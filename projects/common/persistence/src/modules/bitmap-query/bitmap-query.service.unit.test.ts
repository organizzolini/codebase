import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BitmapQueryService } from "./bitmap-query.service";

describe(BitmapQueryService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BitmapQueryService);

    expect(instance).toBeInstanceOf(BitmapQueryService);
  });
});
