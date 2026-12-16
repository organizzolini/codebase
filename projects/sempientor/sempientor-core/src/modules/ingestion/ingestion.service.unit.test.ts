import { describe, expect, it } from "vitest";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestionService } from "./ingestion.service";

describe(IngestionService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(IngestionService, {
      mocks: [DataSource, GraphRunsService],
    });

    expect(instance).toBeInstanceOf(IngestionService);
  });
});
