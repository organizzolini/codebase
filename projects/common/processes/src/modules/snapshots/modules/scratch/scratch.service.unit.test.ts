import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ScratchService } from "./scratch.service";

describe(ScratchService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ScratchService);

    expect(instance).toBeInstanceOf(ScratchService);
  });
});
