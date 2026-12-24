import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { parseSkyfieldTarget } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/skyfield-target.utilities";
import {
  EMPTY_SKYFIELD_ALMANAC,
  EMPTY_SKYFIELD_DETAILS,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";

import { useSkyfieldFocus } from "./use-skyfield-focus";

import type { UseSkyfieldFocusParameters } from "./use-skyfield-focus.types";

const SIRIUS = {
  declinationDegrees: -16.72,
  hipparcosNumber: 32_349,
  name: "Sirius",
  rightAscensionHours: 6.752,
};

/** The hook's inputs, with something focused when named. */
function toParameters(
  focused?: string,
  overrides: Partial<UseSkyfieldFocusParameters> = {},
): UseSkyfieldFocusParameters {
  return {
    almanac: EMPTY_SKYFIELD_ALMANAC,
    clear: vi.fn<() => void>(),
    details: EMPTY_SKYFIELD_DETAILS,
    focus: vi.fn<UseSkyfieldFocusParameters["focus"]>(),
    items: [],
    target: parseSkyfieldTarget(focused),
    ...overrides,
  };
}

describe(useSkyfieldFocus, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldFocus(toParameters()));

    expect(result.current).toStrictEqual({
      focus: expect.objectContaining({ title: "Focus" }) as unknown,
    });
  });

  it("shows a focused star by the name the API gave it", () => {
    const { result } = renderHook(() =>
      useSkyfieldFocus(
        toParameters("star:32349", {
          details: { ...EMPTY_SKYFIELD_DETAILS, namedStars: [SIRIUS] },
        }),
      ),
    );

    expect(result.current.focus.facets[0]?.label).toBe("Sirius");
  });

  it("offers Skyfield, with no way to clear, when nothing is focused", () => {
    const { result } = renderHook(() => useSkyfieldFocus(toParameters()));
    const [facet] = result.current.focus.facets;

    expect(facet).toMatchObject({ label: "Skyfield", title: "Skyfield" });
    expect(facet?.segments).toStrictEqual([]);
    expect(result.current.focus.menu?.value).toStrictEqual([]);
  });

  it("names the focused target alone, picked in the menu, with a way to clear it", () => {
    const { result } = renderHook(() =>
      useSkyfieldFocus(toParameters("body:mars")),
    );
    const [facet] = result.current.focus.facets;

    expect(facet).toMatchObject({ label: "Mars", title: "Mars" });
    expect(facet?.segments?.map((segment) => segment.label)).toStrictEqual([
      "Clear focus",
    ]);
    expect(result.current.focus.menu?.value).toStrictEqual(["body:mars"]);
    // One pick at a time, which the shared tree draws as radios.
    expect(result.current.focus.menu?.multiple).toBe(false);
  });

  it.each([
    [[], "Mars"],
    [["mars"], "Mars"],
    [["sun"], "Mars, hidden by the filter"],
  ])("titles Mars against a loaded almanac of %j as %s", (bodies, title) => {
    const almanac =
      bodies.length === 0
        ? EMPTY_SKYFIELD_ALMANAC
        : { ...EMPTY_SKYFIELD_ALMANAC, bodies };
    const { result } = renderHook(() =>
      useSkyfieldFocus(toParameters("body:mars", { almanac })),
    );

    expect(result.current.focus.facets[0]).toMatchObject({
      label: "Mars",
      title,
    });
  });

  it("marks a body the loaded sky does not draw", () => {
    const almanac = { ...EMPTY_SKYFIELD_ALMANAC, bodies: ["ceres"] };
    const details: UseSkyfieldFocusParameters["details"] = {
      bodies: [],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [SIRIUS],
    };
    const { result } = renderHook(() =>
      useSkyfieldFocus(toParameters("body:ceres", { almanac, details })),
    );

    expect(result.current.focus.facets[0]).toMatchObject({
      title: "Ceres, not drawn",
    });
  });

  it.each(["body:mars", "aspect:trine:mars:sun", "eclipse:solar"])(
    "says the filter hides %s when the almanac lacks a body",
    (focused) => {
      const almanac = { ...EMPTY_SKYFIELD_ALMANAC, bodies: ["sun"] };
      const { result } = renderHook(() =>
        useSkyfieldFocus(toParameters(focused, { almanac })),
      );

      expect(result.current.focus.facets[0]?.title).toMatch(
        /, hidden by the filter$/u,
      );
    },
  );

  it.each([
    ["constellation:lyra", "Lyra, not drawn"],
    ["star:32349", "Sirius, not drawn"],
  ])("marks a hidden %s until it returns", (focused, title) => {
    const lost: UseSkyfieldFocusParameters["details"] = {
      ...EMPTY_SKYFIELD_DETAILS,
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [SIRIUS],
    };
    const back: UseSkyfieldFocusParameters["details"] = {
      bodies: [],
      constellations: [
        {
          designation: "Lyr",
          edgeCount: 1,
          isZodiac: false,
          name: "Lyra",
          starCount: 1,
          stars: [
            {
              colorIndex: 0,
              declinationDegrees: 28,
              hipparcosNumber: 677,
              magnitude: 2,
              rightAscensionHours: 0.1,
            },
          ],
        },
      ],
      drawnConstellations: new Set(["lyra"]),
      drawnStars: new Set([32_349]),
      namedStars: [SIRIUS],
    };
    const { rerender, result } = renderHook(
      (details) =>
        useSkyfieldFocus(toParameters(focused, { details })).focus.facets[0],
      { initialProps: lost },
    );
    const marked = result.current?.icon;

    expect(result.current?.title).toBe(title);

    rerender(back);

    expect(result.current?.title).toBe(title.split(",")[0]);
    expect(result.current?.icon).not.toStrictEqual(marked);
  });

  it("focuses the picked row, and ignores a row that names nothing", () => {
    const parameters = toParameters();
    const { result } = renderHook(() => useSkyfieldFocus(parameters));

    result.current.focus.menu?.onValueChange(["branch:focus-signs"]);
    result.current.focus.menu?.onValueChange(["sign:leo"]);

    expect(parameters.focus).toHaveBeenCalledExactlyOnceWith({
      kind: "sign",
      slug: "leo",
    });
  });
});
