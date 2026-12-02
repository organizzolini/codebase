import { describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReporterService } from "../reporter/reporter.service";

import { DependenciesService } from "./dependencies.service";

describe(DependenciesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DependenciesService, {
      mocks: [ExecutionService, ReporterService],
    });

    expect(instance).toBeInstanceOf(DependenciesService);
  });
});
