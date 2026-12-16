import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CodometerInterfaceService } from "./codometer-interface.service";

describe(CodometerInterfaceService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CodometerInterfaceService);

    expect(instance).toBeInstanceOf(CodometerInterfaceService);
  });
});
