import { describe, expect, it } from "vitest";

import { ExecutionService, LocatorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ShellConfigurationService } from "./shell-configuration.service";

describe(ShellConfigurationService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ShellConfigurationService, {
      mocks: [LocatorService, ExecutionService],
    });

    expect(instance).toBeInstanceOf(ShellConfigurationService);
  });
});
