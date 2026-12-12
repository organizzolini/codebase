import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { facet } from "../../../../../../testing/calendar/calendar-builders";

import { useGroupSort } from "./use-group-sort";

import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

const PROPERTIES = { facets: [], sort: undefined };

function groupSortOf(
  sort: readonly QuerySortLevel[] | undefined,
): ReturnType<typeof useGroupSort>["groupSort"] {
  return renderHook(() => useGroupSort({ facets: [], sort })).result.current
    .groupSort;
}

describe(useGroupSort, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupSort(PROPERTIES));

    expect(result.current).toStrictEqual({
      groupSort: {
        aggregates: [],
        fields: [],
        isSorted: false,
        roots: new Map(),
      },
    });
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() => useGroupSort(PROPERTIES));
    const first = result.current;

    rerender();

    expect(result.current.groupSort).toBe(first.groupSort);
  });

  it("places the roots as listed, those flagged out of default grouping after the rest", () => {
    const facets = [
      facet({ id: "1", name: "Sign", values: [] }),
      facet({ id: "2", isDefaultGroup: false, name: "Body", values: [] }),
      facet({ id: "3", isDefaultGroup: true, name: "Aspect", values: [] }),
    ];
    const { result } = renderHook(() => useGroupSort({ facets, sort: [] }));

    expect(result.current.groupSort.roots).toStrictEqual(
      new Map([
        ["Aspect", 2],
        ["Body", 4],
        ["Sign", 0],
      ]),
    );
  });

  it("names a field per tag root the facets list", () => {
    const facets = [facet({ id: "1", name: "Sign", values: [] })];
    const { result } = renderHook(() => useGroupSort({ facets, sort: [] }));

    expect(result.current.groupSort.fields.map((field) => field.id)).toContain(
      "tag:1",
    );
  });

  it("reads a sort by count as no event sort, and one by start as one", () => {
    expect(
      groupSortOf([{ sortDirection: "ASC", sortKey: "COUNT" }]),
    ).toMatchObject({ isSorted: false });
    expect(
      groupSortOf([{ sortDirection: "ASC", sortKey: "START" }]),
    ).toMatchObject({ isSorted: true });
    expect(groupSortOf(undefined)).toMatchObject({ isSorted: false });
  });

  it("keeps the sorts before the first event sort as the ones that measure a group", () => {
    expect(
      groupSortOf([
        { sortDirection: "DESC", sortKey: "COUNT" },
        { sortDirection: "ASC", sortKey: "START" },
        { sortDirection: "ASC", sortKey: "ORDER" },
      ]).aggregates,
    ).toStrictEqual([{ sortDirection: "DESC", sortKey: "COUNT" }]);
  });
});
