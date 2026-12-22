import { renderHook } from "@testing-library/react";
import { afterAll, describe, expect, it, vi } from "vitest";

import { useLayout } from "./use-layout";

import type { LayoutParameters } from "../../use-layout-parameters.types";

// Test files share a module registry: empty it so this file's mocks reach
// modules already loaded.
vi.hoisted(() => {
  vi.resetModules();
});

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
  useSearch: (() => ({})) as never,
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

describe(useLayout, () => {
  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useLayout());

    expect(result.current).toStrictEqual({
      handleCompareChange: expect.any(Function),
      handleDayOpen: expect.any(Function),
      handleLayoutChange: expect.any(Function),
      handleRangeChange: expect.any(Function),
      handleScaleChange: expect.any(Function),
    });
  });

  it("opens the layout below a day as a new entry, keeping the rest of the link", () => {
    const { result } = renderHook(() => useLayout());

    result.current.handleDayOpen("week", "2026-03-12");

    expect(readWritten()).toStrictEqual({
      replace: false,
      search: {
        layout: "week",
        "layout.ad": undefined,
        "layout.date": "2026-03-12",
        "layout.end": undefined,
        page: undefined,
      },
    });
  });

  it("writes nothing for a level no layout shows", () => {
    navigate.mockClear();

    const { result } = renderHook(() => useLayout());

    result.current.handleDayOpen("year", "2026-03-12");

    expect(navigate).not.toHaveBeenCalled();
  });

  it("leaves the timeline's scale behind with any other layout", () => {
    const { result } = renderHook(() => useLayout());

    result.current.handleLayoutChange("month");

    expect(readWritten({ "layout.scale": "week" }).search).toStrictEqual({
      layout: "month",
      "layout.ad": undefined,
      "layout.end": undefined,
      "layout.scale": undefined,
      page: undefined,
    });
  });

  it("leaves the range's end behind with a layout change", () => {
    const { result } = renderHook(() => useLayout());

    result.current.handleLayoutChange("timeline");

    expect(readWritten({ "layout.end": "2026-03-31" })).toStrictEqual({
      replace: false,
      search: {
        layout: "timeline",
        "layout.ad": undefined,
        "layout.end": undefined,
        page: undefined,
      },
    });
  });

  it("writes the comparison in place, dropping it when off", () => {
    const { result } = renderHook(() => useLayout());

    result.current.handleCompareChange(true);

    expect(readWritten()).toStrictEqual({
      replace: true,
      search: { "layout.compare": true },
    });

    result.current.handleCompareChange(false);

    expect(readWritten().search["layout.compare"]).toBeUndefined();
  });

  it("writes the timeline's scale", () => {
    const { result } = renderHook(() => useLayout());

    result.current.handleScaleChange("year");

    expect(readWritten()).toStrictEqual({
      replace: false,
      search: { "layout.scale": "year" },
    });
  });

  it("writes a range as the range's end, the timeline's scale, or the first day", () => {
    const { result } = renderHook(() => useLayout());
    const november = { from: "2026-11-01", to: "2026-11-30" };

    result.current.handleRangeChange("table", november);

    expect(readWritten().search).toStrictEqual({
      "layout.date": "2026-11-01",
      "layout.end": undefined,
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

    // The metric layouts read the table's range.
    result.current.handleRangeChange("charts", november);

    expect(readWritten().search).toStrictEqual({
      "layout.date": "2026-11-01",
      "layout.end": undefined,
      page: undefined,
    });

    result.current.handleRangeChange("totals", november);

    expect(readWritten().search).toStrictEqual({
      "layout.date": "2026-11-01",
      "layout.end": undefined,
      page: undefined,
    });
  });
});
