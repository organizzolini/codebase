import { act, renderHook } from "@testing-library/react";
import { afterAll, describe, expect, it, vi } from "vitest";

import { useSkyfieldSettings } from "./use-skyfield-settings";

import type { SkyfieldParameters } from "./hooks/use-skyfield-parameters/use-skyfield-parameters.types";

// Test files share a module registry: empty it so this file's mocks reach
// modules already loaded.
vi.hoisted(() => {
  vi.resetModules();
});

/**
 * The link the router reads, and the navigation the hook makes.
 */
const router = vi.hoisted(() => ({
  navigate:
    vi.fn<
      (options: {
        replace: boolean;
        search: (previous: SkyfieldParameters) => SkyfieldParameters;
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
}));

describe(useSkyfieldSettings, () => {
  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("returns its result", () => {
    router.search = { "skyfield.lat": 51.5 };

    const { result } = renderHook(() => useSkyfieldSettings());

    expect(result.current).toStrictEqual({
      change: expect.any(Function),
      constellations: expect.any(Array),
      settings: expect.objectContaining({ latitudeDegrees: 51.5 }),
    });
    expect(result.current.settings.constellations).toStrictEqual(["all"]);
    expect(result.current.constellations).toHaveLength(88);
    expect(
      result.current.constellations.filter(({ zodiac }) => zodiac),
    ).toHaveLength(12);
  });

  it("writes a change over the link, replacing its history entry", () => {
    const { result } = renderHook(() => useSkyfieldSettings());

    act(() => {
      result.current.change({ "skyfield.lat": 60, "skyfield.top": undefined });
    });

    const [options] = router.navigate.mock.lastCall ?? [];

    expect(options?.replace).toBe(true);
    expect(
      options?.search({ "skyfield.lon": 5, "skyfield.top": "#102040" }),
    ).toStrictEqual({
      "skyfield.lat": 60,
      "skyfield.lon": 5,
      "skyfield.top": undefined,
    });
  });

  it("drops the old sky keys a link still carries when it writes", () => {
    const { result } = renderHook(() => useSkyfieldSettings());

    act(() => {
      result.current.change({ "skyfield.lat": 60 });
    });

    const [options] = router.navigate.mock.lastCall ?? [];

    const previous = { sky: "off", "sky.lat": 10, "skyfield.lon": 5 };

    expect(options?.search(previous)).toStrictEqual({
      "skyfield.lat": 60,
      "skyfield.lon": 5,
    });
  });
});
