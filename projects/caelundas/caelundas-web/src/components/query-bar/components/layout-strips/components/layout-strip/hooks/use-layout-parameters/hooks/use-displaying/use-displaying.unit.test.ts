import { renderHook } from "@testing-library/react";
import { afterAll, describe, expect, it, vi } from "vitest";

import { useDisplaying } from "./use-displaying";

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

describe(useDisplaying, () => {
  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useDisplaying());

    expect(result.current).toStrictEqual({
      handleAllDayModeChange: expect.any(Function),
      handleColorsChange: expect.any(Function),
      handleSymbolsChange: expect.any(Function),
    });
  });

  it("writes the all-day state in place, the groups as none", () => {
    const { result } = renderHook(() => useDisplaying());

    result.current.handleAllDayModeChange("contracted");

    expect(readWritten()).toStrictEqual({
      replace: true,
      search: { "layout.ad": "c" },
    });

    result.current.handleAllDayModeChange("grouped");

    expect(readWritten().search["layout.ad"]).toBeUndefined();
  });

  it("writes the colors in place, dropping them when on", () => {
    const { result } = renderHook(() => useDisplaying());

    result.current.handleColorsChange(false);

    expect(readWritten()).toStrictEqual({
      replace: true,
      search: { "layout.colors": false },
    });

    result.current.handleColorsChange(true);

    expect(readWritten().search["layout.colors"]).toBeUndefined();
  });

  it("writes the symbols in place, dropping the icons that stand for none", () => {
    const { result } = renderHook(() => useDisplaying());

    result.current.handleSymbolsChange("emojis");

    expect(readWritten()).toStrictEqual({
      replace: true,
      search: { "layout.symbols": "emojis" },
    });

    result.current.handleSymbolsChange("glyphs");

    expect(readWritten().search["layout.symbols"]).toBeUndefined();
  });
});
