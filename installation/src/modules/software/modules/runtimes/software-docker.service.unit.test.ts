import { describe, expect, it } from "vitest";

import {
  CommandLocatorService,
  ExecutionService,
  ProcessSupervisorService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReporterService } from "../../../reporter/reporter.service";

import { SoftwareDockerService } from "./software-docker.service";

describe(SoftwareDockerService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareDockerService, {
      mocks: [
        CommandLocatorService,
        ExecutionService,
        ProcessSupervisorService,
        ReporterService,
      ],
    });

    expect(instance).toBeInstanceOf(SoftwareDockerService);
  });
});
