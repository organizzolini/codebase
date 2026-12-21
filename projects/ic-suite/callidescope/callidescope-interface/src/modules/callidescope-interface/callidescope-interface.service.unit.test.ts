import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CallidescopeInterfaceService } from "./callidescope-interface.service";

describe(CallidescopeInterfaceService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CallidescopeInterfaceService);

    expect(instance).toBeInstanceOf(CallidescopeInterfaceService);
  });
});
