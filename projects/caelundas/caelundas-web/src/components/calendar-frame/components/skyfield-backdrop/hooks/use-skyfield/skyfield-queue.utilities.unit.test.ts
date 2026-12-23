import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { caelundasApi } from "../../../../../../../testing/api/caelundas-api";
import { serveGraphqlApi } from "../../../../../../../testing/api/graphql-api";
import { createBareSky } from "../../../../../../../testing/calendar/calendar-api/calendar-sky";
import { SkyfieldDocument } from "../../../../../../graphql/generated/operations";
import {
  clearSkyfieldPlaybackKeyframes,
  getSkyfieldPlayback,
  getSkyfieldPlaybackBracket,
  setSkyfieldPlaybackRange,
  toggleSkyfieldPlayback,
} from "../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  getSkyfieldDetails,
  publishSkyfieldDetails,
} from "../use-skyfield-overrides/skyfield-store.utilities";

import {
  drainSkyfieldQueue,
  enqueueLookaheadKeyframes,
  enqueuePrimarySkyfieldRequest,
  keepSkyfield,
} from "./skyfield-queue.utilities";

import type { SkyfieldBuilt, SkyfieldRequestState } from "./use-skyfield.types";

const BASE_INPUT = { height: 600, width: 800 };

function createState(): SkyfieldRequestState {
  return {
    baseKey: "",
    generation: 0,
    inFlight: false,
    lastCommittedTime: undefined,
    mounted: true,
    queue: [],
    warned: new Set(),
  };
}

