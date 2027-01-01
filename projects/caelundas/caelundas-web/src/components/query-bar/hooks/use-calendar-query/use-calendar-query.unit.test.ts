import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { periodRule } from "../../../../../testing/event-filters";
import {
  createSearchWrapper,
  watchScroll,
} from "../../../../../testing/render-with-search";

import { useCalendarQuery } from "./use-calendar-query";

import type {
  RenderedSearch,
  RenderWithSearchOptions,
} from "../../../../../testing/render-with-search";
import type { QueryState } from "@codebase/presentation";

const PROPERTIES = {
  attributes: [],
  layout: "table",
  valuedAttributes: [],
} as const;

/** The hook over a link, settled. */
async function renderCalendarQuery(
  search: Record<string, unknown>,
  options?: RenderWithSearchOptions,
): Promise<{
  getSearch: RenderedSearch["getSearch"];
  result: { current: ReturnType<typeof useCalendarQuery> };
}> {
  const { getSearch, wrapper } = await createSearchWrapper(search, options);
  const { result } = renderHook(() => useCalendarQuery(PROPERTIES), {
    wrapper,
  });

  await act(async () => {
    await Promise.resolve();
  });

  return { getSearch, result };
}

const PAGED = { page: 2, size: 100 };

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
      onPageChange: expect.any(Function),
      pagination: { page: 1, size: 100 },
      readLayoutOption: expect.any(Function),
      symbolsFacet: expect.objectContaining({ key: "symbols" }),
      toSearch: expect.any(Function),
      value: expect.objectContaining({ layout: "table" }),
    });
  });

  it("reads the link's sort as the strips' state", async () => {
    const sort = [{ field: "duration", order: "DESCENDING" }];
    const { result } = await renderCalendarQuery({
      sorting: { facets: sort },
    });

    expect(result.current.value.sorting).toStrictEqual({ facets: sort });
  });

  it("names the timeline's row by the period its days fit", async () => {
    const { wrapper } = await createSearchWrapper({
      filtering: { rules: [periodRule("this-week")] },
      layout: "timeline",
    });
    const { result } = renderHook(
      () =>
        useCalendarQuery({
          attributes: [],
          layout: "timeline",
          valuedAttributes: [],
        }),
      { wrapper },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value.layout).toBe("timeline-week");
  });

  it.each([
    [undefined, "skyfield-stereographic"],
    ["mercator", "skyfield-mercator"],
  ])(
    "names the skyfield's row by its projection, %s as %s",
    async (projection, row) => {
      const { wrapper } = await createSearchWrapper({
        layout: "skyfield",
        "skyfield.projection": projection,
      });
      const { result } = renderHook(
        () =>
          useCalendarQuery({
            attributes: [],
            layout: "skyfield",
            valuedAttributes: [],
          }),
        { wrapper },
      );

      await act(async () => {
        await Promise.resolve();
      });

      expect(result.current.value.layout).toBe(row);
    },
  );

  it("writes a new sort and returns to the first page", async () => {
    const { getSearch, result } = await renderCalendarQuery({
      pagination: PAGED,
    });
    const facets = [{ field: "name", order: "ASCENDING" as const }];

    await act(async () => {
      result.current.onChange({
        ...result.current.value,
        sorting: { facets },
      });
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({ sorting: { facets } });
  });

  it("changes a look in place, a filter or sort as a new history entry from the top", async () => {
    const scrollTo = watchScroll();
    const { getHistoryLength, wrapper } = await createSearchWrapper(
      { layout: "charts" },
      { hasScroll: true },
    );
    const { result } = renderHook(
      () =>
        useCalendarQuery({
          attributes: [],
          layout: "charts",
          valuedAttributes: [],
        }),
      { wrapper },
    );
    const write = async (change: Partial<QueryState>): Promise<void> => {
      await act(async () => {
        result.current.onChange({ ...result.current.value, ...change });
        await Promise.resolve();
      });
    };

    await act(async () => {
      await Promise.resolve();
    });

    const before = getHistoryLength();
    scrollTo.mockClear();

    await write({ display: ["colors", "compare"] });
    await write({});

    expect(getHistoryLength()).toBe(before);
    expect(scrollTo).not.toHaveBeenCalled();

    await write({
      filtering: {
        rules: [{ field: "text", operator: "CONTAINS", values: ["moon"] }],
      },
    });

    expect(getHistoryLength()).toBe(before + 1);
    expect(scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ left: 0, top: 0 }),
    );

    await write({
      sorting: { facets: [{ field: "name", order: "ASCENDING" }] },
    });

    expect(getHistoryLength()).toBe(before + 2);
  });

  it("writes the columns a table head orders as a new history entry, the page staying where it is scrolled", async () => {
    const scrollTo = watchScroll();
    const { getSearch, result } = await renderCalendarQuery(
      { pagination: PAGED },
      { hasScroll: true },
    );
    scrollTo.mockClear();

    await act(async () => {
      result.current.onColumnsChange(["end", "name"]);
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({
      selecting: { attributes: ["end", "name"] },
    });
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("writes a page and its size, leaving the defaults out", async () => {
    const { getSearch, result } = await renderCalendarQuery({
      layout: "table",
    });
    const write = async (page: number, size: number): Promise<void> => {
      await act(async () => {
        result.current.onPageChange({ page, size });
        await Promise.resolve();
      });
    };

    await write(2, 250);

    expect(getSearch()).toStrictEqual({
      layout: "table",
      pagination: { page: 2, size: 250 },
    });

    await write(1, 100);

    expect(getSearch()).toStrictEqual({ layout: "table" });
  });

  it("derives the view from the link, Custom after an edit", async () => {
    const { result } = await renderCalendarQuery({});

    expect(result.current.value.viewing).toStrictEqual({ view: "all-events" });

    await act(async () => {
      result.current.onChange({
        ...result.current.value,
        sorting: { facets: [{ field: "name", order: "DESCENDING" }] },
      });
      await Promise.resolve();
    });

    expect(result.current.value.viewing).toBeUndefined();
  });

  it("writes a state over a previous link, keeping its other keys", async () => {
    const { result } = await renderCalendarQuery({});

    expect(
      result.current.toSearch(result.current.value, { "skyfield.lon": 10 }),
    ).toMatchObject({ "skyfield.lon": 10 });
  });
});
