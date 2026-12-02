import { describe, expect, it } from "vitest";

import { CommandLocatorService, ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReporterService } from "../../../reporter/reporter.service";

import { SoftwareBrewService } from "./software-brew.service";

describe(SoftwareBrewService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareBrewService, {
      mocks: [CommandLocatorService, ExecutionService, ReporterService],
    });

    expect(instance).toBeInstanceOf(SoftwareBrewService);
  });
});
