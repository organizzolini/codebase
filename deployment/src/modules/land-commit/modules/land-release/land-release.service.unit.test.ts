import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MainTipService } from "../../../main-tip/main-tip.service";

import { LandReleaseService } from "./land-release.service";

describe(LandReleaseService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(LandReleaseService, {
      mocks: [ConfigService, ExecutionService, MainTipService],
    });

    expect(instance).toBeInstanceOf(LandReleaseService);
  });
});
