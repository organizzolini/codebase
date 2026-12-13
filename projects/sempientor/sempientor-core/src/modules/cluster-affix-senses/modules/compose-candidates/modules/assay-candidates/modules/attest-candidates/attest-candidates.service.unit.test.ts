import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphRunsService } from "../../../../../../../graph-runs/graph-runs.service";

import { AttestCandidatesService } from "./attest-candidates.service";

describe(AttestCandidatesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttestCandidatesService, {
      mocks: [DataSource, GraphRunsService],
    });

    expect(instance).toBeInstanceOf(AttestCandidatesService);
  });
});
