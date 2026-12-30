import { act, renderHook, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  caelundasApi,
  serveCaelundasApi,
} from "../../../../../testing/api/caelundas-api";
import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { createBareSky } from "../../../../../testing/calendar/calendar-api/calendar-sky";
import { dateRule, filterRule } from "../../../../../testing/event-filters";
import { SkyfieldDocument } from "../../../../graphql/generated/operations";
import { useSkyfieldPlayback } from "../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldGeometry } from "../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";

import { useSkyfield } from "./use-skyfield";

import type { SkyfieldCommitted } from "./use-skyfield.types";

const { computeSiderealDegrees } = renderHook(() => useSkyfieldGeometry())
  .result.current;
const {
  advanceSkyfieldPlayback,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  toggleSkyfieldPlayback,
} = renderHook(() => useSkyfieldPlayback()).result.current;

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

const chosen = vi.hoisted(() => ({ overrides: {} }));

// The link has no key for the projection yet, so the reader is given it.
vi.mock(
  import("../use-skyfield-overrides/use-skyfield-overrides"),
  async (importOriginal) => {
    const { useSkyfieldOverrides } = await importOriginal();

    return {
      useSkyfieldOverrides: () => {
        const { readSkyfieldOverrides } = useSkyfieldOverrides();

        return {
          readSkyfieldOverrides: (search) => ({
            ...readSkyfieldOverrides(search),
            ...chosen.overrides,
          }),
        };
      },
    };
  },
);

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
    chosen.overrides = {};
    setSkyfieldPlaybackRange(0, 0);
    resetSkyfieldPlayback();
    vi.restoreAllMocks();
  });

  it("returns its result", () => {
    serveCalendarApi();
    router.search = { skyfield: "off" };

    const { result } = renderHook(() => useSkyfield());

    const { options } = result.current;

    expect(result.current).toStrictEqual({ options, sky: undefined });
    expect(options).toMatchObject({ interactive: false, off: true });
  });

  it("draws nothing for a latitude the northern view cannot show", () => {
    const api = serveCalendarApi();
    router.search = { "skyfield.lat": 0 };

    const { result } = renderHook(() => useSkyfield());

    expect(result.current.sky).toBeUndefined();
    expect(api.requests.skyfield).toHaveLength(0);
  });

  it("draws a cylindrical map whatever the latitude", async () => {
    chosen.overrides = { projection: "mercator" };
    serveCalendarApi();

    await expect(renderSky({ "skyfield.lat": 0 })).resolves.toMatchObject({
      interactive: false,
    });
  });

  it("draws the sky for a southern latitude", async () => {
    serveCalendarApi();

    await expect(
      renderSky({ "skyfield.lat": -40, "skyfield.vFov": 30 }),
    ).resolves.toMatchObject({ interactive: false });
  });

  it("asks the API for the sky the link describes, and answers the options with it", async () => {
    const api = serveCalendarApi();

    const sky = await renderSky({
      "skyfield.lon": 10,
      "skyfield.pixelsPerSecond": 9,
    });

    expect(sky.sky).toStrictEqual(createBareSky(0));
    expect(api.requests.skyfield).toHaveLength(1);
    expect(api.requests.skyfield[0]).toMatchObject({
      constellations: ["all"],
      longitudeDegrees: 10,
    });
  });

  it("does not ask for the sky again when only its look or view changes", async () => {
    const api = serveCalendarApi();

    router.search = {};
    router.previous = undefined;

    const { rerender, result } = renderHook(() => useSkyfield());

    await waitFor(() => {
      expect(result.current.sky).toBeDefined();
    });

    router.search = {
      "skyfield.boundaries": true,
      "skyfield.lat": 60,
      "skyfield.lineColor": "#ff0000",
      "skyfield.opacity": 0.3,
    };
    rerender();

    expect(result.current.options).toMatchObject({
      boundaries: true,
      latitudeDegrees: 60,
      lineColor: "#ff0000",
    });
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

  it("warns once of a line style it cannot read, and draws the default", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    serveCalendarApi();
    router.search = { "skyfield.lineColor": "pink" };
    router.previous = undefined;

    const { result } = renderHook(() => useSkyfield());

    expect(result.current.options.lineColor).toBe("#ffffff");
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes("skyfield.lineColor"),
      ),
    ).toStrictEqual([
      ["The skyfield ignored skyfield.lineColor, whose value does not parse"],
    ]);
  });

  it.each([
    ["the pole's own degree", {}, undefined],
    [
      "a pole on screen",
      { "skyfield.lat": 40, "skyfield.vFov": 90 },
      "The skyfield's field of view was reduced to 39.0 degrees to keep the pole off screen",
    ],
    [
      "a pole on screen from a southern latitude",
      { "skyfield.lat": -40, "skyfield.vFov": 90 },
      "The skyfield's field of view was reduced to 39.0 degrees to keep the pole off screen",
    ],
    [
      "a sky turned off",
      { skyfield: "off", "skyfield.lat": 40, "skyfield.vFov": 90 },
      undefined,
    ],
    [
      "the Skyfield layout",
      { layout: "skyfield", "skyfield.lat": 40, "skyfield.vFov": 90 },
      undefined,
    ],
  ])(
    "warns of a cut field of view only where one shows: %s",
    (_case, search, message) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

      serveCalendarApi();
      router.search = search;
      router.previous = undefined;
      renderHook(() => useSkyfield());

      expect(warn.mock.calls.flat()).toStrictEqual(
        message === undefined ? [] : [message],
      );
    },
  );

  it("forwards the shared filter, date, pie, and stars overlays in the Skyfield layout", async () => {
    const api = serveCalendarApi();

    await renderSky({
      filtering: {
        rules: [
          filterRule("sign-portion", "IS", ["sign-portion-whole"]),
          dateRule("2026-12-18"),
        ],
      },
      layout: "skyfield",
      "skyfield.signPie": true,
      "skyfield.stars": false,
    });

    expect(api.requests.skyfield[0]).toMatchObject({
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
      time: "2026-12-18T00:00:00.000Z",
    });

    // Without a filter, Skyfield draws the full almanac (all 20 bodies, all 12 signs, Wheel of the Year)
    const defaultApi = serveCalendarApi();

    await renderSky({
      layout: "skyfield",
    });

    expect(defaultApi.requests.skyfield[0]).toMatchObject({
      wheel: ["quarters", "eighths", "helios"],
    });
  });

  it("draws the last sky in the other layout at once, until its own arrives", async () => {
    const releases: (() => void)[] = [];

    serveCaelundasApi(
      caelundasApi.query(SkyfieldDocument, async ({ variables }) => {
        await new Promise<void>((resolve) => {
          releases.push(resolve);
        });

        return HttpResponse.json({
          data: {
            skyfield: {
              bodies: [],
              constellations: [],
              namedStars: [],
              sky: createBareSky(variables.includeDetails ? 356 : 120, {
                selectedConstellations: ["Leo"],
              }),
            },
          },
        });
      }),
    );
    const release = async (count: number): Promise<void> => {
      await waitFor(() => {
        expect(releases).toHaveLength(count);
      });
      releases.at(-1)?.();
    };

    router.search = {};
    router.previous = undefined;

    const { rerender, result } = renderHook(() => useSkyfield());

    await release(1);
    await waitFor(() => {
      expect(result.current.sky?.sky.localSiderealDegrees).toBe(120);
    });

    router.search = {
      filtering: {
        rules: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-12-01", "2026-12-01"],
          },
        ],
      },
      layout: "skyfield",
    };
    rerender();

    // Before the API answers, at the angle it will answer.
    expect(result.current.sky).toMatchObject({
      interactive: true,
      sky: { selectedConstellations: ["Leo"] },
    });
    expect(result.current.sky?.sky.localSiderealDegrees).toBeCloseTo(355.87, 1);

    await release(2);
    await waitFor(() => {
      expect(result.current.sky?.sky.localSiderealDegrees).toBe(356);
    });

    router.search = {};
    rerender();

    expect(result.current.sky?.interactive).toBe(false);

    await release(3);
    await waitFor(() => {
      expect(result.current.sky?.sky.localSiderealDegrees).toBe(120);
    });
  });

  it("turns a long drawn backdrop to now when the Skyfield layout is left before its sky arrives", async () => {
    let asked = 0;

    serveCaelundasApi(
      caelundasApi.query(SkyfieldDocument, async () => {
        asked += 1;

        // Only the first sky ever arrives.
        if (asked > 1) {
          await new Promise(() => {});
        }

        return HttpResponse.json({
          data: { skyfield: { sky: createBareSky(120) } },
        });
      }),
    );
    router.search = {};
    router.previous = undefined;

    const { rerender, result } = renderHook(() => useSkyfield());

    await waitFor(() => {
      expect(result.current.sky?.sky.localSiderealDegrees).toBe(120);
    });

    vi.spyOn(Date, "now").mockReturnValue(Date.UTC(2026, 11, 1));
    router.search = { layout: "skyfield" };
    rerender();
    router.search = {};
    rerender();

    expect(result.current.sky?.interactive).toBe(false);
    expect(result.current.sky?.sky.localSiderealDegrees).toBeCloseTo(
      computeSiderealDegrees(
        Date.UTC(2026, 11, 1),
        result.current.options.longitudeDegrees,
      ),
    );
  });

  it("asks again for a focus only when it adds a plotted body", async () => {
    const api = serveCalendarApi();
    const filtering = {
      rules: [filterRule("aspect", "IS", ["simple-aspect-square"])],
    };

    router.search = { filtering, layout: "skyfield" };
    router.previous = undefined;

    const { rerender, result } = renderHook(() => useSkyfield());

    await waitFor(() => {
      expect(result.current.sky).toBeDefined();
    });

    router.search = {
      filtering,
      layout: "skyfield",
      "skyfield.focus": "sky:whole",
    };
    rerender();
    router.search = {
      filtering,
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
      filtering: {
        rules: [
          filterRule("aspect", "IS", ["simple-aspect-square"]),
          dateRule("2026-12-18"),
        ],
      },
      layout: "skyfield",
      "skyfield.focus": "aspect:trine:mars:venus",
    });

    expect(api.requests.skyfield[0]?.bodies).toStrictEqual(
      expect.arrayContaining(["mars", "venus"]),
    );
  });

  it("publishes skyfield bodies and constellations metadata and ignores skyfield=off in Skyfield layout", async () => {
    serveCaelundasApi(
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

  it("asks for nothing but the data of the default sky", async () => {
    const api = serveCalendarApi();

    await renderSky({});

    expect(api.requests.skyfield[0]).toStrictEqual({
      constellations: ["all"],
      faintestMagnitude: 6.5,
      longitudeDegrees: -74,
      showStars: true,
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

  it("pre-fetches lightweight lookahead playback keyframes without replacing the drawn sky", async () => {
    const requestedInputs: {
      showStars?: boolean | null | undefined;
      sky?: boolean | null | undefined;
      time?: null | string | undefined;
    }[] = [];

    serveCaelundasApi(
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
      expect(result.current.sky?.sky.localSiderealDegrees).toBe(0);
    });

    act(() => {
      toggleSkyfieldPlayback();
    });

    await waitFor(() => {
      expect(requestedInputs.length).toBeGreaterThanOrEqual(5);
    });

    expect(requestedInputs[1]?.showStars).toBe(false);
    expect(requestedInputs[1]?.sky).not.toBe(true);
    expect(result.current.sky?.sky.localSiderealDegrees).toBe(0);

    act(() => {
      advanceSkyfieldPlayback(0.5);
      toggleSkyfieldPlayback();
    });

    await waitFor(() => {
      expect(result.current.sky?.sky.localSiderealDegrees).toBe(12);
    });
  });
});
