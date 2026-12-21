import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CodependixInterfaceService } from "./codependix-interface.service";

describe(CodependixInterfaceService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CodependixInterfaceService);

    expect(instance).toBeInstanceOf(CodependixInterfaceService);
  });
});
