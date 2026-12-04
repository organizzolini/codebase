import { describe, expect, it } from "vitest";

import { ExecutionService, LocatorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SoftwareGpgService } from "./software-gpg.service";

describe(SoftwareGpgService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareGpgService, {
      mocks: [LocatorService, ExecutionService],
    });

    expect(instance).toBeInstanceOf(SoftwareGpgService);
  });
});
