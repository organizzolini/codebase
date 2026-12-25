import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { UnitColumnsAttributeService } from "./unit-columns-attribute.service";

import type { AttributeContext } from "../../attributes.types";

describe(UnitColumnsAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(UnitColumnsAttributeService, {
      providers: [],
    });

    expect(instance).toBeInstanceOf(UnitColumnsAttributeService);
  });

  it("is the width of the context's repeating unit", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(UnitColumnsAttributeService, {
      providers: [],
    });

    expect(
      instance.compute({ columns: 2 } as unknown as AttributeContext),
    ).toBe(2);
  });
});
