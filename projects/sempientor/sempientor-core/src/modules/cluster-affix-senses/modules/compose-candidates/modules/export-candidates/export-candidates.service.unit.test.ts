import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ExportCandidatesService } from "./export-candidates.service";

describe(ExportCandidatesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ExportCandidatesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ExportCandidatesService);
  });
});
