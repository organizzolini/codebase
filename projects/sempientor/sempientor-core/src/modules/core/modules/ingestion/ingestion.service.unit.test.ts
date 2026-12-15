import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ResumableLinesService } from "../../../resumable-lines/resumable-lines.service";

import { IngestionService } from "./ingestion.service";

describe(IngestionService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(IngestionService, {
      mocks: [ResumableLinesService],
    });

    expect(instance).toBeInstanceOf(IngestionService);
  });
});
