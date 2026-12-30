import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../../../../query-bar/query-bar.constants";

import { useHeadingProperties } from "./use-heading-properties";

import type { Attribute } from "../../../../../../../../../query-bar/components/attribute-menu/attribute-menu.types";

const TYPES = {
  label: "TEXT",
  made: "DATE",
  span: "PERIOD",
  tone: "CATEGORY",
  weight: "NUMBER",
} as const;

const ATTRIBUTES: Attribute[] = [
  ...Object.entries(TYPES).map(([slug, valueType]) => ({
    ...BARE_ATTRIBUTE,
    name: slug.toUpperCase(),
    slug,
    valueType,
  })),
  { ...BARE_ATTRIBUTE, name: "PLAIN", slug: "plain" },
  {
    ...BARE_ATTRIBUTE,
    name: "Warm tones",
    parents: [{ order: 0, slug: "tone" }],
    slug: "warm",
  },
];

const { listProperties } = renderHook(() => useHeadingProperties()).result
  .current;

describe(useHeadingProperties, () => {
  it.each([
    ["a listed value by its name", "tone", ["warm"], "Warm tones"],
    ["a value not listed as it is", "tone", ["cold"], "cold"],
    ["a text as it is, unquoted", "label", ["warm"], "warm"],
    ["a text shaped as a day as it is", "label", ["2020-01-01"], "2020-01-01"],
    [
      "a listed value of an attribute with no type",
      "plain",
      ["warm"],
      "Warm tones",
    ],
    ["a number as a metric's", "weight", ["2.33333"], "2.3333"],
    ["a whole number without its fraction", "weight", ["2.0"], "2"],
    ["a day in words", "made", ["1999-12-31"], "Dec 31, 1999"],
    ["a period", "span", ["-43", "17"], "-43 to 17"],
    ["a period with no end", "span", ["-43", ""], "from -43"],
    ["a period with no start", "span", ["", "17"], "to 17"],
    [
      "a period of days",
      "span",
      ["1999-12-30", "1999-12-31"],
      "Dec 30, 1999 to Dec 31, 1999",
    ],
  ])("words %s", (_what, slug, values, text) => {
    expect(listProperties([{ slug, values }], ATTRIBUTES)).toStrictEqual([
      { name: slug.toUpperCase(), slug, text },
    ]);
  });

  it("leaves out what has no value, and keeps the order of the rest", () => {
    expect(
      listProperties(
        [
          { slug: "weight", values: ["1"] },
          { slug: "label", values: [] },
          { slug: "span", values: ["", ""] },
          { slug: "label", values: [" "] },
          { slug: "gone", values: ["0"] },
        ],
        ATTRIBUTES,
      ),
    ).toStrictEqual([
      { name: "WEIGHT", slug: "weight", text: "1" },
      { name: "gone", slug: "gone", text: "0" },
    ]);
    expect(listProperties(null, ATTRIBUTES)).toStrictEqual([]);
    expect(listProperties(undefined, ATTRIBUTES)).toStrictEqual([]);
  });
});
