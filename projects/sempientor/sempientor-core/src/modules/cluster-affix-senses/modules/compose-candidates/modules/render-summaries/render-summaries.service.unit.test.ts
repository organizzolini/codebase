import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderSummariesService } from "./render-summaries.service";

describe(RenderSummariesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderSummariesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(RenderSummariesService);
  });
});
