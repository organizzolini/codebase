import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "./attributes.service";

describe(AttributesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributesService);

    expect(instance).toBeInstanceOf(AttributesService);
  });
});
