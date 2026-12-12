import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldOpacity } from "./use-skyfield-opacity";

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
});
