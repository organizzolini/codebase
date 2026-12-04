import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFieldNodes } from "./use-field-nodes";

import type { PickerField } from "../../../components/gallery/gallery-cascader/gallery-cascader.types";

const FIELD = { description: "d", label: "L" };
const FIELDS: PickerField[] = [
  { ...FIELD, category: "submatrix", key: "isChain" },
  { ...FIELD, category: "shape", key: "rows" },
  { ...FIELD, category: "path", key: "junctionCount" },
  { ...FIELD, category: "shape", key: "columns" },
];
/** A submatrix catalog big enough to nest: lettered counts and shape nouns. */
function submatrixFields(): PickerField[] {
  const lettered = Array.from({ length: 50 }, (_, index): PickerField => ({
    ...FIELD,
    category: "submatrix",
    key: `a${String(index)}`,
    label: `${index < 25 ? "A" : "Kaf Initial"} Northeast Half ${index % 2 === 0 ? "Latin" : "Arabic"} Count`,
  }));

  return [
    ...lettered,
    { ...FIELD, category: "submatrix", key: "corner", label: "Corner Count" },
    {
      ...FIELD,
      category: "submatrix",
      key: "embedded",
      label: "Embedded U Count",
    },
    { ...FIELD, category: "shape", key: "rows", label: "Rows" },
  ];
}
const { createFieldNodes } = renderHook(() => useFieldNodes()).result.current;

describe(useFieldNodes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFieldNodes());

    expect(result.current).toStrictEqual({
      createFieldNodes: expect.any(Function) as unknown,
    });
  });

  describe(createFieldNodes, () => {
    it("builds a branch per category, shape first then by name, each holding its fields in order", () => {
      const nodes = createFieldNodes(FIELDS);

      expect(nodes.map(({ label, value }) => [value, label])).toStrictEqual([
        ["category:shape", "Shape"],
        ["category:path", "Path"],
        ["category:submatrix", "Submatrix"],
      ]);
      expect(nodes[0]?.children?.map(({ value }) => value)).toStrictEqual([
        "rows",
        "columns",
      ]);
    });

    it("describes a leaf, and lets its key and label be searched", () => {
      expect(createFieldNodes(FIELDS)[1]?.children?.[0]).toStrictEqual({
        description: "d",
        keywords: ["junctionCount", "L"],
        label: "L",
        value: "junctionCount",
      });
    });
  });

  describe("nested field nodes", () => {
    it("nests the submatrix into branches of sub-categories, each field a leaf under its letter", () => {
      const submatrix = createFieldNodes(submatrixFields()).find(
        ({ value }) => value === "category:submatrix",
      );

      expect(submatrix?.children?.map(({ label }) => label)).toStrictEqual([
        "Corner",
        "Embedded",
        "Letter",
      ]);

      const letter = submatrix?.children?.find(
        ({ label }) => label === "Letter",
      );

      expect(letter?.children?.map(({ label }) => label)).toStrictEqual([
        "Arabic",
        "Latin",
      ]);

      const latin = letter?.children?.find(({ label }) => label === "Latin");

      expect(latin?.value).toBe("category:submatrix/Letter/Latin");
      expect(latin?.children?.map(({ label }) => label)).toStrictEqual([
        "A",
        "Kaf Initial",
      ]);
      expect(latin?.children?.[0]?.children).toHaveLength(13);
    });
  });
});
