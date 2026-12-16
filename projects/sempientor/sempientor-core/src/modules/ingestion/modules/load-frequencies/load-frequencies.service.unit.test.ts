import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphRunsService } from "../../../graph-runs/graph-runs.service";

import { LoadFrequenciesService } from "./load-frequencies.service";

describe(LoadFrequenciesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LoadFrequenciesService, {
      mocks: [DataSource, GraphRunsService],
    });

    expect(instance).toBeInstanceOf(LoadFrequenciesService);
  });
});
