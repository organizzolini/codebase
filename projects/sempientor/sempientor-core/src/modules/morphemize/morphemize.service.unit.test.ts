import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphRunsService } from "../graph-runs/graph-runs.service";

import { MorphemizeService } from "./morphemize.service";

describe(MorphemizeService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MorphemizeService, {
      mocks: [DataSource, GraphRunsService],
    });

    expect(instance).toBeInstanceOf(MorphemizeService);
  });
});
