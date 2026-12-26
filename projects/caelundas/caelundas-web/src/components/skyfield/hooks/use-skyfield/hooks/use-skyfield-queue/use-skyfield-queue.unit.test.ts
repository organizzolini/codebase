import { renderHook } from "@testing-library/react";
import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { caelundasApi } from "../../../../../../../testing/api/caelundas-api";
import { createBareSky } from "../../../../../../../testing/calendar/calendar-api/calendar-sky";
import { SkyfieldDocument } from "../../../../../../graphql/generated/operations";
import { useSkyfieldPlayback } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";

import { useSkyfieldQueue } from "./use-skyfield-queue";

import type {
  SkyfieldCommitted,
  SkyfieldRequestState,
} from "../../use-skyfield.types";

const {
  clearSkyfieldPlaybackKeyframes,
  getSkyfieldPlayback,
  getSkyfieldPlaybackBracket,
  playbackTools,
  setSkyfieldPlaybackRange,
  toggleSkyfieldPlayback,
} = renderHook(() => useSkyfieldPlayback()).result.current;
const {
  carrySkyfield,
  drainSkyfieldQueue,
  enqueueLookaheadKeyframes,
  enqueuePrimarySkyfieldRequest,
  keepSkyfield,
} = renderHook(() => useSkyfieldQueue()).result.current;
const { getSkyfieldDetails, publishSkyfieldDetails } = renderHook(() =>
  useSkyfieldStore(),
).result.current;

const BASE_INPUT = { faintestMagnitude: 5 };

function createState(): SkyfieldRequestState {
  return {
    baseKey: "",
    generation: 0,
    inFlight: false,
    lastCommittedTime: undefined,
    mounted: true,
    queue: [],
  };
}

describe(useSkyfieldQueue, () => {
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

  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldQueue());

    expect(result.current).toStrictEqual({
      carrySkyfield: expect.any(Function) as unknown,
      drainSkyfieldQueue: expect.any(Function) as unknown,
      enqueueLookaheadKeyframes: expect.any(Function) as unknown,
      enqueuePrimarySkyfieldRequest: expect.any(Function) as unknown,
      keepSkyfield: expect.any(Function) as unknown,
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
      baseInput: BASE_INPUT,
      includeDetails: true,
      playback: getSkyfieldPlayback(),
    });

    const draining = drainSkyfieldQueue(state, (sky) => {
      committed.push(sky.sky.localSiderealDegrees);
    });

    // Supersede while request #1 is still in flight
    enqueuePrimarySkyfieldRequest(state, {
      baseInput: { faintestMagnitude: 6 },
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
    const answer = (sidereal: number): SkyfieldCommitted => ({
      bodies: [],
      interactive: false,
      sky: createBareSky(sidereal),
    });
    const last = answer(10);
    const turned = answer(11);

    expect(keepSkyfield(last, answer(10))).toBe(last);
    expect(keepSkyfield(last, turned)).toBe(turned);
    expect(keepSkyfield(null, last)).toBe(last);
  });

  it("carries only what both layouts draw into the other, at its own angle", () => {
    const shared = {
      constellationSegments: [{ designation: "Leo", points: [[10, 12]] }],
      ecliptic: [[0, 0]],
    };
    const last: SkyfieldCommitted = {
      bodies: [
        {
          color: "#ffffff",
          declinationDegrees: 10,
          eclipticLongitudeDegrees: 30,
          glyph: "☉",
          name: "Sun",
          radius: 5,
          rightAscensionHours: 2,
          signDegrees: 0,
          signName: "Taurus",
          slug: "sun",
        },
      ],
      interactive: true,
      sky: createBareSky(10, {
        ...shared,
        hexadecans: [[[0, 0]]],
        signBoundaries: [[[0, 0]]],
        signLabels: [{ point: [1, 8], sign: "aries" }],
        signSubdivisions: [[[0, 0]]],
      }),
    };

    expect(carrySkyfield(last, 200)).toStrictEqual({
      bodies: [],
      interactive: false,
      sky: createBareSky(200, shared),
    });
  });

  it("buffers lookahead keyframes without overwriting live body details", async () => {
    const start = Date.parse("2026-12-01T00:00:00.000Z");

    setSkyfieldPlaybackRange(start, start + 86_400_000 * 5);
    toggleSkyfieldPlayback(playbackTools);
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
            },
          },
        }),
      ),
    );

    const state = createState();
    const commitSky = vi.fn();

    enqueueLookaheadKeyframes(state, BASE_INPUT, getSkyfieldPlayback());
    await drainSkyfieldQueue(state, commitSky);

    expect(commitSky).not.toHaveBeenCalled();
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

    const commitSky = vi.fn();

    await drainSkyfieldQueue(state, commitSky);

    expect(state.inFlight).toBe(false);
    expect(commitSky).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledExactlyOnceWith(
      "The skyfield could not be loaded",
      expect.any(Error),
    );

    errorSpy.mockRestore();
  });
});
