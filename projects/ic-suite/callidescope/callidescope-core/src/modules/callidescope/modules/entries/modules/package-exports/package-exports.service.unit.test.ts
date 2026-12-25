import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYSIS_MODULES } from "../../../../../../../testing/modules";

import { PackageExportsService } from "./package-exports.service";

describe(PackageExportsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PackageExportsService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(PackageExportsService);
  });
});
