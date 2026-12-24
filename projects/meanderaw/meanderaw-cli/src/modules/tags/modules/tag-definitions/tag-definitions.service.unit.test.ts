import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicsService } from "../../../characteristics/characteristics.service";

import { UnplacedAttributeError } from "./tag-definitions.constants";
import { TagDefinitionsService } from "./tag-definitions.service";

import type { CharacteristicRecord } from "@codebase/meanderaw-db";

/** The service over a catalog holding only `entries`. */
async function definitionsOver(
  entries: readonly CharacteristicRecord[],
): Promise<TagDefinitionsService> {
  const { instance, mock } = await buildTestingModule(TagDefinitionsService, {
    mocks: [CharacteristicsService],
  });
  mock(CharacteristicsService).catalog.mockReturnValue(entries);

  return instance;
}

/** A catalog row with only the fields a definition reads filled in. */
function entry(
  key: string,
  overrides: Partial<CharacteristicRecord> = {},
): CharacteristicRecord {
  return {
    category: "path",
    description: `About ${key}.`,
    documentationUrl: null,
    formula: null,
    isPattern: false,
    key,
    name: key,
    valueType: "number",
    ...overrides,
  };
}

describe(TagDefinitionsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(TagDefinitionsService, {
      mocks: [CharacteristicsService],
    });

    expect(instance).toBeInstanceOf(TagDefinitionsService);
  });

  it("refuses a key that has no place", async () => {
    expect.hasAssertions();

    const service = await definitionsOver([entry("somethingNew")]);

    expect(() => service.definitions()).toThrow(UnplacedAttributeError);
  });

  it("links a number to its value rounded to four places", async () => {
    expect.hasAssertions();

    const service = await definitionsOver([entry("density")]);

    // A slug holds no point, so a query's path can name it.
    expect(service.linkSlug("density", 1 / 3)).toBe("density-0-3333");
    expect(service.linkSlug("density", 1)).toBe("density-1");
    expect(service.valueDefinition("density-0-3333")).toStrictEqual(
      expect.objectContaining({
        name: "0.3333",
        parentSlug: "density",
        value: 0.3333,
      }),
    );
    expect(service.valueDefinition("density-0.3333")).toBeUndefined();
  });

  it("links zero, false and patterns to nothing", async () => {
    expect.hasAssertions();

    const service = await definitionsOver([
      entry("dotCount"),
      entry("isClosedLoop", { valueType: "boolean" }),
      entry("isArcade", { isPattern: true, valueType: "boolean" }),
    ]);

    expect(service.linkSlug("dotCount", 0)).toBeUndefined();
    expect(service.linkSlug("isClosedLoop", false)).toBeUndefined();
    expect(service.linkSlug("isArcade", true)).toBeUndefined();
    expect(service.linkSlug("isClosedLoop", true)).toBe("closed-loop");
  });

  it("refuses to link a key it does not define", async () => {
    expect.hasAssertions();

    const service = await definitionsOver([]);

    expect(() => service.linkSlug("dotCount", 1)).toThrow(
      UnplacedAttributeError,
    );
  });

  it("reads a value slug back into its definition", async () => {
    expect.hasAssertions();

    const service = await definitionsOver([entry("dotCount")]);

    expect(service.valueDefinition("dot-count-4")).toStrictEqual(
      expect.objectContaining({
        kind: "value",
        name: "4",
        parentSlug: "dot-count",
        path: "dot-count_dot-count-4",
        slug: "dot-count-4",
        value: 4,
      }),
    );
  });

  it.each(["dot-count", "dot-count-0", "dot-count-04", "nothing-4"])(
    "reads no value from %s",
    async (slug) => {
      expect.hasAssertions();

      const service = await definitionsOver([entry("dotCount")]);

      expect(service.valueDefinition(slug)).toBeUndefined();
    },
  );
});
