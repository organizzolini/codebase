import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComposeCandidatesService } from "./compose-candidates.service";

describe(ComposeCandidatesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComposeCandidatesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ComposeCandidatesService);
  });
});
