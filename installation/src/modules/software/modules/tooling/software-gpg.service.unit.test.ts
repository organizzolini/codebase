import { describe, expect, it } from "vitest";

import { CommandLocatorService, ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReporterService } from "../../../reporter/reporter.service";

import { SoftwareGpgService } from "./software-gpg.service";

describe(SoftwareGpgService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareGpgService, {
      mocks: [CommandLocatorService, ExecutionService, ReporterService],
    });

    expect(instance).toBeInstanceOf(SoftwareGpgService);
  });
});
