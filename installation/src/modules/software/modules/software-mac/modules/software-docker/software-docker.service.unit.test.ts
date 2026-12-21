import { describe, expect, it } from "vitest";

import {
  ExecutionService,
  LocatorService,
  SupervisorService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SoftwareDockerService } from "./software-docker.service";

describe(SoftwareDockerService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareDockerService, {
      mocks: [LocatorService, ExecutionService, SupervisorService],
    });

    expect(instance).toBeInstanceOf(SoftwareDockerService);
  });
});
