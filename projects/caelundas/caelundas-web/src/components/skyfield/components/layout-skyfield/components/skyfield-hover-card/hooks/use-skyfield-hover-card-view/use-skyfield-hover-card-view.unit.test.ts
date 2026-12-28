import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import { EMPTY_SKYFIELD_ALMANAC } from "../../../../../../hooks/use-skyfield/skyfield.constants";

import { useSkyfieldHoverCardView } from "./use-skyfield-hover-card-view";

const { formatSkyfieldHoverCard } = renderHook(() => useSkyfieldHoverCardView())
  .result.current;
const { publishSkyfieldAlmanac, publishSkyfieldEvents } = renderHook(() =>
  useSkyfieldStore(),
).result.current;

describe(useSkyfieldHoverCardView, () => {
  afterEach(() => {
    publishSkyfieldAlmanac(EMPTY_SKYFIELD_ALMANAC);
    publishSkyfieldEvents([]);
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldHoverCardView());

    expect(result.current).toStrictEqual({
      formatSkyfieldHoverCard: expect.any(Function) as unknown,
      splitEventLabelSymbols: expect.any(Function) as unknown,
    });
  });

  it("formats hover cards for bodies with active event badges, constellations with named stars, and catalog stars", () => {
    expect(formatSkyfieldHoverCard({})).toBeUndefined();

    const bodyCard = formatSkyfieldHoverCard({
      body: {
        color: "#ffd166",
        declinationDegrees: -23.3,
        eclipticLongitudeDegrees: 265.5,
        events: [
          {
            eventId: "ev-1",
            kind: "helios",
            name: "Solar Advancing",
            slug: "advancing",
          },
        ],
        glyph: "☉\uFE0E",
        name: "Sun",
        radius: 7,
        rightAscensionHours: 17.7,
        signDegrees: 25.5,
        signName: "Sagittarius",
        slug: "sun",
      },
      x: 50,
      y: 60,
    });

    expect(bodyCard?.title).toBe("Sun");
    expect(bodyCard?.chips).toStrictEqual(["Solar Advancing"]);
    expect(bodyCard?.footer).toBe("Click to focus");
    expect(bodyCard?.attributes).toStrictEqual([]);

    const vegaCard = formatSkyfieldHoverCard({
      star: {
        colorIndex: 0,
        constellationName: "Lyra",
        declinationDegrees: 38.78,
        hipparcosNumber: 91_262,
        magnitude: 0.03,
        name: "Vega",
        rightAscensionHours: 18.62,
      },
    });

    expect(vegaCard?.title).toBe("Vega");
    expect(vegaCard?.footer).toBe("Click to focus");
    expect(vegaCard?.chips).toStrictEqual(["HIP 91262", "Lyra"]);

    const zodiacCard = formatSkyfieldHoverCard({
      constellation: {
        designation: "Ari",
        edgeCount: 3,
        isZodiac: true,
        name: "Aries",
        starCount: 4,
        stars: [
          {
            colorIndex: 1.15,
            declinationDegrees: 23.46,
            hipparcosNumber: 9884,
            magnitude: 2,
            name: "Hamal",
            rightAscensionHours: 2.12,
          },
        ],
      },
    });

    expect(zodiacCard?.chips).toStrictEqual(["Ari", "Zodiac"]);
    expect(zodiacCard?.footer).toBe("Click to focus");
    expect(zodiacCard?.stars[0]?.name).toBe("Hamal");
  });
});
