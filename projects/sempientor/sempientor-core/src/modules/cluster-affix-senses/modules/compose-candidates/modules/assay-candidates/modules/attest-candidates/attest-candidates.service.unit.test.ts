import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ResumableLinesService } from "../../../../../../../resumable-lines/resumable-lines.service";
import { AssayCandidatesService } from "../../assay-candidates.service";

import { AttestCandidatesService } from "./attest-candidates.service";

describe(AttestCandidatesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttestCandidatesService, {
      mocks: [AssayCandidatesService, DataSource, ResumableLinesService],
    });

    expect(instance).toBeInstanceOf(AttestCandidatesService);
  });
});
