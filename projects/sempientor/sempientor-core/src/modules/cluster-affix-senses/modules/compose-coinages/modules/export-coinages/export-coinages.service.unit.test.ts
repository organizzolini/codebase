import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ExportCoinagesService } from "./export-coinages.service";

describe(ExportCoinagesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ExportCoinagesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ExportCoinagesService);
  });
});
