import { describe, expect, it } from "vitest";

import { ExecutionService, LocatorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SoftwareBrewService } from "./software-brew.service";

describe(SoftwareBrewService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareBrewService, {
      mocks: [LocatorService, ExecutionService],
    });

    expect(instance).toBeInstanceOf(SoftwareBrewService);
  });
});
