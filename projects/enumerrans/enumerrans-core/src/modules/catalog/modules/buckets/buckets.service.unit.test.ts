import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BucketsService } from "./buckets.service";

describe(BucketsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BucketsService);

    expect(instance).toBeInstanceOf(BucketsService);
  });
});
