import { describe, expect, it } from "vitest";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LoadFrequenciesService } from "./load-frequencies.service";

describe(LoadFrequenciesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LoadFrequenciesService, {
      mocks: [DataSource, GraphRunsService],
    });

    expect(instance).toBeInstanceOf(LoadFrequenciesService);
  });
});
