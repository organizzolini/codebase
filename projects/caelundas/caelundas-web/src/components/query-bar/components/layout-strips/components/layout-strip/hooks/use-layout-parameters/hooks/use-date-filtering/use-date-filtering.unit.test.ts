import { renderHook } from "@testing-library/react";
import { afterAll, describe, expect, it, vi } from "vitest";

import { useDateFiltering } from "./use-date-filtering";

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

describe(useDateFiltering, () => {
  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useDateFiltering("UTC"));

    expect(result.current).toStrictEqual({
      handleDateChange: expect.any(Function),
    });
  });

  it("pushes a new day as its own entry", () => {
    const { result } = renderHook(() => useDateFiltering("UTC"));

    result.current.handleDateChange(new Date(Date.UTC(2026, 2, 4)));

    expect(readWritten()).toStrictEqual({
      replace: false,
      search: { "layout.date": "2026-03-04", page: undefined },
    });
  });

  it("reads the day in the data's zone", () => {
    const date = new Date(Date.UTC(2026, 2, 4, 2));
    const { result } = renderHook(() => useDateFiltering("America/New_York"));

    result.current.handleDateChange(date);

    expect(readWritten().search).toStrictEqual({
      "layout.date": "2026-03-03",
      page: undefined,
    });
  });
});
