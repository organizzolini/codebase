import { describe, expect, it } from "vitest";

import { CommandLocatorService, ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReporterService } from "../../../reporter/reporter.service";
import { SoftwareBrewService } from "../platform/software-brew.service";

import { SoftwarePythonService } from "./software-python.service";

describe(SoftwarePythonService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwarePythonService, {
      mocks: [
        CommandLocatorService,
        ExecutionService,
        SoftwareBrewService,
        ReporterService,
      ],
    });

    expect(instance).toBeInstanceOf(SoftwarePythonService);
  });
});
