import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { facet } from "../../../../../../../../../testing/calendar/calendar-builders";

import { useCellGroupOrdering } from "./use-cell-group-ordering";

const PROPERTIES = { facets: [], groupOrder: undefined };

describe(useCellGroupOrdering, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCellGroupOrdering(PROPERTIES));

    expect(result.current).toStrictEqual({
      cellGroupOrdering: { fields: [], groupOrder: undefined },
    });
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useCellGroupOrdering(PROPERTIES),
    );
    const first = result.current;

    rerender();

    expect(result.current.cellGroupOrdering).toBe(first.cellGroupOrdering);
  });

  it("names a field per tag root the facets list", () => {
    const facets = [facet({ id: "1", name: "Sign", values: [] })];
    const { result } = renderHook(() =>
      useCellGroupOrdering({ facets, groupOrder: undefined }),
    );

    expect(
      result.current.cellGroupOrdering.fields.map((field) => field.id),
    ).toContain("tag:1");
  });

  it("hands on the API's order of the groups as it was given", () => {
    const groupOrder = [{ id: "/0:b" }, { id: "/0:a" }];
    const { result } = renderHook(() =>
      useCellGroupOrdering({ facets: [], groupOrder }),
    );

    expect(result.current.cellGroupOrdering.groupOrder).toBe(groupOrder);
  });
});
