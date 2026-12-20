import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldFocus } from "./use-skyfield-focus";

describe(useSkyfieldFocus, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldFocus({
        change: vi.fn(),
        controls: { toSkyParameterChange: () => ({}) },
        details: { bodies: [], constellations: [] },
      }),
    );

    expect(result.current).toStrictEqual({
      focus: expect.objectContaining({
        facets: [],
        names: [],
        title: "Focus",
      }) as unknown,
    });
  });

  it("focuses the whole ecliptic, bodies, signs, constellations, and notable stars using action buttons", () => {
    const change = vi.fn<(next: Record<string, unknown>) => void>();
    const { result } = renderHook(() =>
      useSkyfieldFocus({
        change,
        controls: {
          toSkyParameterChange: (key, value) => ({ [key]: value }),
        },
        details: {
          bodies: [
            {
              color: "#ffd166",
              declinationDegrees: 15,
              eclipticLongitudeDegrees: 45,
              glyph: "☉\uFE0E",
              name: "Sun",
              radius: 7,
              rightAscensionHours: 3,
              signDegrees: 15,
              signName: "Taurus",
              slug: "sun",
            },
          ],
          constellations: [
            {
              designation: "Peg",
              edgeCount: 2,
              isZodiac: false,
              name: "Pegasus",
              starCount: 2,
              stars: [
                {
                  colorIndex: 0.1,
                  declinationDegrees: 28,
                  hipparcosNumber: 677,
                  magnitude: 2.1,
                  rightAscensionHours: 0.1,
                },
                {
                  colorIndex: 0.1,
                  declinationDegrees: 24,
                  hipparcosNumber: 113_881,
                  magnitude: 2.4,
                  rightAscensionHours: 23.5,
                },
              ],
            },
            {
              designation: "Cru",
              edgeCount: 1,
              isZodiac: false,
              name: "Crux",
              starCount: 1,
              stars: [
                {
                  colorIndex: -0.2,
                  declinationDegrees: -63,
                  hipparcosNumber: 60_718,
                  magnitude: 0.8,
                  rightAscensionHours: 12.4,
                },
              ],
            },
            {
              designation: "Oct",
              edgeCount: 0,
              isZodiac: false,
              name: "Octans",
              starCount: 0,
              stars: [],
            },
          ],
        },
      }),
    );
    const { menu } = result.current.focus;

    expect(menu.items.map((item) => item.label)).toStrictEqual([
      "Whole ecliptic",
      "Bodies",
      "Signs",
      "Constellations",
      "Stars",
    ]);

    // South-polar constellations (e.g. Crux) appear under Constellations → Other
    const southPolarGroup = menu.items
      .find((item) => item.label === "Constellations")
      ?.children?.[1]?.children?.find(
        (group) => group.value === "branch:focus-constellations-south-polar",
      );

    expect(
      southPolarGroup?.children?.some((item) => item.label === "Crux"),
    ).toBe(true);

    menu.onValueChange(["focus:ecliptic"]);

    expect(change).toHaveBeenLastCalledWith({
      "skyfield.altBottom": 45,
      "skyfield.vFov": 225,
    });

    menu.onValueChange(["focus-body:sun"]);

    expect(change).toHaveBeenLastCalledWith(
      expect.objectContaining({ "skyfield.vFov": 50 }),
    );

    menu.onValueChange(["focus-sign:aries"]);

    expect(change).toHaveBeenLastCalledWith(
      expect.objectContaining({ "skyfield.vFov": 65 }),
    );

    menu.onValueChange(["focus-constellation:Pegasus"]);

    expect(change).toHaveBeenLastCalledWith(
      expect.objectContaining({ "skyfield.vFov": 55 }),
    );

    menu.onValueChange(["focus-star:sirius"]);

    expect(change).toHaveBeenLastCalledWith(
      expect.objectContaining({ "skyfield.vFov": 35 }),
    );

    // Unknown/empty targets do nothing
    const beforeCalls = change.mock.calls.length;

    menu.onValueChange([]);
    menu.onValueChange(["focus-body:unknown"]);
    menu.onValueChange(["focus-sign:unknown"]);
    menu.onValueChange(["focus-constellation:Octans"]);
    menu.onValueChange(["focus-constellation:Missing"]);
    menu.onValueChange(["focus-star:unknown"]);
    menu.onValueChange(["other"]);

    expect(change).toHaveBeenCalledTimes(beforeCalls);
  });
});
