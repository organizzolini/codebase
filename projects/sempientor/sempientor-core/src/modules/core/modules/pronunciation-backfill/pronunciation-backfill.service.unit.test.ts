import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ResumableLinesService } from "../resumable-lines/resumable-lines.service";

import { PronunciationBackfillService } from "./pronunciation-backfill.service";

describe(PronunciationBackfillService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PronunciationBackfillService,
      {
        mocks: [ResumableLinesService],
      },
    );

    expect(instance).toBeInstanceOf(PronunciationBackfillService);
  });
});
