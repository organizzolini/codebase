import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { useCalendarQuery } from "./use-calendar-query";

import type { RenderedSearch } from "../../../../../testing/render-with-search";

const PROPERTIES = { facets: [], layout: "table" } as const;

/** The hook over a link, settled. */
async function renderCalendarQuery(search: Record<string, unknown>): Promise<{
  getSearch: RenderedSearch["getSearch"];
  result: { current: ReturnType<typeof useCalendarQuery> };
}> {
  const { getSearch, wrapper } = await createSearchWrapper(search);
  const { result } = renderHook(() => useCalendarQuery(PROPERTIES), {
    wrapper,
  });

  await act(async () => {
    await Promise.resolve();
  });

  return { getSearch, result };
}

describe(useCalendarQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useCalendarQuery(PROPERTIES), {
      wrapper,
    });

    expect(result.current).toStrictEqual({
      columns: undefined,
      onChange: expect.any(Function),
      onColumnsChange: expect.any(Function),
      value: expect.objectContaining({ layout: "table" }),
    });
  });

  it("reads the link's sort as the strips' state", async () => {
    const sort = [{ field: "duration", order: "DESCENDING" }];
    const { result } = await renderCalendarQuery({ sort });

    expect(result.current.value.sorting).toStrictEqual({ levels: sort });
  });

  it("writes a new sort and returns to the first page", async () => {
    const { getSearch, result } = await renderCalendarQuery({ page: 2 });
    const levels = [{ field: "name", order: "ASCENDING" as const }];

    await act(async () => {
      result.current.onChange({
        ...result.current.value,
        sorting: { levels },
      });
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({ sort: levels });
  });

  it("folds a strip without leaving the page", async () => {
    const { getSearch, result } = await renderCalendarQuery({ page: 2 });

    await act(async () => {
      result.current.onChange({ ...result.current.value, folded: ["sort"] });
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({ fold: "sort", page: 2 });
  });

  it("writes the columns a table head orders as a new history entry", async () => {
    const { getSearch, result } = await renderCalendarQuery({ page: 2 });

    await act(async () => {
      result.current.onColumnsChange(["end", "name"]);
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({ select: ["end", "name"] });
  });
});
