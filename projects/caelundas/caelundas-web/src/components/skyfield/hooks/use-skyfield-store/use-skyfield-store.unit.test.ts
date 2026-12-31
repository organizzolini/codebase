import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldOptions,
  createSkyfieldScene,
  createSkyfieldStar,
} from "../../../../../testing/browser/skyfield-scene";
import { createEventRecord } from "../../../../../testing/calendar/calendar-records";
import { useSkyfieldHoverCardView } from "../../components/layout-skyfield/components/skyfield-hover-card/hooks/use-skyfield-hover-card-view/use-skyfield-hover-card-view";
import { EMPTY_SKYFIELD_ALMANAC } from "../use-skyfield/skyfield.constants";

import { useSkyfieldStore } from "./use-skyfield-store";

const { formatSkyfieldHoverCard } = renderHook(() => useSkyfieldHoverCardView())
  .result.current;
const {
  findSkyfieldStar,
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
  subscribeSkyfieldDetails,
  subscribeSkyfieldEvents,
} = renderHook(() => useSkyfieldStore()).result.current;

describe(useSkyfieldStore, () => {
  afterEach(() => {
    publishSkyfieldAlmanac(EMPTY_SKYFIELD_ALMANAC);
    publishSkyfieldCameraPose();
    publishSkyfieldEvents([]);
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldStore());

    expect(result.current).toStrictEqual({
      findSkyfieldStar: expect.any(Function) as unknown,
      getEmptySkyfieldDetails: expect.any(Function) as unknown,
      getEmptySkyfieldEvents: expect.any(Function) as unknown,
      getSkyfieldAlmanac: expect.any(Function) as unknown,
      getSkyfieldCameraPose: expect.any(Function) as unknown,
      getSkyfieldDetails: expect.any(Function) as unknown,
      getSkyfieldDrawing: expect.any(Function) as unknown,
      getSkyfieldEvents: expect.any(Function) as unknown,
      getSkyfieldHighlight: expect.any(Function) as unknown,
      getSkyfieldProjection: expect.any(Function) as unknown,
      publishLiveSkyfieldCamera: expect.any(Function) as unknown,
      publishSkyfieldAlmanac: expect.any(Function) as unknown,
      publishSkyfieldCameraPose: expect.any(Function) as unknown,
      publishSkyfieldDetails: expect.any(Function) as unknown,
      publishSkyfieldDrawing: expect.any(Function) as unknown,
      publishSkyfieldEvents: expect.any(Function) as unknown,
      publishSkyfieldHighlight: expect.any(Function) as unknown,
      publishSkyfieldProjection: expect.any(Function) as unknown,
      subscribeLiveSkyfieldCamera: expect.any(Function) as unknown,
      subscribeSkyfieldAlmanac: expect.any(Function) as unknown,
      subscribeSkyfieldCameraPose: expect.any(Function) as unknown,
      subscribeSkyfieldDetails: expect.any(Function) as unknown,
      subscribeSkyfieldDrawing: expect.any(Function) as unknown,
      subscribeSkyfieldEvents: expect.any(Function) as unknown,
      subscribeSkyfieldHighlight: expect.any(Function) as unknown,
    });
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
      createEventRecord({
        durationMinutes: 60,
        end: new Date("2026-01-01T01:00:00.000Z"),
        id: "ev-1",
        name: "Test",
        note: "Test",
        start: new Date("2026-01-01T00:00:00.000Z"),
      }),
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

    expect(almanacBodyCard?.chips).toStrictEqual(["Perihelion"]);

    unsubscribeDetails();
    unsubscribeAlmanac();
    unsubscribeEvents();
    unsubscribeCamera();
  });

  it("keeps a copy of the last camera pose", () => {
    const pose = {
      altitudeDegrees: 20,
      longitudeDegrees: 10,
      projection: "stereographic",
      zoom: 2,
    } as const;

    publishSkyfieldCameraPose(pose);

    expect(getSkyfieldCameraPose()).toStrictEqual(pose);
    expect(getSkyfieldCameraPose()).not.toBe(pose);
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
      frame: createSkyfieldFrame(),
      options: createSkyfieldOptions(),
      scene: createSkyfieldScene({ stars: [drawn] }),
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
