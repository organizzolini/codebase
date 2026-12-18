import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { facetValue } from "../../../../../testing/calendar/calendar-builders";

import { useGroupStripItems } from "./use-group-strip-items";

import type { FacetValueFieldsFragment } from "../../../../graphql/generated/operations";
import type { CascaderNode } from "@codebase/presentation";

const { isOfferedRow, isPickedRow, nestZodiacNodes, toRowValues, toTaggedIds } =
  renderHook(() => useGroupStripItems()).result.current;

const BODY: FacetValueFieldsFragment[] = [
  facetValue({
    count: 3,
    depth: 1,
    id: "planet",
    name: "Planet",
    path: "Planet",
  }),
  facetValue({
    alsoUnder: ["Body / Benefic"],
    count: 1,
    depth: 2,
    id: "venus",
    name: "Venus",
    path: "Planet / Venus",
  }),
  facetValue({
    count: 1,
    depth: 1,
    id: "benefic",
    name: "Benefic",
    path: "Benefic",
  }),
  facetValue({
    alsoUnder: ["Body / Planet"],
    count: 1,
    depth: 2,
    id: "venus",
    name: "Venus",
    path: "Benefic / Venus",
  }),
];
const NO_NODE: CascaderNode = { label: "", value: "" };

describe(useGroupStripItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupStripItems());

    expect(result.current).toStrictEqual({
      isOfferedRow: expect.any(Function),
      isPickedRow: expect.any(Function),
      nestZodiacNodes: expect.any(Function),
      toRowValues: expect.any(Function),
      toTaggedIds: expect.any(Function),
      toTagId: expect.any(Function),
    });
  });

  describe(isOfferedRow, () => {
    it("takes a row for a pick unless it is a folder", () => {
      expect(isOfferedRow({ label: "A", value: "a" })).toBe(true);
      expect(
        isOfferedRow({ data: { folder: true }, label: "A", value: "a" }),
      ).toBe(false);
      expect(isPickedRow({ label: "Tag", value: "tag:*" })).toBe(false);
      expect(isPickedRow(NO_NODE)).toBe(true);
    });
  });

  describe(toTaggedIds, () => {
    const both = ["venus@@Planet / Venus", "venus@@Benefic / Venus"];

    it("ticks a shared tag everywhere when one of its rows is ticked", () => {
      expect(toTaggedIds([both[0] ?? ""], [])).toStrictEqual(["venus"]);
    });

    it("clears it everywhere when one of its rows is cleared", () => {
      expect(toTaggedIds([both[1] ?? ""], both)).toStrictEqual([]);
    });

    it("keeps the other ticked tags", () => {
      expect(toTaggedIds(["sun", ...both], [...both])).toStrictEqual([
        "sun",
        "venus",
      ]);
      expect(toTaggedIds([], ["sun"])).toStrictEqual([]);
    });
  });

  describe(nestZodiacNodes, () => {
    const node = (label: string): CascaderNode => ({ label, value: label });
    const labels = (nodes: readonly CascaderNode[]): string[] =>
      nodes.map((entry) => entry.label);

    it("moves Element, Modality and Polarity after the signs inside Zodiac", () => {
      const zodiac: CascaderNode = {
        children: [node("Aries"), node("Taurus")],
        label: "Zodiac",
        value: "Zodiac",
      };
      const nested = nestZodiacNodes([
        zodiac,
        node("Element"),
        node("Modality"),
        node("Transit"),
        node("Polarity"),
      ]);

      expect(labels(nested)).toStrictEqual(["Zodiac", "Transit"]);
      expect(labels(nested[0]?.children ?? [])).toStrictEqual([
        "Aries",
        "Taurus",
        "Element",
        "Modality",
        "Polarity",
      ]);
    });

    it("nests a dimension whose label differs from its canonical name", () => {
      const zodiac: CascaderNode = {
        children: [node("Aries")],
        data: { name: "Zodiac" },
        label: "Zodiac",
        value: "sign_zodiac",
      };
      const dimension: CascaderNode = {
        data: { name: "Polarity" },
        label: "Sign Polarity",
        value: "sign_polarity",
      };
      const nested = nestZodiacNodes([zodiac, dimension, node("Transit")]);

      expect(labels(nested)).toStrictEqual(["Zodiac", "Transit"]);
      expect(labels(nested[0]?.children ?? [])).toStrictEqual([
        "Aries",
        "Sign Polarity",
      ]);
    });

    it("leaves the rows as they are without Zodiac", () => {
      const rows = [node("Element"), node("Transit")];

      expect(nestZodiacNodes(rows)).toStrictEqual(rows);
    });
  });

  describe(toRowValues, () => {
    it("gives a shared tag a row value for each parent", () => {
      expect(toRowValues(["venus"], [{ values: BODY }])).toStrictEqual([
        "venus@@Planet / Venus",
        "venus@@Benefic / Venus",
      ]);
    });

    it("passes the ids of unshared tags through", () => {
      expect(toRowValues(["benefic"], [{ values: BODY }])).toStrictEqual([
        "benefic",
      ]);
    });
  });
});
