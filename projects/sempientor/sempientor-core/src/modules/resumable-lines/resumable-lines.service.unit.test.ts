import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ResumableLinesService } from "./resumable-lines.service";

describe(ResumableLinesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ResumableLinesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ResumableLinesService);
  });
});
