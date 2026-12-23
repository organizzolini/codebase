import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldStar,
  createSkyfieldStyle,
} from "../../../../../../../testing/browser/skyfield-scene";
import { EMPTY_SKYFIELD_ALMANAC } from "../use-skyfield/skyfield.constants";

import {
  findSkyfieldStar,
  formatSkyfieldHoverCard,
  getDisplayedSkyfieldCameraPose,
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
  publishSkyfieldDrawing,
  publishSkyfieldEvents,
  subscribeLiveSkyfieldCamera,
  subscribeSkyfieldAlmanac,
  subscribeSkyfieldCameraPose,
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
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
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

    publishSkyfieldDetails({
      bodies: [],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });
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
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });
    expect(getSkyfieldAlmanac()).toBe(nextAlmanac);
    expect(getSkyfieldEvents()).toBe(nextEvents);
    expect(cameraListener).toHaveBeenCalledWith(
      { altitudeDegrees: 60, longitudeDegrees: -74, zoom: 0.5 },
      undefined,
    );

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
    expect(vegaCard?.tags).toStrictEqual(["HIP 91262", "Lyra"]);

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

    expect(zodiacCard?.tags).toStrictEqual(["Ari", "Zodiac"]);
    expect(zodiacCard?.footer).toBe("Click to focus");
    expect(zodiacCard?.stars[0]?.name).toBe("Hamal");
  });

  it("keeps a copy of the last camera pose", () => {
    const pose = { altitudeDegrees: 20, longitudeDegrees: 10, zoom: 2 };

    publishSkyfieldCameraPose(pose);

    expect(getSkyfieldCameraPose()).toStrictEqual(pose);
    expect(getSkyfieldCameraPose()).not.toBe(pose);
  });

  it("shows the pose rounded, the same object until a rounded value changes", () => {
    publishSkyfieldCameraPose(undefined);
    const listener = vi.fn<() => void>();
    const unsubscribe = subscribeSkyfieldCameraPose(listener);

    publishSkyfieldCameraPose({
      altitudeDegrees: 20.4,
      longitudeDegrees: 189.6,
      zoom: 2.001,
    });
    const first = getDisplayedSkyfieldCameraPose();
    publishSkyfieldCameraPose({
      altitudeDegrees: 19.6,
      longitudeDegrees: -170.1,
      zoom: 1.999,
    });

    expect(first).toStrictEqual({
      altitudeDegrees: 20,
      longitudeDegrees: -170,
      zoom: 2,
    });
    expect(getDisplayedSkyfieldCameraPose()).toBe(first);
    expect(listener).toHaveBeenCalledTimes(2);

    publishSkyfieldCameraPose(undefined);

    expect(getDisplayedSkyfieldCameraPose()).toBeUndefined();
    expect(listener).toHaveBeenCalledTimes(3);

    unsubscribe();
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
      zoom: 1,
    });

    expect(getDisplayedSkyfieldCameraPose()?.longitudeDegrees).toBe(shown);

    publishSkyfieldCameraPose(undefined);
  });

  it("finds a star in the constellation details, then on the drawn sky", () => {
    const vega = {
      colorIndex: 0,
      declinationDegrees: 38.8,
      hipparcosNumber: 91_262,
      magnitude: 0,
      rightAscensionHours: 18.6,
    };

    const namedStar = {
      declinationDegrees: 24.29,
      hipparcosNumber: 17_489,
      name: "Celaeno",
      rightAscensionHours: 3.747,
    };

    publishSkyfieldDetails({
      bodies: [],
      constellations: [
        {
          designation: "Lyr",
          edgeCount: 1,
          isZodiac: false,
          name: "Lyra",
          starCount: 1,
          stars: [vega],
        },
      ],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [namedStar],
    });
    const drawn = createSkyfieldStar({
      declinationDegrees: -16.72,
      hipparcosNumber: 32_349,
      rightAscensionHours: 6.752,
    });

    publishSkyfieldDrawing({
      background: "",
      drift: false,
      frame: createSkyfieldFrame(),
      scene: createSkyfieldScene({ stars: [drawn] }),
      style: createSkyfieldStyle(),
    });

    expect(findSkyfieldStar(91_262)).toStrictEqual(vega);
    expect(findSkyfieldStar(17_489)).toStrictEqual(namedStar);
    expect(findSkyfieldStar(32_349)).toStrictEqual(drawn);
    expect(findSkyfieldStar(3234)).toBeUndefined();

    publishSkyfieldDrawing();
    publishSkyfieldDetails({
      bodies: [],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });
  });
});
