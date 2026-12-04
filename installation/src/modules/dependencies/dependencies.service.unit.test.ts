import { describe, expect, it } from "vitest";

import { ExecutionService, PnpmService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DependenciesService } from "./dependencies.service";

describe(DependenciesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DependenciesService, {
      mocks: [ExecutionService, PnpmService],
    });

    expect(instance).toBeInstanceOf(DependenciesService);
  });
});
