import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldStore } from "../../../../../../../skyfield/hooks/use-skyfield-store/use-skyfield-store";
import { DEFAULT_OPTIONS } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import { useSkyfieldViewedSettings } from "./use-skyfield-viewed-settings";

import type { SkyfieldSettings } from "./use-skyfield-viewed-settings.types";

const { publishSkyfieldCameraPose } = renderHook(() => useSkyfieldStore())
  .result.current;

const SETTINGS = {
  ...DEFAULT_OPTIONS,
  longitudeDegrees: -74,
} as unknown as SkyfieldSettings;

describe(useSkyfieldViewedSettings, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldViewedSettings(SETTINGS, false),
    );

    expect(result.current).toStrictEqual({ viewed: SETTINGS });
  });

  it("reads the camera on screen while focused, and only then", () => {
    const focused = renderHook(() =>
      useSkyfieldViewedSettings(SETTINGS, true),
    ).result;
    const free = renderHook(() =>
      useSkyfieldViewedSettings(SETTINGS, false),
    ).result;

    act(() => {
      publishSkyfieldCameraPose({
        altitudeDegrees: 20.3,
        longitudeDegrees: 10.45,
        projection: "stereographic",
        zoom: 1.39,
      });
    });

    expect(focused.current.viewed).toStrictEqual({
      ...SETTINGS,
      bottomAltitudeDegrees: -25,
      longitudeDegrees: 10,
      verticalFieldOfViewDegrees: 64.7,
    });
    expect(free.current.viewed).toBe(SETTINGS);

    act(() => {
      publishSkyfieldCameraPose(undefined);
    });
  });

  it("reads the altitude by the map on screen", () => {
    const settings = { ...SETTINGS, projection: "mercator" } as const;

    publishSkyfieldCameraPose({
      altitudeDegrees: 20,
      longitudeDegrees: 0,
      projection: "mercator",
      zoom: 1,
    });
    const { result, unmount } = renderHook(() =>
      useSkyfieldViewedSettings(settings, true),
    );

    expect(result.current.viewed.bottomAltitudeDegrees).toBe(20);

    unmount();
    publishSkyfieldCameraPose(undefined);
  });

  it("shows the lowest altitude a map has, not a lower one of the link", () => {
    const { result } = renderHook(() =>
      useSkyfieldViewedSettings(
        {
          ...SETTINGS,
          bottomAltitudeDegrees: -90,
          projection: "orthographic",
        },
        false,
      ),
    );

    expect(result.current.viewed.bottomAltitudeDegrees).toBe(-45);
  });

  it.each([
    ["stereographic", 450],
    ["mercator", 750],
  ] as const)(
    "shows the widest view a %s map has, %d°, not a wider one of the link",
    (projection, widest) => {
      const { result } = renderHook(() =>
        useSkyfieldViewedSettings(
          { ...SETTINGS, projection, verticalFieldOfViewDegrees: 750 },
          false,
        ),
      );

      expect(result.current.viewed.verticalFieldOfViewDegrees).toBe(widest);
    },
  );

  it("redraws a moving camera once at the start and once at the end of 100 ms", () => {
    vi.useFakeTimers();
    let renders = 0;
    const { result, unmount } = renderHook(() => {
      renders += 1;

      return useSkyfieldViewedSettings(SETTINGS, true);
    });
    const move = (from: number, to: number): void => {
      for (let longitude = from; longitude <= to; longitude += 1) {
        act(() => {
          publishSkyfieldCameraPose({
            altitudeDegrees: 0,
            longitudeDegrees: longitude,
            projection: "stereographic",
            zoom: 1,
          });
        });
      }
    };
    const before = renders;

    move(1, 6);

    expect(renders - before).toBe(1);
    expect(result.current.viewed.longitudeDegrees).toBe(1);

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(renders - before).toBe(2);
    expect(result.current.viewed.longitudeDegrees).toBe(6);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(renders - before).toBe(2);
    expect(vi.getTimerCount()).toBe(0);

    move(7, 9);
    unmount();

    expect(vi.getTimerCount()).toBe(0);

    publishSkyfieldCameraPose(undefined);
    vi.useRealTimers();
  });

  it("shows the pose rounded, the same object until a rounded value changes", () => {
    vi.useFakeTimers();
    publishSkyfieldCameraPose(undefined);
    let renders = 0;
    const { result, unmount } = renderHook(() => {
      renders += 1;

      return useSkyfieldViewedSettings(SETTINGS, true);
    });
    const before = renders;

    act(() => {
      publishSkyfieldCameraPose({
        altitudeDegrees: 20.4,
        longitudeDegrees: 189.6,
        projection: "stereographic",
        zoom: 2.001,
      });
    });
    const first = result.current.viewed;
    act(() => {
      vi.advanceTimersByTime(100);
      publishSkyfieldCameraPose({
        altitudeDegrees: 19.6,
        longitudeDegrees: -170.1,
        projection: "stereographic",
        zoom: 1.999,
      });
    });

    expect(first).toStrictEqual({
      ...SETTINGS,
      bottomAltitudeDegrees: -25,
      longitudeDegrees: -170,
      verticalFieldOfViewDegrees: 45,
    });
    expect(result.current.viewed).toBe(first);
    expect(renders - before).toBe(1);

    act(() => {
      publishSkyfieldCameraPose(undefined);
    });

    expect(result.current.viewed).toBe(SETTINGS);
    expect(renders - before).toBe(2);

    unmount();
    vi.useRealTimers();
  });

  it.each([
    [10.45, 10],
    [-179.6, 180],
    [180.4, 180],
    [539.6, 180],
  ])("shows longitude %s rounded once, as %s", (longitudeDegrees, shown) => {
    publishSkyfieldCameraPose({
      altitudeDegrees: 0,
      longitudeDegrees,
      projection: "stereographic",
      zoom: 1,
    });
    const { result, unmount } = renderHook(() =>
      useSkyfieldViewedSettings(SETTINGS, true),
    );

    expect(result.current.viewed.longitudeDegrees).toBe(shown);

    unmount();
    publishSkyfieldCameraPose(undefined);
  });
});
