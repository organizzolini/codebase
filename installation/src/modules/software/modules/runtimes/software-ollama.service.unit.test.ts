import { describe, expect, it } from "vitest";

import {
  ExecutionService,
  ProcessSupervisorService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReporterService } from "../../../reporter/reporter.service";
import { SoftwareBrewService } from "../platform/software-brew.service";

import { SoftwareOllamaService } from "./software-ollama.service";

describe(SoftwareOllamaService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareOllamaService, {
      mocks: [
        ExecutionService,
        ProcessSupervisorService,
        SoftwareBrewService,
        ReporterService,
      ],
    });

    expect(instance).toBeInstanceOf(SoftwareOllamaService);
  });
});
