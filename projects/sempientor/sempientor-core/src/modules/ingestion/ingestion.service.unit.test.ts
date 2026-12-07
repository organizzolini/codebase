import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestionService } from "./ingestion.service";

describe(IngestionService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(IngestionService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(IngestionService);
  });
});
