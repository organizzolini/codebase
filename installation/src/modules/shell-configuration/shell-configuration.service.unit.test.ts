import { describe, expect, it } from "vitest";

import { CommandLocatorService, ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReporterService } from "../reporter/reporter.service";

import { ShellConfigurationService } from "./shell-configuration.service";

describe(ShellConfigurationService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ShellConfigurationService, {
      mocks: [CommandLocatorService, ExecutionService, ReporterService],
    });

    expect(instance).toBeInstanceOf(ShellConfigurationService);
  });
});
