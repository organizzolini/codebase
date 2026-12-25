import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../../../../attributes.service";
import { AttributeExpressionsService } from "../../../attribute-expressions/attribute-expressions.service";

import { UnplacedAttributeError } from "./attribute-definitions.constants";
import { AttributeDefinitionsService } from "./attribute-definitions.service";

import type { AttributeMetadata } from "../../../../attributes.types";

/** The service over a catalog holding only `entries`, none combined. */
async function definitionsOver(
  entries: readonly AttributeMetadata[],
): Promise<AttributeDefinitionsService> {
  const { instance, mock } = await buildTestingModule(
    AttributeDefinitionsService,
    {
      mocks: [AttributesService, AttributeExpressionsService],
    },
  );
  mock(AttributesService).metadata.mockReturnValue(entries);
  mock(AttributeExpressionsService).expression.mockReturnValue(undefined);

  return instance;
}

/** A yes-or-no metadata of `field`. */
function flagEntry(
  key: "isArcade" | "isClosedLoop",
  field: "pattern" | "trait",
): AttributeMetadata {
  return {
    category: "compound",
    description: `About ${key}.`,
    field,
    key,
    name: key,
    valueType: "boolean",
  };
}

/** A number's metadata, with only the fields a definition reads filled in. */
function numberEntry(key: "density" | "dotCount"): AttributeMetadata {
  return {
    category: "path",
    description: `About ${key}.`,
    key,
    name: key,
    valueType: "number",
  };
}

describe(AttributeDefinitionsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(AttributeDefinitionsService, {
      mocks: [AttributesService, AttributeExpressionsService],
    });

    expect(instance).toBeInstanceOf(AttributeDefinitionsService);
  });

  it("refuses a key that has no place", async () => {
    expect.hasAssertions();

    const service = await definitionsOver([
      { ...numberEntry("dotCount"), key: "isArcade" },
    ]);

    expect(() => service.definitions()).toThrow(UnplacedAttributeError);
  });

  it("links a number to its value rounded to four places", async () => {
    expect.hasAssertions();

    const service = await definitionsOver([numberEntry("density")]);

    // A slug holds no point, so a query's path can name it.
    expect(service.linkSlug("density", 1 / 3)).toBe("density-0-3333");
    expect(service.linkSlug("density", 1)).toBe("density-1");
    expect(service.valueDefinition("density-0-3333")).toStrictEqual(
      expect.objectContaining({
        level: "value",
        name: "0.3333",
        parentSlug: "density",
        value: 0.3333,
      }),
    );
    expect(service.valueDefinition("density-0.3333")).toBeUndefined();
  });

  it("links zero and false to nothing, and a held flag to its value of a field", async () => {
    expect.hasAssertions();

    const service = await definitionsOver([
      numberEntry("dotCount"),
      flagEntry("isClosedLoop", "trait"),
      flagEntry("isArcade", "pattern"),
    ]);

    expect(service.linkSlug("dotCount", 0)).toBeUndefined();
    expect(service.linkSlug("isClosedLoop", false)).toBeUndefined();
    expect(service.linkSlug("isArcade", true)).toBe("arcade");
    expect(service.linkSlug("isClosedLoop", true)).toBe("closed-loop");
    expect(
      service
        .definitions()
        .filter(({ slug }) => ["arcade", "closed-loop"].includes(slug))
        .map(({ parentSlug, slug }) => [slug, parentSlug]),
    ).toStrictEqual([
      ["closed-loop", "trait"],
      ["arcade", "pattern"],
    ]);
  });

  it("files a letter's counts as turnings of its form, linked once", async () => {
    expect.hasAssertions();

    const service = await definitionsOver([
      {
        ...numberEntry("dotCount"),
        description: "Turned a quarter clockwise.",
        key: "aSoutheastQuarterLatinCount",
        letter: {
          name: "A Latin",
          note: "A: two legs.",
          script: "Latin",
          slug: "a-latin",
          turning: "SoutheastQuarter",
        },
        name: "Southeast Quarter",
      },
    ]);

    expect(
      service
        .definitions()
        .filter(({ slug }) => slug.startsWith("a-"))
        .map(({ level, parentSlug, rank, slug }) => [
          level,
          parentSlug,
          rank,
          slug,
        ]),
    ).toStrictEqual([
      ["value", "a-latin", 2, "a-southeast-quarter-latin"],
      ["attribute", "letters", 1, "a-latin"],
    ]);
    expect(service.linkSlug("aSoutheastQuarterLatinCount", 3)).toBe(
      "a-southeast-quarter-latin",
    );
    expect(service.linkSlug("aSoutheastQuarterLatinCount", 0)).toBeUndefined();
  });

  it("tells a root, an attribute and a value apart by their level", async () => {
    expect.hasAssertions();

    const service = await definitionsOver([
      numberEntry("dotCount"),
      flagEntry("isArcade", "pattern"),
    ]);
    const levels = new Map(
      service.definitions().map(({ level, slug }) => [slug, level]),
    );

    expect(levels.get("size")).toBe("root");
    expect(levels.get("rows")).toBe("attribute");
    expect(levels.get("pattern")).toBe("attribute");
    expect(levels.get("dot-count")).toBe("attribute");
    expect(levels.get("arcade")).toBe("value");
  });

  it("copies a metadata's link", async () => {
    expect.hasAssertions();

    const service = await definitionsOver([
      { ...numberEntry("dotCount"), link: "https://example.test/dots" },
    ]);

    expect(
      service.definitions().find(({ slug }) => slug === "dot-count")?.link,
    ).toBe("https://example.test/dots");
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

    const service = await definitionsOver([numberEntry("dotCount")]);

    expect(service.valueDefinition("dot-count-4")).toStrictEqual(
      expect.objectContaining({
        isGroupable: false,
        isSortable: false,
        name: "4",
        parentSlug: "dot-count",
        section: null,
        slug: "dot-count-4",
        value: 4,
        valueType: null,
      }),
    );
  });

  it.each([
    "dot-count",
    "dot-count-0",
    "dot-count-04",
    "nothing-4",
    "pattern-4",
    "size-4",
  ])("reads no value from %s", async (slug) => {
    expect.hasAssertions();

    const service = await definitionsOver([numberEntry("dotCount")]);

    expect(service.valueDefinition(slug)).toBeUndefined();
  });
});
