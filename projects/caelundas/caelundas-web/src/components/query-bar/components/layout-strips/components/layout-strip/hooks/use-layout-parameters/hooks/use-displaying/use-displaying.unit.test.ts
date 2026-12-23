import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useDisplaying } from "./use-displaying";

import type { LayoutParameters } from "../../use-layout-parameters.types";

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
  it("returns its result", () => {
    const { result } = renderHook(() => useDisplaying());

    expect(result.current).toStrictEqual({
      handleAllDayModeChange: expect.any(Function),
    });
  });

  it("writes the all-day state in place, the groups as none", () => {
    const { result } = renderHook(() => useDisplaying());

    result.current.handleAllDayModeChange("contracted");

    expect(readWritten()).toStrictEqual({
      replace: true,
      search: { display: ["colors", "all-day-contracted"] },
    });

    result.current.handleAllDayModeChange("grouped");

    expect(
      readWritten({ display: ["colors", "all-day-contracted"] }).search.display,
    ).toBeUndefined();
  });

  it("swaps one all-day state for the other, keeping the rest of the display", () => {
    const { result } = renderHook(() => useDisplaying());

    result.current.handleAllDayModeChange("expanded");

    expect(
      readWritten({ display: ["emojis", "all-day-contracted"] }).search,
    ).toStrictEqual({ display: ["emojis", "all-day-expanded"] });
  });
});
