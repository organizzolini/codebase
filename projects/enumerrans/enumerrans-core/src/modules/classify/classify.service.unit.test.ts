import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClassifyService } from "./classify.service";

describe(ClassifyService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ClassifyService);

    expect(instance).toBeInstanceOf(ClassifyService);
  });
});
