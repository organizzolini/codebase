import { describe, expect, it } from "vitest";

import { ExecutionService, GitService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { EnvironmentFilesService } from "./environment-files.service";

describe(EnvironmentFilesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EnvironmentFilesService, {
      mocks: [ExecutionService, GitService],
    });

    expect(instance).toBeInstanceOf(EnvironmentFilesService);
  });
});
