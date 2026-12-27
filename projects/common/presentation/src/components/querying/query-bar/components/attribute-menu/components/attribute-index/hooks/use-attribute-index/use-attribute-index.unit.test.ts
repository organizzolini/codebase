import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../query-bar.constants";
import { useSelectMenu } from "../../../../../presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu";
import { SAMPLE_ATTRIBUTES } from "../../../../attribute-menu.fixtures";

import { useAttributeIndex } from "./use-attribute-index";

const { indexAttributes, splitLevels } = renderHook(() => useAttributeIndex())
  .result.current;
const { toReferences } = renderHook(() => useSelectMenu()).result.current;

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

  describe(splitLevels, () => {
    it.each([
      // A root holding the pick is written out; the pick stays for the writer.
      ["shape", ["color", "shape", "finish", "weight-by-ten", "record"]],
      // A step is its attribute's, whichever one the root is written out as.
      [
        "weight-by-hundred",
        ["color", "shape", "finish", "weight-by-ten", "record"],
      ],
      // A root that does not hold it stays a root.
      ["kind", ["look", "kind", "texture"]],
      ["nothing", ["look", "record"]],
    ])("writes out only the roots holding %s", (field, expected) => {
      expect(
        splitLevels(SAMPLE_ATTRIBUTES, ["look", "record"], { field }),
      ).toStrictEqual(expected);
    });

    it("writes out a sort's root by what it sorts", () => {
      expect(
        splitLevels(SAMPLE_ATTRIBUTES, ["record", "color"], {
          field: "label",
          strip: "sort",
        }),
      ).toStrictEqual(["label", "texture", "color"]);
    });
  });

  describe("toReferences", () => {
    it("lists the link first, then the other references", () => {
      const base = {
        ...BARE_ATTRIBUTE,
        name: "shape",
        slug: "shape",
      };

      expect(toReferences(base)).toStrictEqual([]);
      expect(
        toReferences({
          ...base,
          link: "https://a.example",
          links: [{ href: "https://b.example", label: "B1" }],
        }),
      ).toStrictEqual([
        {
          href: "https://a.example",
          label: "Learn more",
          spoken: "Learn more about shape",
        },
        { href: "https://b.example", label: "B1", spoken: "B1, shape" },
      ]);
    });
  });
});
