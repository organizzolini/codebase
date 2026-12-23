import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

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
      ["Year", "Month", "Week", "Day"],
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

  it("ticks the layout, and the scale beneath the timeline", async () => {
    const timeline = await render("timeline", { "layout.scale": "year" });
    const table = await render("table");

    expect(timeline.result.current.menu.value).toStrictEqual(["scale:year"]);
    expect(table.result.current.menu.value).toStrictEqual(["layout:table"]);
  });

  it("ticks the default scale under a timeline the link gives none", async () => {
    const { result } = await render("timeline");

    expect(result.current.menu.value).toStrictEqual(["scale:month"]);
  });

  it("writes the layout picked, from the first page, in a new history entry", async () => {
    const { getHistoryLength, getSearch, result } = await render("table", {
      page: 3,
    });
    const before = getHistoryLength();

    act(() => {
      result.current.menu.onValueChange(["layout:calendar-week"]);
    });

    await waitFor(() => {
      expect(getSearch().layout).toBe("calendar-week");
    });

    expect(getSearch().page).toBeUndefined();
    expect(getHistoryLength()).toBe(before + 1);
  });

  it("shows the timeline first when a scale is picked from another layout", async () => {
    const { getSearch, result } = await render("table");

    act(() => {
      result.current.menu.onValueChange(["scale:week"]);
    });

    await waitFor(() => {
      expect(getSearch().layout).toBe("timeline");
    });

    expect(getSearch()["layout.scale"]).toBe("week");
  });

  it("writes only the scale when the timeline is shown", async () => {
    const { getSearch, result } = await render("timeline", {
      "layout.date": "2026-03-01",
    });

    act(() => {
      result.current.menu.onValueChange(["scale:year"]);
    });

    await waitFor(() => {
      expect(getSearch()["layout.scale"]).toBe("year");
    });

    expect(getSearch()["layout.date"]).toBe("2026-03-01");
  });

  it("writes nothing for a row it does not know, or a branch", async () => {
    const { getHistoryLength, result } = await render("table");
    const before = getHistoryLength();

    act(() => {
      result.current.menu.onValueChange(["layout:narnia"]);
      result.current.menu.onValueChange(["scale:narnia"]);
      result.current.menu.onValueChange(["group:calendar"]);
      result.current.menu.onValueChange([]);
    });

    expect(getHistoryLength()).toBe(before);
  });
});
