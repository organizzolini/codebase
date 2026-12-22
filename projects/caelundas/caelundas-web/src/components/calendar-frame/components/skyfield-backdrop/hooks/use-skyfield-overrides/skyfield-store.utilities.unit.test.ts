import { afterEach, describe, expect, it, vi } from "vitest";

import { EMPTY_SKYFIELD_ALMANAC } from "../use-skyfield/skyfield.constants";

import {
  formatSkyfieldHoverCard,
  getEmptySkyfieldDetails,
  getEmptySkyfieldEvents,
  getSkyfieldAlmanac,
  getSkyfieldCameraPose,
  getSkyfieldDetails,
  getSkyfieldEvents,
  publishLiveSkyfieldCamera,
  publishSkyfieldAlmanac,
  publishSkyfieldCameraPose,
  publishSkyfieldDetails,
  publishSkyfieldEvents,
  subscribeLiveSkyfieldCamera,
  subscribeSkyfieldAlmanac,
  subscribeSkyfieldDetails,
  subscribeSkyfieldEvents,
} from "./skyfield-store.utilities";

describe("skyfield-store.utilities", () => {
  afterEach(() => {
    publishSkyfieldAlmanac(EMPTY_SKYFIELD_ALMANAC);
    publishSkyfieldEvents([]);
  });

  it("notifies subscribers for details, almanac, calendar events, and live camera poses", () => {
    const detailListener = vi.fn<() => void>();
    const almanacListener = vi.fn<() => void>();
    const eventListener = vi.fn<() => void>();
    const cameraListener = vi.fn();
    const unsubscribeDetails = subscribeSkyfieldDetails(detailListener);
    const unsubscribeAlmanac = subscribeSkyfieldAlmanac(almanacListener);
    const unsubscribeEvents = subscribeSkyfieldEvents(eventListener);
    const unsubscribeCamera = subscribeLiveSkyfieldCamera(cameraListener);

    expect(getEmptySkyfieldDetails()).toStrictEqual({
      bodies: [],
      constellations: [],
    });
    expect(getEmptySkyfieldEvents()).toStrictEqual([]);

    const nextAlmanac = {
      aspects: [],
      bodies: ["sun"],
      bodyEvents: new Map([
        [
          "sun",
          [
            {
              eventId: "ev-almanac",
              kind: "helios" as const,
              name: "Perihelion",
              slug: "perihelion",
            },
          ],
        ],
      ]),
      eclipses: [],
      signs: [],
      wheel: [],
    };
    const nextEvents = [
      {
        color: null,
        durationMinutes: 60,
        end: new Date("2026-01-01T01:00:00.000Z"),
        id: "ev-1",
        name: "Test",
        note: "Test",
        start: new Date("2026-01-01T00:00:00.000Z"),
        tags: [],
        timezone: "UTC",
      },
    ];

    publishSkyfieldDetails({ bodies: [], constellations: [] });
    publishSkyfieldAlmanac(nextAlmanac);
    publishSkyfieldAlmanac(nextAlmanac);
    publishSkyfieldEvents(nextEvents);
    publishSkyfieldEvents(nextEvents);
    publishLiveSkyfieldCamera({
      altitudeDegrees: 60,
      longitudeDegrees: -74,
      zoom: 0.5,
    });

    expect(detailListener).toHaveBeenCalledTimes(1);
    expect(almanacListener).toHaveBeenCalledTimes(1);
    expect(eventListener).toHaveBeenCalledTimes(1);
    expect(getSkyfieldDetails()).toStrictEqual({
      bodies: [],
      constellations: [],
    });
    expect(getSkyfieldAlmanac()).toBe(nextAlmanac);
    expect(getSkyfieldEvents()).toBe(nextEvents);
    expect(cameraListener).toHaveBeenCalledWith({
      altitudeDegrees: 60,
      longitudeDegrees: -74,
      zoom: 0.5,
    });

    // Body card falls back to published almanac bodyEvents when body.events is omitted
    const almanacBodyCard = formatSkyfieldHoverCard({
      body: {
        color: "#ffd166",
        declinationDegrees: -23.3,
        eclipticLongitudeDegrees: 265.5,
        glyph: "☉\uFE0E",
        name: "Sun",
        radius: 7,
        rightAscensionHours: 17.7,
        signDegrees: 25.5,
        signName: "Sagittarius",
        slug: "sun",
      },
    });

    expect(almanacBodyCard?.tags).toStrictEqual(["Perihelion"]);

    unsubscribeDetails();
    unsubscribeAlmanac();
    unsubscribeEvents();
    unsubscribeCamera();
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
    expect(bodyCard?.tags).toStrictEqual(["Solar Advancing"]);
    expect(bodyCard?.footer).toBe("Click to focus");

    const vegaCard = formatSkyfieldHoverCard({
      star: {
        colorIndex: 0,
        constellationName: "Lyra",
        declinationDegrees: 38.78,
        hipparcosNumber: 91_262,
        magnitude: 0.03,
        rightAscensionHours: 18.62,
      },
    });

    expect(vegaCard?.title).toBe("Vega");
    expect(vegaCard?.tags).toStrictEqual(["HIP 91262", "Lyra"]);

    const anonymousStar = formatSkyfieldHoverCard({
      star: {
        colorIndex: -0.1,
        declinationDegrees: -12,
        hipparcosNumber: 0,
        magnitude: 4.5,
        rightAscensionHours: 3.5,
      },
    });

    expect(anonymousStar?.title).toBe("Catalog star");
    expect(anonymousStar?.tags).toStrictEqual([]);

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
            rightAscensionHours: 2.12,
          },
        ],
      },
    });

    expect(zodiacCard?.tags).toStrictEqual(["Ari", "Zodiac"]);
    expect(zodiacCard?.stars[0]?.name).toBe("Hamal");
  });

  it("keeps a copy of the last camera pose", () => {
    const pose = { altitudeDegrees: 20, longitudeDegrees: 10, zoom: 2 };

    publishSkyfieldCameraPose(pose);

    expect(getSkyfieldCameraPose()).toStrictEqual(pose);
    expect(getSkyfieldCameraPose()).not.toBe(pose);
  });
});
