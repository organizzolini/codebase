import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AssayCandidatesService } from "./assay-candidates.service";

describe(AssayCandidatesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AssayCandidatesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(AssayCandidatesService);
  });
});
