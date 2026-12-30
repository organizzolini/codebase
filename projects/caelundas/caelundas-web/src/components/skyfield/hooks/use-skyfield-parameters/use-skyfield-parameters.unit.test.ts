import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldParameters } from "./use-skyfield-parameters";

import type { SkyfieldParameters } from "./use-skyfield-parameters.types";

vi.hoisted(() => {
  vi.resetModules();
});

const navigate = vi.hoisted(() =>
  vi.fn<
    (options: {
      replace: boolean;
      resetScroll: boolean;
      search: (previous: SkyfieldParameters) => SkyfieldParameters;
    }) => Promise<void>
  >(),
);

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
}));

describe(useSkyfieldParameters, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldParameters());

    expect(result.current).toStrictEqual({ change: expect.any(Function) });
  });

  it("writes a change over the link in place, removing a key set to undefined", () => {
    const { result } = renderHook(() => useSkyfieldParameters());

    act(() => {
      result.current.change({ "skyfield.lat": 60, "skyfield.top": undefined });
    });

    const [options] = navigate.mock.lastCall ?? [];

    expect(options).toMatchObject({ replace: true, resetScroll: false });
    expect(
      options?.search({ "skyfield.lon": 5, "skyfield.top": "04060f" }),
    ).toStrictEqual({
      "skyfield.lat": 60,
      "skyfield.lon": 5,
      "skyfield.top": undefined,
    });
  });

  it("releases the focus when a change pans", () => {
    const { result } = renderHook(() => useSkyfieldParameters());

    act(() => {
      result.current.change({ "skyfield.lon": 15 });
    });

    const [options] = navigate.mock.lastCall ?? [];

    expect(
      options?.search({
        layout: "skyfield",
        "skyfield.focus": "body:mars",
      } as SkyfieldParameters),
    ).toStrictEqual({
      layout: "skyfield",
      "skyfield.focus": undefined,
      "skyfield.lon": 15,
    });
  });

  it("leaves only the new key spelling when it writes", () => {
    const { result } = renderHook(() => useSkyfieldParameters());

    act(() => {
      result.current.change({ "skyfield.lat": 60 });
    });

    const [options] = navigate.mock.lastCall ?? [];

    expect(
      options?.search({ sky: "off", "sky.lat": 10 } as SkyfieldParameters),
    ).toStrictEqual({
      "skyfield.lat": 60,
    });
  });
});
