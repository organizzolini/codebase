import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { facet } from "../../../../../../../../../testing/calendar/calendar-builders";

import { useGroupSort } from "./use-group-sort";

const PROPERTIES = { facets: [], groupOrder: undefined };

describe(useGroupSort, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupSort(PROPERTIES));

    expect(result.current).toStrictEqual({
      groupSort: { fields: [], groupOrder: undefined },
    });
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() => useGroupSort(PROPERTIES));
    const first = result.current;

    rerender();

    expect(result.current.groupSort).toBe(first.groupSort);
  });

  it("names a field per tag root the facets list", () => {
    const facets = [facet({ id: "1", name: "Sign", values: [] })];
    const { result } = renderHook(() =>
      useGroupSort({ facets, groupOrder: undefined }),
    );

    expect(result.current.groupSort.fields.map((field) => field.id)).toContain(
      "tag:1",
    );
  });

  it("hands on the API's order of the groups as it was given", () => {
    const groupOrder = [{ id: "/0:b" }, { id: "/0:a" }];
    const { result } = renderHook(() =>
      useGroupSort({ facets: [], groupOrder }),
    );

    expect(result.current.groupSort.groupOrder).toBe(groupOrder);
  });
});
