import { act, renderHook, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { caelundasApi } from "../../../../../../../testing/api/caelundas-api";
import { serveGraphqlApi } from "../../../../../../../testing/api/graphql-api";
import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { createBareSky } from "../../../../../../../testing/calendar/calendar-api/calendar-sky";
import { SkyfieldDocument } from "../../../../../../graphql/generated/operations";
import {
  advanceSkyfieldPlayback,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  toggleSkyfieldPlayback,
} from "../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";

import { useSkyfield } from "./use-skyfield";

import type { SkyfieldCommitted } from "./use-skyfield.types";

vi.hoisted(() => {
  vi.resetModules();
});

/**
 * The router's mocked link state, set by each test.
 */
const router = vi.hoisted(() => {
  const state: {
    previous: string | undefined;
    search: Record<string, unknown>;
    shared: unknown;
  } = { previous: undefined, search: {}, shared: undefined };

  return state;
});

vi.mock(import("@tanstack/react-router"), () => ({
  useRouterState: ((options: {
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => unknown;
  }) => {
    const selected = options.select({ location: { search: router.search } });
    const written = JSON.stringify(selected);

    if (written !== router.previous) {
      router.previous = written;
      router.shared = selected;
    }

    return router.shared;
  }) as never,
}));

/**
 * Renders the hook for a link and waits for the sky the API draws.
 */
async function renderSky(
  search: Readonly<Record<string, unknown>>,
): Promise<SkyfieldCommitted> {
  router.search = { ...search };
  router.previous = undefined;

  const { result } = renderHook(() => useSkyfield());

  return waitFor(() => {
    if (result.current.sky === undefined) {
      throw new Error("The sky is not drawn yet");
    }

    return result.current.sky;
  });
}

describe(useSkyfield, () => {
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    resetSkyfieldPlayback();
    vi.restoreAllMocks();
  });

  it("returns its result", () => {
    serveCalendarApi();
    router.search = { skyfield: "off" };

    const { result } = renderHook(() => useSkyfield());

    expect(result.current).toStrictEqual({ sky: undefined });
  });

  it("draws nothing for a latitude the northern view cannot show", () => {
    const api = serveCalendarApi();
    router.search = { "skyfield.lat": 0 };

    const { result } = renderHook(() => useSkyfield());

    expect(result.current.sky).toBeUndefined();
    expect(api.requests.skyfield).toHaveLength(0);
  });

  it("asks the API for the sky the link describes, the size of the window", async () => {
    const api = serveCalendarApi();

    const sky = await renderSky({
      "skyfield.lat": 51.5,
      "skyfield.pixelsPerSecond": 9,
    });

    expect(sky.sky).toStrictEqual(createBareSky(0));
    expect(api.requests.skyfield).toHaveLength(1);
    expect(api.requests.skyfield[0]).toMatchObject({
      constellations: ["all"],
      height: window.innerHeight,
      latitudeDegrees: 51.5,
      pixelsPerSecond: 9,
      still: false,
      width: window.innerWidth,
    });
  });

  it("does not ask for the sky again when only an opacity changes", async () => {
    const api = serveCalendarApi();

    router.search = {};
    router.previous = undefined;

    const { rerender, result } = renderHook(() => useSkyfield());

    await waitFor(() => {
      expect(result.current.sky).toBeDefined();
    });

    router.search = { "skyfield.opacity": 0.3 };
    rerender();

    expect(api.requests.skyfield).toHaveLength(1);
  });

  it("asks for none when the link names no figure", async () => {
    const api = serveCalendarApi();

    await renderSky({ "skyfield.constellations": "" });

    expect(api.requests.skyfield[0]?.constellations).toStrictEqual(["none"]);
  });

  it("says why when the API cannot draw the sky, and leaves the page without one", async () => {
    const report = vi.spyOn(console, "error").mockImplementation(() => {});
    const api = serveCalendarApi();

    api.fail("The sky answered 500");
    router.search = {};

    const { result } = renderHook(() => useSkyfield());

    await waitFor(() => {
      expect(report).toHaveBeenCalledWith(
        "The skyfield could not be loaded",
        expect.any(Error),
      );
    });

    expect(result.current.sky).toBeUndefined();
  });

  it("warns once of each name it has no figure for", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    serveCalendarApi();
    await renderSky({ "skyfield.constellations": "zodiac,narnia,narnia" });

    await waitFor(() => {
      expect(warn).toHaveBeenCalledWith(
        "The skyfield has no constellation named narnia",
      );
    });

    expect(
      warn.mock.calls.filter(([message]) => String(message).includes("narnia")),
    ).toHaveLength(1);
  });

  it("warns once of a line style it cannot read, and asks for the default", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const api = serveCalendarApi();

    await renderSky({ "skyfield.lineColor": "pink" });

    expect(api.requests.skyfield[0]?.lineColor).toBe("#ffffff");
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes("skyfield.lineColor"),
      ),
    ).toStrictEqual([
      ["The skyfield ignored skyfield.lineColor, whose value does not parse"],
    ]);
  });

  it("says when the API reduced a field of view that would put the pole on screen", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    serveGraphqlApi(
      caelundasApi.query(SkyfieldDocument, ({ variables }) =>
        HttpResponse.json({
          data: {
            skyfield: {
              measurements: {
                bottomAltitudeDegrees: 0,
                fieldOfViewClamped: true,
                fieldOfViewLimitDegrees: 60,
                periodSeconds: 600,
                poleDistanceAboveScreen: 0,
                realTimeMultiple: 1,
                segmentsDrawn: 0,
                starsDrawn: 0,
                starsInCatalog: 0,
                svgLength: 5,
                topAltitudeDegrees: 60,
                verticalFieldOfViewDegrees: variables.input.height,
              },
              sky: createBareSky(0),
            },
          },
        }),
      ),
    );
    await renderSky({ "skyfield.vFov": 90 });

    await waitFor(() => {
      expect(warn).toHaveBeenCalledWith(
        "The skyfield's field of view was reduced to 60.0 degrees to keep the pole off screen",
      );
    });
  });

  it("stands still when the page asks for reduced motion", async () => {
    const api = serveCalendarApi();

    vi.spyOn(globalThis, "matchMedia").mockImplementation(
      (query) =>
        ({
          addEventListener: () => {},
          matches: true,
          media: query,
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
    await renderSky({});

    expect(api.requests.skyfield[0]?.still).toBe(true);
  });

  it("stands still in the Skyfield layout and forwards the shared filter, date, pie, and stars overlays", async () => {
    const api = serveCalendarApi();

    await renderSky({
      filter: {
        combinator: "and",
        id: "calendar-signs-filter",
        rules: [
          {
            id: "r1",
            operator: "is_any_of",
            path: ["tag:sign"],
            type: "rule",
            value: ["sign_transit_full"],
          },
        ],
        type: "group",
      },
      layout: "skyfield",
      "layout.date": "2026-12-18",
      "skyfield.signPie": true,
      "skyfield.stars": false,
    });

    expect(api.requests.skyfield[0]).toMatchObject({
      aspects: ["none"],
      fullDome: true,
      showStars: false,
      signPie: true,
      signs: [
        "aries",
        "taurus",
        "gemini",
        "cancer",
        "leo",
        "virgo",
        "libra",
        "scorpio",
        "sagittarius",
        "capricorn",
        "aquarius",
        "pisces",
      ],
      still: true,
      time: "2026-12-18T00:00:00.000Z",
    });

    // Without a filter, Skyfield draws the full almanac (all 20 bodies, all 12 signs, Wheel of the Year)
    const defaultApi = serveCalendarApi();

    await renderSky({
      layout: "skyfield",
    });

    expect(defaultApi.requests.skyfield[0]).toMatchObject({
      aspects: ["none"],
      fullDome: true,
      wheel: ["quarters", "eighths", "helios"],
    });
  });

  it("asks again for a focus only when it adds a plotted body", async () => {
    const api = serveCalendarApi();
    const filter = {
      rules: [
        {
          field: "tags",
          operator: "contains_any_of",
          type: "rule",
          value: ["aspect_major_square"],
        },
      ],
      type: "group",
    };

    router.search = { filter, layout: "skyfield" };
    router.previous = undefined;

    const { rerender, result } = renderHook(() => useSkyfield());

    await waitFor(() => {
      expect(result.current.sky).toBeDefined();
    });

    router.search = {
      filter,
      layout: "skyfield",
      "skyfield.focus": "sky:whole",
    };
    rerender();
    router.search = {
      filter,
      layout: "skyfield",
      "skyfield.focus": "body:mars",
    };
    rerender();

    await waitFor(() => {
      expect(api.requests.skyfield).toHaveLength(2);
    });

    expect(api.requests.skyfield[1]?.bodies).toContain("mars");
  });

  it("asks for the bodies of a focused aspect whose event has ended", async () => {
    const api = serveCalendarApi();

    await renderSky({
      filter: {
        rules: [
          {
            field: "tags",
            operator: "contains_any_of",
            type: "rule",
            value: ["aspect_major_square"],
          },
        ],
        type: "group",
      },
      layout: "skyfield",
      "layout.date": "2026-12-18",
      "skyfield.focus": "aspect:trine:mars:venus",
    });

    expect(api.requests.skyfield[0]?.bodies).toStrictEqual(
      expect.arrayContaining(["mars", "venus"]),
    );
  });

  it("publishes skyfield bodies and constellations metadata and ignores skyfield=off in Skyfield layout", async () => {
    serveGraphqlApi(
      caelundasApi.query(SkyfieldDocument, () =>
        HttpResponse.json({
          data: {
            skyfield: {
              bodies: [
                {
                  color: "#ffd166",
                  declinationDegrees: -23,
                  eclipticLongitudeDegrees: 270,
                  glyph: "☉\uFE0E",
                  name: "Sun",
                  radius: 7,
                  rightAscensionHours: 18,
                  signDegrees: 0,
                  signName: "Capricorn",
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
                svgLength: 5,
                topAltitudeDegrees: 90,
                verticalFieldOfViewDegrees: 90,
              },
              sky: createBareSky(0),
            },
          },
        }),
      ),
    );

    const sky = await renderSky({
      layout: "skyfield",
      skyfield: "off",
    });

    expect(sky.bodies).toMatchObject([{ slug: "sun" }]);
  });

  it("sets nothing when the page has gone before the API answers", async () => {
    const api = serveCalendarApi();

    router.search = {};

    const { unmount } = renderHook(() => useSkyfield());

    unmount();
    await waitFor(() => {
      expect(api.requests.skyfield).toHaveLength(1);
    });
    await new Promise((resolve) => {
      setTimeout(resolve, 50);
    });

    expect(api.requests.skyfield).toHaveLength(1);
  });

  it("writes every setting of the backdrop, the size of the window and the pose", async () => {
    const api = serveCalendarApi();

    await renderSky({});

    expect(api.requests.skyfield[0]).toStrictEqual({
      backgroundBottomColor: "#0d1533",
      backgroundTopColor: "#04060f",
      bottomAltitudeDegrees: 0,
      boundaries: false,
      boundaryColor: "#ffffff",
      boundaryOpacity: 0.24,
      boundaryWidth: 0.8,
      constellations: ["all"],
      debug: false,
      ecliptic: true,
      eclipticColor: "#ffffff",
      eclipticOpacity: 0.12,
      eclipticWidth: 1,
      faintestMagnitude: 6.5,
      height: window.innerHeight,
      latitudeDegrees: 90,
      lineColor: "#ffffff",
      lineOpacity: 0.24,
      lines: true,
      lineWidth: 0.8,
      longitudeDegrees: -74,
      pixelsPerSecond: 3,
      starScale: 1,
      still: false,
      verticalFieldOfViewDegrees: 90,
      width: window.innerWidth,
    });
  });

  it("names the figures the link asks for, among words and constellations it knows", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const api = serveCalendarApi();

    await renderSky({
      "skyfield.constellations": "all,zodiac,ursa_major,corona_borealis",
    });

    expect(api.requests.skyfield[0]?.constellations).toStrictEqual([
      "all",
      "zodiac",
      "ursa_major",
      "corona_borealis",
    ]);
    expect(warn).not.toHaveBeenCalled();
  });

  it("says nothing of a field of view cut by no more than the pole's own degree", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    serveGraphqlApi(
      caelundasApi.query(SkyfieldDocument, () =>
        HttpResponse.json({
          data: {
            skyfield: {
              measurements: {
                bottomAltitudeDegrees: 0,
                fieldOfViewClamped: true,
                fieldOfViewLimitDegrees: 89,
                periodSeconds: 600,
                poleDistanceAboveScreen: 0,
                realTimeMultiple: 1,
                segmentsDrawn: 0,
                starsDrawn: 0,
                starsInCatalog: 0,
                svgLength: 5,
                topAltitudeDegrees: 60,
                verticalFieldOfViewDegrees: 89,
              },
              sky: createBareSky(0),
            },
          },
        }),
      ),
    );
    await renderSky({ "skyfield.vFov": 90 });

    expect(warn).not.toHaveBeenCalled();
  });

  it("pre-fetches lightweight lookahead playback keyframes without replacing the drawn sky", async () => {
    const requestedInputs: {
      showStars?: boolean | null | undefined;
      sky?: boolean | null | undefined;
      time?: null | string | undefined;
    }[] = [];

    serveGraphqlApi(
      caelundasApi.query(SkyfieldDocument, ({ variables }) => {
        requestedInputs.push({
          showStars: variables.input.showStars,
          sky: variables.includeSky,
          time: variables.input.time,
        });

        return HttpResponse.json({
          data: {
            skyfield: {
              bodies: [
                {
                  color: "#ffd166",
                  declinationDegrees: -22,
                  eclipticLongitudeDegrees: 248,
                  glyph: "☉",
                  name: "Sun",
                  radius: 7,
                  rightAscensionHours: 16.5,
                  signDegrees: 8,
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
                svgLength: 5,
                topAltitudeDegrees: 90,
                verticalFieldOfViewDegrees: 90,
              },
              // The hour asked for shows as the sky's turn.
              sky: createBareSky(
                new Date(variables.input.time ?? 0).getUTCHours(),
              ),
            },
          },
        });
      }),
    );

    setSkyfieldPlaybackRange(
      Date.parse("2026-12-01T00:00:00.000Z"),
      Date.parse("2026-12-05T00:00:00.000Z"),
    );
    router.search = { layout: "skyfield" };
    router.previous = undefined;

    const { result } = renderHook(() => useSkyfield());

    await waitFor(() => {
      expect(result.current.sky?.input.time).toBe("2026-12-01T00:00:00.000Z");
    });

    act(() => {
      toggleSkyfieldPlayback();
    });

    await waitFor(() => {
      expect(requestedInputs.length).toBeGreaterThanOrEqual(5);
    });

    expect(requestedInputs[1]?.showStars).toBe(false);
    expect(requestedInputs[1]?.sky).not.toBe(true);
    expect(result.current.sky?.input.time).toBe("2026-12-01T00:00:00.000Z");

    act(() => {
      advanceSkyfieldPlayback(0.5);
      toggleSkyfieldPlayback();
    });

    await waitFor(() => {
      expect(result.current.sky?.sky.localSiderealDegrees).toBe(12);
    });
  });
});
