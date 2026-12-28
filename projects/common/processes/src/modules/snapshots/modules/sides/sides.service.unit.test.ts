import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ExecutionService } from "../../../execution/execution.service";

import { SidesService } from "./sides.service";

describe(SidesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SidesService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(SidesService);
  });
});
