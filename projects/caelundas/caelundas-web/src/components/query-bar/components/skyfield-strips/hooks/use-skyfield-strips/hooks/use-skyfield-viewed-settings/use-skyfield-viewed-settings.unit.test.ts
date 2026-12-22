import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { publishSkyfieldCameraPose } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities";
import { DEFAULT_OPTIONS } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";

import { useSkyfieldViewedSettings } from "./use-skyfield-viewed-settings";

import type { SkyfieldSettings } from "./use-skyfield-viewed-settings.types";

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
});
