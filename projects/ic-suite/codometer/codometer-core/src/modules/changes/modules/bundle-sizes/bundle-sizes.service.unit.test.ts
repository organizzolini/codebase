import { ReportsService } from "@codometer/output";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BundleSizesService } from "./bundle-sizes.service";

describe(BundleSizesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BundleSizesService, {
      mocks: [ReportsService],
    });

    expect(instance).toBeInstanceOf(BundleSizesService);
  });
});
