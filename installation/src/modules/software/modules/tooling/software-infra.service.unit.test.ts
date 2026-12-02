import { describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReporterService } from "../../../reporter/reporter.service";
import { SoftwareBrewService } from "../platform/software-brew.service";

import { SoftwareInfraService } from "./software-infra.service";

describe(SoftwareInfraService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareInfraService, {
      mocks: [ExecutionService, SoftwareBrewService, ReporterService],
    });

    expect(instance).toBeInstanceOf(SoftwareInfraService);
  });
});
