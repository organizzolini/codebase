import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../../attribute-menu.fixtures";
import { useAttributeIndex } from "./use-attribute-index";

const { boxState, expandLevels, indexAttributes } = renderHook(() =>
  useAttributeIndex(),
).result.current;

const INDEX = indexAttributes(SAMPLE_ATTRIBUTES);

describe("attribute index", () => {
  describe(indexAttributes, () => {
    it("orders roots as listed and children by their link", () => {
      expect(INDEX.roots.map(({ slug }) => slug)).toStrictEqual([
        "look",
        "origin",
        "record",
      ]);
      expect(INDEX.children.get("look")?.map(({ slug }) => slug)).toStrictEqual(
        ["color", "shape", "finish", "weight"],
      );
    });

    it.each([
      ["filter", "color", ["red", "blue", "gold"]],
      ["filter", "look", ["red", "blue", "gold", "round", "square", "matte"]],
      ["filter", "weight", []],
      ["filter", "label", []],
      ["filter", "texture", []],
      ["filter", "black", []],
      ["group", "look", ["color", "shape", "finish", "weight"]],
      ["group", "record", ["kind"]],
      ["group", "red", []],
      ["sort", "record", ["label"]],
    ] as const)("covers in %s what %s holds", (strip, slug, expected) => {
      expect(INDEX.covered[strip].get(slug) ?? []).toStrictEqual(expected);
    });
  });

  describe(boxState, () => {
    it.each([
      [undefined, "off"],
      [[], "off"],
      [["red", "blue"], "partial"],
      [["red"], "on"],
      [["blue"], "off"],
    ] as const)("draws a box over %s as %s", (covered, expected) => {
      expect(boxState(covered, new Set(["red"]))).toBe(expected);
    });
  });

  describe(expandLevels, () => {
    it("stands a root for its groupable attributes, once each, in order", () => {
      expect(
        expandLevels(SAMPLE_ATTRIBUTES, [
          "color",
          "look",
          "record",
          "weight-by-hundred",
        ]),
      ).toStrictEqual([
        "color",
        "shape",
        "finish",
        "weight-by-ten",
        "kind",
        "texture",
        "weight-by-hundred",
      ]);
    });

    it("stands a root for its sortable attributes in a sort, once each", () => {
      expect(
        expandLevels(SAMPLE_ATTRIBUTES, ["color", "look", "record"], "sort"),
      ).toStrictEqual([
        "color",
        "shape",
        "finish",
        "weight",
        "label",
        "texture",
      ]);
    });
  });
});
