import { act, renderHook, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  caelundasApi,
  serveCaelundasApi,
} from "../../../../../testing/api/caelundas-api";
import {
  createQueryWrapper,
  createTestQueryClient,
} from "../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import {
  createBareSky,
  SKY_ATTRIBUTES,
  SKY_EVENTS,
} from "../../../../../testing/calendar/calendar-api/calendar-sky";
import { dateRule, filterRule } from "../../../../../testing/event-filters";
import { SkyfieldDocument } from "../../../../graphql/generated/operations";
import { PAGE_KEY } from "../../../calendar-page/calendar-page-query.constants";
import { useSkyfieldPlayback } from "../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";

import { useSkyfield } from "./use-skyfield";

import type { SkyfieldCommitted } from "./use-skyfield.types";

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

  const { result } = renderHook(() => useSkyfield(), {
    wrapper: createQueryWrapper(),
  });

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

    const { result } = renderHook(() => useSkyfield(), {
      wrapper: createQueryWrapper(),
    });

    const { options } = result.current;

    expect(result.current).toStrictEqual({ options, sky: undefined });
    expect(options).toMatchObject({ interactive: false, off: true });
  });

  it("asks the API for the sky the link describes, and answers the options with it", async () => {
    const api = serveCalendarApi();

    const sky = await renderSky({
      "skyfield.lon": 10,
      "skyfield.pixelsPerSecond": 9,
    });

    expect(sky.sky).toStrictEqual(createBareSky(sky.sky.localSiderealDegrees));
    expect(api.requests.skyfield).toHaveLength(1);
    expect(api.requests.skyfield[0]).toMatchObject({
      constellations: ["all"],
      longitudeDegrees: -74,
    });
  });

  it("does not ask for the sky again when only its look or view changes", async () => {
    const api = serveCalendarApi();

    router.search = {};
    router.previous = undefined;

    const { rerender, result } = renderHook(() => useSkyfield(), {
      wrapper: createQueryWrapper(),
    });

    await waitFor(() => {
      expect(result.current.sky).toBeDefined();
    });

    router.search = {
      "skyfield.boundaries": true,
      "skyfield.lineColor": "#ff0000",
      "skyfield.lon": 60,
      "skyfield.opacity": 0.3,
    };
    rerender();

    expect(result.current.options).toMatchObject({
      boundaries: true,
      lineColor: "#ff0000",
      longitudeDegrees: 60,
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

    const { result } = renderHook(() => useSkyfield(), {
      wrapper: createQueryWrapper(),
    });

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

    const { result } = renderHook(() => useSkyfield(), {
      wrapper: createQueryWrapper(),
    });

    expect(result.current.options.lineColor).toBe("#ffffff");
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes("skyfield.lineColor"),
      ),
    ).toStrictEqual([
      ["The skyfield ignored skyfield.lineColor, whose value does not parse"],
    ]);
  });

  it("forwards the shared filter, date, pie, and stars overlays in the Skyfield layout", async () => {
    const api = serveCalendarApi();

    await renderSky({
      filtering: {
        rules: [
          filterRule("sign-portion", "IS", ["sign-portion-whole-sign"]),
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

  it("keeps the last sky until the bodies of a new filter that names none are read", async () => {
    const api = serveCalendarApi({
      attributes: SKY_ATTRIBUTES,
      events: SKY_EVENTS,
    });
    const client = createTestQueryClient();
    const days = dateRule("2026-03-04", "2026-03-05");

    client.setQueryData([PAGE_KEY, "month"], "a page");
    router.search = {
      filtering: {
        rules: [days, filterRule("event-type", "IS", ["event-type-aspect"])],
      },
    };
    router.previous = undefined;

    const { rerender } = renderHook(() => useSkyfield(), {
      wrapper: createQueryWrapper(client),
    });
    const findAskedBodies = (): unknown[] =>
      api.requests.skyfield.map(({ bodies }) => bodies);

    await waitFor(() => {
      expect(findAskedBodies()).toStrictEqual([["none"], ["mars", "venus"]]);
    });

    router.search = {
      filtering: {
        rules: [
          days,
          filterRule("simple-aspect", "IS", ["simple-aspect-trine"]),
        ],
      },
      "skyfield.maxMag": 4,
    };
    rerender();

    // Never for no bodies in between, which would swing the view to the Sun.
    await waitFor(() => {
      expect(findAskedBodies()).toStrictEqual([
        ["none"],
        ["mars", "venus"],
        ["mars", "venus"],
      ]);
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

    const { rerender, result } = renderHook(() => useSkyfield(), {
      wrapper: createQueryWrapper(),
    });

    await release(1);
    await waitFor(() => {
      expect(result.current.sky?.interactive).toBe(false);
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

    expect(result.current.sky?.interactive).toBe(false);
  });

  it.each([
    ["the Sun, with none plotted", [], 247.07],
    ["the Sun, wherever it is listed", ["mars", "sun"], 247.07],
    ["the first body, without the Sun", ["mars", "venus"], 150],
  ])("opens the backdrop on %s", async (_case, slugs, ascension) => {
    serveCaelundasApi(
      caelundasApi.query(SkyfieldDocument, () =>
        HttpResponse.json({
          data: {
            skyfield: {
              bodies: slugs.map((slug) => ({
                color: "#ffffff",
                declinationDegrees: 0,
                eclipticLongitudeDegrees: 0,
                glyph: "",
                name: slug,
                radius: 7,
                rightAscensionHours: 10,
                signDegrees: 0,
                signName: "Leo",
                slug,
              })),
              sky: createBareSky(0),
            },
          },
        }),
      ),
    );

    const sky = await renderSky({
      filtering: { rules: [dateRule("2026-12-01", "2026-12-31")] },
      "skyfield.lon": 10,
    });

    // Straight below the pole, the middle of the backdrop is half a turn from hour 0.
    expect(sky.sky.localSiderealDegrees).toBeCloseTo(ascension - 180, 1);
  });

  it("draws the backdrop on the first day of the filter, with its bodies", async () => {
    const api = serveCalendarApi();

    await renderSky({
      filtering: {
        rules: [
          filterRule("body", "IS", ["body-mars"]),
          dateRule("2026-11-29", "2027-01-02"),
        ],
      },
      layout: "calendar-month",
    });

    expect(api.requests.skyfield[0]).toMatchObject({
      bodies: ["mars"],
      time: "2026-12-01T00:00:00.000Z",
    });
  });

  it("asks again for a focus only when it adds a plotted body", async () => {
    const api = serveCalendarApi();
    const filtering = {
      rules: [filterRule("aspect", "IS", ["simple-aspect-square"])],
    };

    router.search = { filtering, layout: "skyfield" };
    router.previous = undefined;

    const { rerender, result } = renderHook(() => useSkyfield(), {
      wrapper: createQueryWrapper(),
    });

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

    const { unmount } = renderHook(() => useSkyfield(), {
      wrapper: createQueryWrapper(),
    });

    unmount();
    await waitFor(() => {
      expect(api.requests.skyfield).toHaveLength(1);
    });
    await new Promise((resolve) => {
      setTimeout(resolve, 50);
    });

    expect(api.requests.skyfield).toHaveLength(1);
  });

  it("asks for the data of the default sky", async () => {
    const api = serveCalendarApi();

    await renderSky({});

    expect(api.requests.skyfield[0]).toMatchObject({
      constellations: ["all"],
      faintestMagnitude: 6.5,
      longitudeDegrees: -74,
      showStars: true,
      signPie: false,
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

    const { result } = renderHook(() => useSkyfield(), {
      wrapper: createQueryWrapper(),
    });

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
