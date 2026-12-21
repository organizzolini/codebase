import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AnalyticalIngestService } from "./analytical-ingest.service";

import type { QueryRunner } from "typeorm";

describe(AnalyticalIngestService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AnalyticalIngestService);

    expect(instance).toBeInstanceOf(AnalyticalIngestService);
  });

  it("installs and uninstalls through the helpers, which validate names", async () => {
    const { instance } = await buildTestingModule(AnalyticalIngestService);
    const queryRunner = createMock<QueryRunner>();

    await expect(
      instance.install(queryRunner, "Fixture", ["event"]),
    ).rejects.toThrow("Invalid identifier");
    await expect(instance.uninstall(queryRunner, "Fixture")).rejects.toThrow(
      "Invalid identifier",
    );
  });
});
