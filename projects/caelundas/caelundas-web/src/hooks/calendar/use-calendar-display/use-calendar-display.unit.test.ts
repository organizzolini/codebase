import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCalendarDisplay } from "./use-calendar-display";

import type { LayoutParameters } from "../../layout/use-layout-parameters/use-layout-parameters.types";

/**
 * The link the router reads, and the navigation the hooks make.
 */
const router = vi.hoisted(() => ({
  navigate:
    vi.fn<
      (options: {
        replace: boolean;
        search: (previous: LayoutParameters) => LayoutParameters;
      }) => Promise<void>
    >(),
  search: {},
}));

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => router.navigate as never,
  useRouterState: ((options: {
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => unknown;
  }) => options.select({ location: { search: router.search } })) as never,
  useSearch: ((options: {
    select: (search: Readonly<Record<string, unknown>>) => unknown;
  }) => options.select(router.search)) as never,
}));

describe(useCalendarDisplay, () => {
  beforeEach(() => {
    router.search = {};
  });

  it("fills in every default when the link says nothing", () => {
    const { result } = renderHook(() => useCalendarDisplay("UTC"));

    expect(result.current.state).toStrictEqual({
      colors: true,
      compare: false,
      scale: "month",
      symbols: "glyphs",
    });
    expect(result.current.sky.off).toBe(false);
  });

  it("reads what the link sets", () => {
    router.search = {
      "layout.colors": false,
      "layout.compare": true,
      "layout.scale": "week",
      "layout.symbols": "emojis",
    };

    const { result } = renderHook(() => useCalendarDisplay("UTC"));

    expect(result.current.state).toStrictEqual({
      colors: false,
      compare: true,
      scale: "week",
      symbols: "emojis",
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarDisplay("UTC"));

    expect(result.current).toStrictEqual({
      change: expect.any(Function),
      constellations: expect.any(Array),
      handlers: {
        handleColorsChange: expect.any(Function),
        handleCompareChange: expect.any(Function),
        handleLayoutChange: expect.any(Function),
        handleScaleChange: expect.any(Function),
        handleSymbolsChange: expect.any(Function),
      },
      sky: expect.objectContaining({ off: false }),
      state: {
        colors: true,
        compare: false,
        scale: "month",
        symbols: "glyphs",
      },
    });
  });
});
