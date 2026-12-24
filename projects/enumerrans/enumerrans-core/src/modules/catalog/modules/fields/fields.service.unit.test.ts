import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FieldsService } from "./fields.service";

describe(FieldsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FieldsService);

    expect(instance).toBeInstanceOf(FieldsService);
  });
});