describe("skyfield-queue.utilities", () => {
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    clearSkyfieldPlaybackKeyframes();
    publishSkyfieldDetails({
      bodies: [],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });
  });

  it("discards stale in-flight responses when a newer base input supersedes the generation", async () => {
    let releaseFirst: (() => void) | undefined;
    const firstBlocked = new Promise<void>((resolve) => {
      releaseFirst = resolve;
    });
    let calls = 0;

    serveGraphqlApi(
      caelundasApi.query(SkyfieldDocument, async () => {
        calls += 1;

        if (calls === 1) {
          await firstBlocked;
        }

        return HttpResponse.json({
          data: {
            skyfield: {
              bodies: [],
              constellations: [],
              measurements: {
                bottomAltitudeDegrees: 0,
                fieldOfViewClamped: false,
                fieldOfViewLimitDegrees: 90,
                periodSeconds: 600,
                poleDistanceAboveScreen: 0,
                realTimeMultiple: 1,
                segmentsDrawn: 0,
                starsDrawn: 0,
                starsInCatalog: 0,
                svgLength: 10,
                topAltitudeDegrees: 90,
                verticalFieldOfViewDegrees: 90,
              },
              namedStars: [
                {
                  declinationDegrees: 24.29,
                  hipparcosNumber: 17_489,
                  name: "Celaeno",
                  rightAscensionHours: 3.747,
                },
              ],
              sky: createBareSky(calls),
            },
          },
        });
      }),
    );

    const state = createState();
    const committed: (number | undefined)[] = [];

    enqueuePrimarySkyfieldRequest(state, {
      baseInput: { ...BASE_INPUT, ecliptic: true },
      includeDetails: true,
      playback: getSkyfieldPlayback(),
    });

    const draining = drainSkyfieldQueue(state, (built) => {
      committed.push(built.committed?.sky.localSiderealDegrees);
    });

    // Supersede while request #1 is still in flight
    enqueuePrimarySkyfieldRequest(state, {
      baseInput: { ...BASE_INPUT, ecliptic: false },
      includeDetails: true,
      playback: getSkyfieldPlayback(),
    });
    releaseFirst?.();
    await draining;

    expect(committed).toStrictEqual([2]);
    expect(getSkyfieldDetails().namedStars).toMatchObject([
      { hipparcosNumber: 17_489, name: "Celaeno" },
    ]);
  });

  it("lists the stars and figures a committed sky draws", async () => {
    const sky = createBareSky(0, {
      constellationSegments: ["Lyr", "Boo", "UMa"].map((designation) => ({
        designation,
        points: [],
      })),
      stars: [677, 0, 32_349].map((hipparcosNumber) => ({
        color: "#ffffff",
        colorIndex: 0,
        declinationDegrees: 0,
        hipparcosNumber,
        magnitude: 2,
        name: null,
        rightAscensionHours: 0,
      })),
    });

    serveGraphqlApi(
      caelundasApi.query(SkyfieldDocument, () =>
        HttpResponse.json({
          data: {
            skyfield: {
              bodies: [],
              constellations: [
                {
                  brightestMagnitude: 1,
                  designation: "Lyr",
                  edgeCount: 1,
                  faintestMagnitude: 1,
                  isZodiac: false,
                  name: "Lyra",
                  starCount: 1,
                  stars: [],
                },
                {
                  brightestMagnitude: 1,
                  designation: "Ori",
                  edgeCount: 1,
                  faintestMagnitude: 1,
                  isZodiac: false,
                  name: "Orion",
                  starCount: 1,
                  stars: [],
                },
                {
                  brightestMagnitude: 1,
                  designation: "Boo",
                  edgeCount: 1,
                  faintestMagnitude: 1,
                  isZodiac: false,
                  name: "Boötes",
                  starCount: 1,
                  stars: [],
                },
                {
                  brightestMagnitude: 1,
                  designation: "UMa",
                  edgeCount: 1,
                  faintestMagnitude: 1,
                  isZodiac: false,
                  name: "Ursa Major",
                  starCount: 1,
                  stars: [],
                },
              ],
              measurements: {
                bottomAltitudeDegrees: 0,
                fieldOfViewClamped: false,
                fieldOfViewLimitDegrees: 90,
                periodSeconds: 600,
                poleDistanceAboveScreen: 0,
                realTimeMultiple: 1,
                segmentsDrawn: 0,
                starsDrawn: 3,
                starsInCatalog: 3,
                svgLength: 0,
                topAltitudeDegrees: 90,
                verticalFieldOfViewDegrees: 90,
              },
              sky,
            },
          },
        }),
      ),
    );

    const state = createState();

    enqueuePrimarySkyfieldRequest(state, {
      baseInput: BASE_INPUT,
      includeDetails: true,
      playback: getSkyfieldPlayback(),
    });
    await drainSkyfieldQueue(state, vi.fn());

    expect(getSkyfieldDetails().drawnStars).toStrictEqual(
      new Set([677, 32_349]),
    );
    expect(getSkyfieldDetails().drawnConstellations).toStrictEqual(
      new Set(["bootes", "lyra", "ursa_major"]),
    );
  });

  it("keeps the drawn sky's identity until an answer draws something else", () => {
    const measurements = {
      bottomAltitudeDegrees: 0,
      fieldOfViewClamped: false,
      fieldOfViewLimitDegrees: 90,
      periodSeconds: 600,
      poleDistanceAboveScreen: 0,
      realTimeMultiple: 1,
      segmentsDrawn: 0,
      starsDrawn: 0,
      starsInCatalog: 0,
      svgLength: 0,
      topAltitudeDegrees: 90,
      verticalFieldOfViewDegrees: 90,
    };
    const answer = (time: string, sidereal: number): SkyfieldBuilt => ({
      committed: {
        bodies: [],
        input: { ...BASE_INPUT, time },
        sky: createBareSky(sidereal),
      },
      measurements,
    });
    const last = answer("2026-03-01T00:00:00.000Z", 10);
    const same = answer("2026-03-02T00:00:00.000Z", 10);
    const turned = answer("2026-03-02T00:00:00.000Z", 11);

    expect(keepSkyfield(last, same).committed).toBe(last.committed);
    expect(keepSkyfield(last, turned)).toBe(turned);
    expect(keepSkyfield(null, same)).toBe(same);
  });

  it("buffers lookahead keyframes without overwriting live body details", async () => {
    const start = Date.parse("2026-12-01T00:00:00.000Z");

    setSkyfieldPlaybackRange(start, start + 86_400_000 * 5);
    toggleSkyfieldPlayback();
    publishSkyfieldDetails({
      bodies: [
        {
          color: "#ffd166",
          declinationDegrees: -21,
          eclipticLongitudeDegrees: 249,
          glyph: "☉",
          name: "Sun",
          radius: 7,
          rightAscensionHours: 16.5,
          signDegrees: 9,
          signName: "Sagittarius",
          slug: "sun",
        },
      ],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });

    serveGraphqlApi(
      caelundasApi.query(SkyfieldDocument, () =>
        HttpResponse.json({
          data: {
            skyfield: {
              bodies: [
                {
                  color: "#ffd166",
                  declinationDegrees: -23,
                  eclipticLongitudeDegrees: 260,
                  glyph: "☉",
                  name: "Sun",
                  radius: 7,
                  rightAscensionHours: 17.3,
                  signDegrees: 20,
                  signName: "Sagittarius",
                  slug: "sun",
                },
              ],
              constellations: [],
              measurements: {
                bottomAltitudeDegrees: 0,
                fieldOfViewClamped: false,
                fieldOfViewLimitDegrees: 90,
                periodSeconds: 600,
                poleDistanceAboveScreen: 0,
                realTimeMultiple: 1,
                segmentsDrawn: 0,
                starsDrawn: 0,
                starsInCatalog: 0,
                svgLength: 40,
                topAltitudeDegrees: 90,
                verticalFieldOfViewDegrees: 90,
              },
            },
          },
        }),
      ),
    );

    const state = createState();
    const setBuilt = vi.fn();

    enqueueLookaheadKeyframes(state, BASE_INPUT, getSkyfieldPlayback());
    await drainSkyfieldQueue(state, setBuilt);

    expect(setBuilt).not.toHaveBeenCalled();
    expect(getSkyfieldPlaybackBracket(start)?.before.bodies).toMatchObject([
      { rightAscensionHours: 17.3, slug: "sun" },
    ]);
    // Live body details stayed at Dec 1 (249°), not future lookahead (260°)
    expect(getSkyfieldDetails().bodies[0]?.eclipticLongitudeDegrees).toBe(249);
  });

  it("asks once for a keyframe queued again while it was in flight", async () => {
    const moments: string[] = [];

    serveGraphqlApi(
      caelundasApi.query(SkyfieldDocument, ({ variables }) => {
        moments.push(variables.input.time ?? "");

        return HttpResponse.json({
          data: {
            skyfield: {
              bodies: [],
              constellations: [],
              measurements: {
                bottomAltitudeDegrees: 0,
                fieldOfViewClamped: false,
                fieldOfViewLimitDegrees: 90,
                periodSeconds: 600,
                poleDistanceAboveScreen: 0,
                realTimeMultiple: 1,
                segmentsDrawn: 0,
                starsDrawn: 0,
                starsInCatalog: 0,
                svgLength: 0,
                topAltitudeDegrees: 45,
                verticalFieldOfViewDegrees: 77,
              },
              namedStars: [],
            },
          },
        });
      }),
    );

    const state = createState();
    const keyframe = {
      commitSky: false,
      generation: 0,
      includeDetails: true,
      input: { ...BASE_INPUT, time: "2026-12-02T00:00:00.000Z" },
      timeMs: Date.parse("2026-12-02T00:00:00.000Z"),
    };

    state.queue = [keyframe, { ...keyframe }];
    await drainSkyfieldQueue(state, vi.fn());

    expect(moments).toStrictEqual(["2026-12-02T00:00:00.000Z"]);
  });

  it("ignores concurrent drains, skips superseded queued items, and resets inFlight on error", async () => {
    const errorSpy = vi.spyOn(console, "error").mockReturnValue(undefined);

    serveGraphqlApi(
      caelundasApi.query(SkyfieldDocument, () => HttpResponse.error()),
    );

    const state = createState();

    state.inFlight = true;
    await drainSkyfieldQueue(state, vi.fn());

    expect(state.inFlight).toBe(true);

    state.inFlight = false;
    state.generation = 2;
    state.queue = [
      {
        commitSky: true,
        generation: 1,
        includeDetails: false,
        input: BASE_INPUT,
        timeMs: undefined,
      },
      {
        commitSky: true,
        generation: 2,
        includeDetails: false,
        input: BASE_INPUT,
        timeMs: undefined,
      },
    ];

    const setBuilt = vi.fn();

    await drainSkyfieldQueue(state, setBuilt);

    expect(state.inFlight).toBe(false);
    expect(setBuilt).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledExactlyOnceWith(
      "The skyfield could not be loaded",
      expect.any(Error),
    );

    errorSpy.mockRestore();
  });
});
