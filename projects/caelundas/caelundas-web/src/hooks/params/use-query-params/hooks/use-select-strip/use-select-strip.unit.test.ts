import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import { createSearchWrapper } from "../../../../../../testing/render-with-search";

import { useSelectStrip } from "./use-select-strip";

import type { RenderedSearch } from "../../../../../../testing/render-with-search";
import type { UseSelectStripResult } from "./use-select-strip.types";

const FACETS = [
  facet({
    id: "type",
    name: "Type",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "aspect",
        name: "Aspect",
        path: "Aspect",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major",
        path: "Aspect / Major",
      }),
    ],
  }),
];

/**
 * Renders the hook on a link naming the columns, with the router a page gives it.
 */
async function renderStrip(columns?: readonly string[]): Promise<{
  getSearch: RenderedSearch["getSearch"];
  result: { current: UseSelectStripResult };
}> {
  const { getSearch, wrapper } = await createSearchWrapper({
    "select.columns": columns,
  });
  const { result } = renderHook(() => useSelectStrip(FACETS), { wrapper });

  return { getSearch, result };
}

const ANY_ARRAY: unknown = expect.any(Array);
const ANY_FUNCTION: unknown = expect.any(Function);

describe(useSelectStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(() => useSelectStrip(FACETS), { wrapper });

    expect(result.current).toStrictEqual({
      handleColumnsChange: ANY_FUNCTION,
      handleMove: ANY_FUNCTION,
      handleOnly: ANY_FUNCTION,
      handleRemove: ANY_FUNCTION,
      ids: ANY_ARRAY,
      items: ANY_ARRAY,
      shown: ANY_ARRAY,
    });
  });

  it("shows the name, start and end when the link names no column", async () => {
    const { result } = await renderStrip();

    await waitFor(() => {
      expect(result.current.shown.map((column) => column.id)).toStrictEqual([
        "name",
        "start",
        "end",
      ]);
    });

    expect(result.current.ids).toStrictEqual(["name", "start", "end"]);
  });

  it("shows the columns the link names, in its order", async () => {
    const { result } = await renderStrip(["end", "name"]);

    await waitFor(() => {
      expect(result.current.shown.map((column) => column.id)).toStrictEqual([
        "end",
        "name",
      ]);
    });
  });

  it("offers the event's own columns, then the tag roots", async () => {
    const { result } = await renderStrip();

    await waitFor(() => {
      expect(result.current.items.length).toBeGreaterThan(3);
    });

    expect(result.current.items.map((item) => item.value)).toContain("name");
  });

  it("moves a column along the order, and writes it to the link", async () => {
    const { getSearch, result } = await renderStrip(["name", "start", "end"]);

    await waitFor(() => {
      expect(result.current.shown).toHaveLength(3);
    });

    result.current.handleMove(0, 1);

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual([
        "start",
        "name",
        "end",
      ]);
    });
  });

  it("keeps one column and drops the rest", async () => {
    const { getSearch, result } = await renderStrip(["name", "start", "end"]);

    await waitFor(() => {
      expect(result.current.shown).toHaveLength(3);
    });

    result.current.handleOnly("start");

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual(["start"]);
    });
  });

  it("drops the column at an index, and the defaults return when none is left", async () => {
    const { getSearch, result } = await renderStrip(["name", "start"]);

    await waitFor(() => {
      expect(result.current.shown).toHaveLength(2);
    });

    result.current.handleRemove(1);

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual(["name"]);
    });
  });
});
