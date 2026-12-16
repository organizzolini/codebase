import { describe, expect, it } from "vitest";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PronunciationBackfillService } from "./pronunciation-backfill.service";

describe(PronunciationBackfillService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PronunciationBackfillService,
      {
        mocks: [DataSource, GraphRunsService],
      },
    );

    expect(instance).toBeInstanceOf(PronunciationBackfillService);
  });
});
