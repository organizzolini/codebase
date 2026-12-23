import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { facetValue } from "../../../../../testing/calendar/calendar-builders";

import { useGroupStripItems } from "./use-group-strip-items";

import type { FacetValueFieldsFragment } from "../../../../graphql/generated/operations";
import type { CascaderNode } from "@codebase/presentation";

const { isOfferedRow, isPickedRow, toRowValues, toTaggedIds } = renderHook(() =>
  useGroupStripItems(),
).result.current;

const BODY: FacetValueFieldsFragment[] = [
  facetValue({
    count: 3,
    depth: 1,
    id: "planet",
    name: "Planet",
    names: ["Planet"],
    path: "planet",
  }),
  facetValue({
    count: 1,
    depth: 2,
    id: "venus",
    name: "Venus",
    names: ["Planet", "Venus"],
    parents: ["Benefic"],
    path: "planet_venus",
  }),
  facetValue({
    count: 1,
    depth: 1,
    id: "benefic",
    name: "Benefic",
    names: ["Benefic"],
    path: "benefic",
  }),
  facetValue({
    count: 1,
    depth: 2,
    id: "venus",
    name: "Venus",
    names: ["Benefic", "Venus"],
    parents: ["Planet"],
    path: "benefic_venus",
  }),
];
const NO_NODE: CascaderNode = { label: "", value: "" };

describe(useGroupStripItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupStripItems());

    expect(result.current).toStrictEqual({
      isOfferedRow: expect.any(Function),
      isPickedRow: expect.any(Function),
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
    const both = ["venus@@planet_venus", "venus@@benefic_venus"];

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

  describe(toRowValues, () => {
    it("gives a shared tag a row value for each parent", () => {
      expect(toRowValues(["venus"], [{ values: BODY }])).toStrictEqual([
        "venus@@planet_venus",
        "venus@@benefic_venus",
      ]);
    });

    it("gives a tag under one parent its row value too", () => {
      expect(toRowValues(["benefic"], [{ values: BODY }])).toStrictEqual([
        "benefic@@benefic",
      ]);
    });

    it("passes the ids no row lists through", () => {
      expect(toRowValues(["weekday"], [{ values: BODY }])).toStrictEqual([
        "weekday",
      ]);
    });
  });
});
