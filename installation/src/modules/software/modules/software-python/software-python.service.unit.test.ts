import { describe, expect, it } from "vitest";

import { ExecutionService, LocatorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SoftwareBrewService } from "../software-brew/software-brew.service";

import { SoftwarePythonService } from "./software-python.service";

describe(SoftwarePythonService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwarePythonService, {
      mocks: [LocatorService, ExecutionService, SoftwareBrewService],
    });

    expect(instance).toBeInstanceOf(SoftwarePythonService);
  });
});
