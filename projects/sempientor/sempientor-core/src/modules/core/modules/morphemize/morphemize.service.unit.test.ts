import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ResumableLinesService } from "../../../resumable-lines/resumable-lines.service";

import { MorphemizeEntriesService } from "./modules/morphemize-entries/morphemize-entries.service";
import { MorphemizeService } from "./morphemize.service";

describe(MorphemizeService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MorphemizeService, {
      mocks: [MorphemizeEntriesService, ResumableLinesService],
    });

    expect(instance).toBeInstanceOf(MorphemizeService);
  });
});
