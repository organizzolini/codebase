import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { dateRule } from "../../../../../../../../../testing/event-filters";
import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";

import { useLayoutStrip } from "./use-layout-strip";

import type { RenderedSearch } from "../../../../../../../../../testing/render-with-search";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { UseLayoutStripResult } from "./use-layout-strip.types";

/**
 * Renders the hook for a layout on a link.
 */
async function render(
  layout: LayoutName,
  search: Readonly<Record<string, unknown>> = {},
): Promise<{
  getHistoryLength: () => number;
  getSearch: RenderedSearch["getSearch"];
  result: { current: UseLayoutStripResult };
}> {
  const { getHistoryLength, getSearch, wrapper } = await createSearchWrapper({
    layout,
    ...search,
  });
  const { result } = renderHook(() => useLayoutStrip({ layout }), { wrapper });

  await act(async () => {
    await Promise.resolve();
  });

  return { getHistoryLength, getSearch, result };
}

describe(useLayoutStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "table" });
    const { result } = renderHook(() => useLayoutStrip({ layout: "table" }), {
      wrapper,
    });

    expect(result.current).toStrictEqual({
      facets: [
        {
          icon: expect.anything(),
          key: "layout",
          label: "Table",
          menu: expect.objectContaining({ multiple: false }),
        },
      ],
      hint: undefined,
      icon: expect.anything(),
      menu: expect.objectContaining({
        multiple: false,
        placeholder: "Search layouts...",
      }),
      names: ["Table"],
      title: "Layout",
    });
  });

  it("nests the layouts under Calendar, Timeline and Database with Skyfield as a sibling", async () => {
    const { result } = await render("table");
    const { items } = result.current.menu;

    expect(items.map((item) => item.label)).toStrictEqual([
      "Calendar",
      "Timeline",
      "Database",
      "Skyfield",
    ]);
    expect(
      items.map((item) => item.children?.map((child) => child.label)),
    ).toStrictEqual([
      ["Month", "Week", "Day"],
      undefined,
      ["Table", "Charts", "Totals"],
      undefined,
    ]);
  });

  it("describes and draws an icon on every row", async () => {
    const { result } = await render("table");
    const { items } = result.current.menu;
    const rows = [...items, ...items.flatMap((item) => item.children ?? [])];

    for (const row of rows) {
      expect(row.description).toBeDefined();
      expect(row.icon).toBeDefined();
    }
  });

  it("names the layout shown on its one facet, without an ellipsis", async () => {
    const { result } = await render("calendar-week");

    expect(result.current.facets).toHaveLength(1);
    expect(result.current.facets[0]?.label).toBe("Week");
    expect(result.current.facets[0]?.ellipsis).toBeUndefined();
  });

  it("ticks the layout shown", async () => {
    const timeline = await render("timeline");
    const table = await render("table");

    expect(timeline.result.current.menu.value).toStrictEqual(["timeline"]);
    expect(table.result.current.menu.value).toStrictEqual(["table"]);
  });

  it("writes the layout picked, from the first page, in a new history entry", async () => {
    const { getHistoryLength, getSearch, result } = await render("table", {
      page: 3,
    });
    const before = getHistoryLength();

    act(() => {
      result.current.menu.onValueChange(["calendar-week"]);
    });

    await waitFor(() => {
      expect(getSearch().layout).toBe("calendar-week");
    });

    expect(getSearch().page).toBeUndefined();
    expect(getHistoryLength()).toBe(before + 1);
  });

  it("snaps the linked days to a calendar layout picked", async () => {
    const { getSearch, result } = await render("table", {
      filter: [dateRule("2026-03-05", "2026-09-01")],
    });

    act(() => {
      result.current.menu.onValueChange(["calendar-month"]);
    });

    await waitFor(() => {
      expect(getSearch().layout).toBe("calendar-month");
    });

    expect(getSearch().filter).toStrictEqual([
      dateRule("2026-03-01", "2026-04-04"),
    ]);
  });

  it("writes nothing for a row it does not know, or a branch", async () => {
    const { getHistoryLength, result } = await render("table");
    const before = getHistoryLength();

    act(() => {
      result.current.menu.onValueChange(["narnia"]);
      result.current.menu.onValueChange(["group:calendar"]);
      result.current.menu.onValueChange([]);
    });

    expect(getHistoryLength()).toBe(before);
  });
});
