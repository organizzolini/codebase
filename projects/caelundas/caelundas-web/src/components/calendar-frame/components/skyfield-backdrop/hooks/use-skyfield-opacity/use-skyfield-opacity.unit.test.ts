import { renderHook } from "@testing-library/react";
import { afterAll, describe, expect, it, vi } from "vitest";

import { useSkyfieldOpacity } from "./use-skyfield-opacity";

// Test files share a module registry: empty it so this file's mocks reach
// modules already loaded.
vi.hoisted(() => {
  vi.resetModules();
});

/**
 * The link the router reads, which each test sets.
 */
const router = vi.hoisted(() => ({ search: {} }));

vi.mock(import("@tanstack/react-router"), () => ({
  useRouterState: ((options: {
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => unknown;
  }) => options.select({ location: { search: router.search } })) as never,
}));

describe(useSkyfieldOpacity, () => {
  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("returns its result", () => {
    router.search = {};

    const { result } = renderHook(() => useSkyfieldOpacity());

    expect(result.current).toStrictEqual({ skyOpacity: 0.25 });
  });

  it("returns what the link sets", () => {
    router.search = { "skyfield.opacity": 0.2 };

    const { result } = renderHook(() => useSkyfieldOpacity());

    expect(result.current).toStrictEqual({ skyOpacity: 0.2 });
  });

  it("forces full opacity in the Skyfield layout while preserving a stored background opacity", () => {
    router.search = { layout: "skyfield", "skyfield.opacity": 0.2 };

    const { rerender, result } = renderHook(() => useSkyfieldOpacity());

    expect(result.current).toStrictEqual({ skyOpacity: 1 });

    router.search = { layout: "month", "skyfield.opacity": 0.2 };
    rerender();

    expect(result.current).toStrictEqual({ skyOpacity: 0.2 });
  });
});
