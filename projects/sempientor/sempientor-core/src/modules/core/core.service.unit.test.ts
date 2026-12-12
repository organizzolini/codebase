import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CoreService } from "./core.service";

describe(CoreService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CoreService);

    expect(instance).toBeInstanceOf(CoreService);
  });
});
