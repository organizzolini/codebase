import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useSelectStripScope } from "./use-select-strip-scope";

const FACETS = [
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({
        count: 2,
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
        path: "planet_venus",
      }),
    ],
  }),
  facet({
    id: "zodiac",
    name: "Zodiac",
    values: [
      facetValue({
        count: 2,
        depth: 1,
        id: "sign",
        name: "Sign",
        names: ["Sign"],
        path: "sign",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "aries",
        name: "Aries",
        names: ["Sign", "Aries"],
        path: "sign_aries",
      }),
    ],
  }),
];

const {
  dropHiddenSorts,
  getSelectedColumnIds,
  restrictGroupFields,
  restrictSortKeys,
} = renderHook(() => useSelectStripScope()).result.current;

describe(useSelectStripScope, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSelectStripScope());

    expect(result.current).toStrictEqual({
      dropHiddenSorts: expect.any(Function),
      getSelectedColumnIds: expect.any(Function),
      restrictGroupFields: expect.any(Function),
      restrictSortKeys: expect.any(Function),
    });
  });

  describe("dropHiddenSorts", () => {
    const fields = createEventGroupFields(FACETS);
    const NAME = { field: "name", order: "ASCENDING" } as const;
    const DURATION = { field: "duration", order: "DESCENDING" } as const;
    const START = { field: "start", order: "ASCENDING" } as const;
    const ORDER = { field: "group", order: "ASCENDING" } as const;
    const COUNT = { field: "count", order: "DESCENDING" } as const;
    const METRIC = {
      field: "progressive-events",
      order: "DESCENDING",
    } as const;

    it("takes the sorts of an unselected column away, whichever it is", () => {
      const sorts = [
        NAME,
        DURATION,
        { field: "start", order: "ASCENDING" } as const,
      ];

      expect(dropHiddenSorts(sorts, ["name"], fields)).toStrictEqual([NAME]);
      expect(dropHiddenSorts(sorts, ["duration"], fields)).toStrictEqual([
        DURATION,
      ]);
      expect(dropHiddenSorts([START], ["start"], fields)).toStrictEqual([
        START,
      ]);
      expect(dropHiddenSorts([START], ["name"], fields)).toBeUndefined();
    });

    it("keeps Tags, Event count and metrics, which depend on no column", () => {
      const sorts = [ORDER, COUNT, METRIC];

      expect(dropHiddenSorts(sorts, ["name"], fields)).toBe(sorts);
    });

    it("takes a tag sort away with its root's column, and keeps it with the root or the tag", () => {
      const root = { field: "body", order: "ASCENDING" } as const;
      const tag = { field: "planet", order: "ASCENDING" } as const;

      expect(dropHiddenSorts([root, tag], ["name"], fields)).toBeUndefined();
      expect(dropHiddenSorts([root, tag], ["body"], fields)).toStrictEqual([
        root,
        tag,
      ]);
      expect(dropHiddenSorts([root, tag], ["planet"], fields)).toStrictEqual([
        root,
        tag,
      ]);
      expect(dropHiddenSorts([root, tag], ["zodiac"], fields)).toBeUndefined();
    });

    it("is none for the default sort and when every sort goes", () => {
      expect(dropHiddenSorts(undefined, ["name"], fields)).toBeUndefined();
      expect(dropHiddenSorts([DURATION], ["name"], fields)).toBeUndefined();
    });

    it("hands back the sorts themselves when none goes", () => {
      const sorts = [NAME, ORDER];

      expect(dropHiddenSorts(sorts, ["name", "start"], fields)).toBe(sorts);
    });
  });

  describe("getSelectedColumnIds", () => {
    it("is the columns the link names, else the defaults", () => {
      expect(getSelectedColumnIds(["end"])).toStrictEqual(["end"]);
      expect(getSelectedColumnIds(undefined)).toStrictEqual([
        "name",
        "start",
        "end",
      ]);
      expect(getSelectedColumnIds([])).toStrictEqual(["name", "start", "end"]);
    });
  });

  describe("restrictGroupFields", () => {
    const fields = createEventGroupFields(FACETS);

    it("keeps a root whose own column is selected, whole", () => {
      const kept = restrictGroupFields(fields, ["body"]).filter(
        (field) => field.id === "body",
      );

      expect(kept).toHaveLength(1);
      expect(kept[0]?.nodes.map((node) => node.id)).toStrictEqual(["planet"]);
    });

    it("keeps only the selected tags of a root with no column of its own", () => {
      const kept = restrictGroupFields(fields, ["planet"]);

      expect(kept.map((field) => field.id)).toStrictEqual(["body"]);
      expect(kept[0]?.nodes.map((node) => node.id)).toStrictEqual(["planet"]);
    });

    it("keeps nothing when no tag column is selected", () => {
      expect(
        restrictGroupFields(fields, ["name", "start", "end"]),
      ).toStrictEqual([]);
    });
  });

  describe("restrictSortKeys", () => {
    it("always offers Tags and Event count", () => {
      expect(restrictSortKeys([])).toStrictEqual(["group", "count"]);
    });

    it("adds each of Name, Start, End and Duration with its column", () => {
      expect(restrictSortKeys(["name", "end"])).toStrictEqual([
        "group",
        "name",
        "count",
        "end",
      ]);
      expect(restrictSortKeys(["duration", "start"])).toStrictEqual([
        "group",
        "count",
        "duration",
        "start",
      ]);
    });
  });
});
