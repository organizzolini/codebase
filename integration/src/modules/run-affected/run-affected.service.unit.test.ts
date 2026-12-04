import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { ExecutionService, GitService, PnpmService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RunAffectedService } from "./run-affected.service";

describe(RunAffectedService, () => {
  const moduleOptions = {
    mocks: [ConfigService, ExecutionService, GitService, PnpmService],
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      RunAffectedService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(RunAffectedService);
  });
});
