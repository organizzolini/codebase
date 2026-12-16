import { describe, expect, it } from "vitest";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MorphemizeService } from "./morphemize.service";

describe(MorphemizeService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MorphemizeService, {
      mocks: [DataSource, GraphRunsService],
    });

    expect(instance).toBeInstanceOf(MorphemizeService);
  });
});
