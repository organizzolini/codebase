import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutParams } from "./use-layout-params";

import type { LayoutParameters } from "./use-layout-params.types";

const navigate = vi.hoisted(() =>
  vi.fn<
    (options: {
      replace: boolean;
      search: (previous: LayoutParameters) => LayoutParameters;
    }) => Promise<void>
  >(),
);

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
  useSearch: ((options: {
    select: (search: Record<string, unknown>) => unknown;
  }) => options.select({ layout: "week" })) as never,
}));

/**
 * The search the latest navigation wrote, over an empty one or the one given.
 */
function readWritten(previous: LayoutParameters = {}): {
  replace: boolean;
  search: LayoutParameters;
} {
  const [options] = navigate.mock.lastCall ?? [];

  if (options === undefined) {
    throw new Error("Expected a navigation");
  }

  return { replace: options.replace, search: options.search(previous) };
}

describe(useLayoutParams, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutParams("UTC"));

    expect(result.current).toStrictEqual({
      handleAllDayModeChange: expect.any(Function),
      handleColorsChange: expect.any(Function),
      handleCompareChange: expect.any(Function),
      handleDateChange: expect.any(Function),
      handleDayOpen: expect.any(Function),
      handleLayoutChange: expect.any(Function),
      handleRangeChange: expect.any(Function),
      handleScaleChange: expect.any(Function),
      handleSymbolsChange: expect.any(Function),
      params: expect.objectContaining({ layout: "week" }),
    });
  });

  it("pushes a new day as its own entry", () => {
    const { result } = renderHook(() => useLayoutParams("UTC"));

    result.current.handleDateChange(new Date(Date.UTC(2026, 2, 4)));

    expect(readWritten()).toStrictEqual({
      replace: false,
      search: { "layout.date": "2026-03-04", page: undefined },
    });
  });

  it("opens the layout below a day as a new entry, keeping the rest of the link", () => {
    const { result } = renderHook(() => useLayoutParams("UTC"));

    result.current.handleDayOpen("week", "2026-03-12");

    expect(readWritten()).toStrictEqual({
      replace: false,
      search: {
        layout: "week",
        "layout.date": "2026-03-12",
        "layout.days": undefined,
        page: undefined,
      },
    });
  });

  it("leaves the table's extra days behind with a layout change", () => {
    const { result } = renderHook(() => useLayoutParams("UTC"));

    result.current.handleLayoutChange("timeline");

    expect(readWritten({ "layout.days": 90 })).toStrictEqual({
      replace: false,
      search: { layout: "timeline", "layout.days": undefined, page: undefined },
    });
  });

  it("writes the all-day state in place, the groups as none", () => {
    const { result } = renderHook(() => useLayoutParams("UTC"));

    result.current.handleAllDayModeChange("contracted");

    expect(readWritten()).toStrictEqual({
      replace: true,
      search: { "layout.ad": "c" },
    });

    result.current.handleAllDayModeChange("grouped");

    expect(readWritten().search["layout.ad"]).toBeUndefined();
  });

  it("writes the colors in place, dropping them when on", () => {
    const { result } = renderHook(() => useLayoutParams("UTC"));

    result.current.handleColorsChange(false);

    expect(readWritten()).toStrictEqual({
      replace: true,
      search: { "layout.colors": false },
    });

    result.current.handleColorsChange(true);

    expect(readWritten().search["layout.colors"]).toBeUndefined();
  });

  it("writes the symbols in place, dropping the icons that stand for none", () => {
    const { result } = renderHook(() => useLayoutParams("UTC"));

    result.current.handleSymbolsChange("emojis");

    expect(readWritten()).toStrictEqual({
      replace: true,
      search: { "layout.symbols": "emojis" },
    });

    result.current.handleSymbolsChange("glyphs");

    expect(readWritten().search["layout.symbols"]).toBeUndefined();
  });

  it("writes the comparison in place, dropping it when off", () => {
    const { result } = renderHook(() => useLayoutParams("UTC"));

    result.current.handleCompareChange(true);

    expect(readWritten()).toStrictEqual({
      replace: true,
      search: { "layout.compare": true },
    });

    result.current.handleCompareChange(false);

    expect(readWritten().search["layout.compare"]).toBeUndefined();
  });

  it("writes the timeline's scale", () => {
    const { result } = renderHook(() => useLayoutParams("UTC"));

    result.current.handleScaleChange("year");

    expect(readWritten()).toStrictEqual({
      replace: false,
      search: { "layout.scale": "year" },
    });
  });

  it("writes a range as the table's days, the timeline's scale, or the first day", () => {
    const { result } = renderHook(() => useLayoutParams("UTC"));
    const november = { from: "2026-11-01", to: "2026-11-30" };

    result.current.handleRangeChange("table", november);

    expect(readWritten().search).toStrictEqual({
      "layout.date": "2026-11-01",
      "layout.days": 30,
      page: undefined,
    });

    result.current.handleRangeChange("timeline", november);

    expect(readWritten().search).toStrictEqual({
      "layout.date": "2026-11-01",
      "layout.scale": "month",
      page: undefined,
    });

    result.current.handleRangeChange("month", november);

    expect(readWritten().search).toStrictEqual({
      "layout.date": "2026-11-01",
      page: undefined,
    });

    // The metric layouts read the table's days.
    result.current.handleRangeChange("charts", november);

    expect(readWritten().search).toStrictEqual({
      "layout.date": "2026-11-01",
      "layout.days": 30,
      page: undefined,
    });

    result.current.handleRangeChange("totals", november);

    expect(readWritten().search).toStrictEqual({
      "layout.date": "2026-11-01",
      "layout.days": 30,
      page: undefined,
    });
  });
});
