import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { caelundasApi } from "../../../../../../../testing/api/caelundas-api";
import { serveGraphqlApi } from "../../../../../../../testing/api/graphql-api";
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
} from "./skyfield-queue.utilities";

import type { SkyfieldRequestState } from "./use-skyfield.types";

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
              svg: `<svg data-call="${String(calls)}"/>`,
            },
          },
        });
      }),
    );

    const state = createState();
    const committed: string[] = [];

    enqueuePrimarySkyfieldRequest(state, {
      baseInput: { ...BASE_INPUT, ecliptic: true },
      includeDetails: true,
      playback: getSkyfieldPlayback(),
    });

    const draining = drainSkyfieldQueue(state, (sky) => {
      committed.push(sky.svg);
    });

    // Supersede while request #1 is still in flight
    enqueuePrimarySkyfieldRequest(state, {
      baseInput: { ...BASE_INPUT, ecliptic: false },
      includeDetails: true,
      playback: getSkyfieldPlayback(),
    });
    releaseFirst?.();
    await draining;

    expect(committed).toStrictEqual(['<svg data-call="2"/>']);
    expect(getSkyfieldDetails().namedStars).toMatchObject([
      { hipparcosNumber: 17_489, name: "Celaeno" },
    ]);
  });

  it("lists the stars and figures a committed sky draws", async () => {
    const svg = [
      '<svg><circle data-star="677|2.07|0.140|29.09|-0.11"/>',
      '<circle data-star="0|6.10|1.000|2.00|0.00"/>',
      '<circle data-star="32349|-1.44|6.752|-16.72|0.01"/>',
      '<g data-constellation="Lyr"/><g data-constellation-hit="Lyr"/>',
      '<g data-constellation="Boo"/><g data-constellation-hit="Ori"/>',
      '<g data-constellation="UMa"/></svg>',
    ].join("");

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
                svgLength: svg.length,
                topAltitudeDegrees: 90,
                verticalFieldOfViewDegrees: 90,
              },
              svg,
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
              svg: '<svg xmlns="http://www.w3.org/2000/svg"><g data-layer="aspects"/></svg>',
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
    expect(getSkyfieldPlaybackBracket(start)?.before.aspectsMarkup).toContain(
      'data-layer="aspects"',
    );
    // Live body details stayed at Dec 1 (249°), not future lookahead (260°)
    expect(getSkyfieldDetails().bodies[0]?.eclipticLongitudeDegrees).toBe(249);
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
        commitSvg: true,
        generation: 1,
        includeDetails: false,
        input: BASE_INPUT,
        timeMs: undefined,
      },
      {
        commitSvg: true,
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
