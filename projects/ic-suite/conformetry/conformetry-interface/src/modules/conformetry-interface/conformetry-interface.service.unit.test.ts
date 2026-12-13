import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ConformetryInterfaceService } from "./conformetry-interface.service";

describe(ConformetryInterfaceService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ConformetryInterfaceService);

    expect(instance).toBeInstanceOf(ConformetryInterfaceService);
  });
});
