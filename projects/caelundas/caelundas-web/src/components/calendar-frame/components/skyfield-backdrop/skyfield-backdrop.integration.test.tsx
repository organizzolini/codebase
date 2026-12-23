import { act, cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../testing/browser/recording-context";
import { setReducedMotion } from "../../../../../testing/browser/viewport";
import { readServedApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { createBareSky } from "../../../../../testing/calendar/calendar-api/calendar-sky";
import { renderCalendarRoute } from "../../../../../testing/render-route";
import { getRouter } from "../../../../router";
import { Layouts } from "../../../layouts/layouts";
import { CalendarFrame } from "../../calendar-frame";

import { getSkyfieldDrawing } from "./hooks/use-skyfield-overrides/skyfield-store.utilities";

import type {
  SkyfieldInput,
  SkyfieldQuery,
} from "../../../../graphql/generated/operations";
import type { SkyfieldDrawn } from "./hooks/use-skyfield-camera/use-skyfield-camera.types";

// The route helper renders under a bare root, so the backdrop the real root
// mounts is wrapped around the router's matches here.
vi.mock(import("../../../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return {
    ...original,
    getRouter: vi.fn<typeof original.getRouter>(() => {
      const router = original.getRouter();

      router.update({
        ...router.options,
        InnerWrap: ({ children }) => (
          <CalendarFrame className="contents">{children}</CalendarFrame>
        ),
      });

      return router;
    }),
  };
});

// Counts how often the page renders the calendar, to show a change to the
// sky's keys leaves it alone.
vi.mock(import("../../../layouts/layouts"), async (importOriginal) => {
  const original = await importOriginal();

  return {
    ...original,
    Layouts: vi.fn<typeof original.Layouts>(original.Layouts),
  };
});

// Each test renders the whole route; a loaded continuous integration runner
// took 5 to 7 seconds for the slowest of them, past the default 5, so the limit
// follows the other integration suites'.
vi.setConfig({ testTimeout: 30_000 });

const WINDOW_SIZE = {
  innerHeight: globalThis.innerHeight,
  innerWidth: globalThis.innerWidth,
};

/**
 * The sky the page asked the API for last, once the first has arrived.
 */
async function findRequest(link: string): Promise<SkyfieldInput> {
  await renderCalendarRoute(link);
  const api = readServedApi();

  await findSky();

  const [request] = api.requests.skyfield;

  if (request === undefined) {
    throw new Error("The page asked for no sky");
  }

  return request;
}

/**
 * The drawing on the backdrop's canvas once the API has answered the sky.
 */
async function findSky(): Promise<SkyfieldDrawn> {
  return waitFor(() => {
    const canvas = screen
      .getByTestId("skyfield-backdrop")
      .querySelector("canvas");
    const drawing = getSkyfieldDrawing();

    if (canvas === null || drawing === undefined) {
      throw new Error("The backdrop holds no sky yet");
    }

    return drawing;
  });
}

/** The sidereal angle of the sky on the backdrop. */
function readSidereal(): number | undefined {
  return getSkyfieldDrawing()?.scene.sky.localSiderealDegrees;
}

/** The size the backdrop is drawn at. */
function readViewport(): undefined | { height: number; width: number } {
  return getSkyfieldDrawing()?.frame.viewport;
}

/** A sky turned by the observer's latitude, to tell one answer from the next. */
function turnByLatitude(input: SkyfieldInput): SkyfieldQuery["skyfield"] {
  return {
    measurements: {
      bottomAltitudeDegrees: 0,
      fieldOfViewClamped: false,
      fieldOfViewLimitDegrees: 89,
      periodSeconds: 600,
      poleDistanceAboveScreen: 0,
      realTimeMultiple: 1,
      segmentsDrawn: 0,
      starsDrawn: 0,
      starsInCatalog: 0,
      svgLength: 0,
      topAltitudeDegrees: 90,
      verticalFieldOfViewDegrees: 90,
    },
    sky: createBareSky(input.latitudeDegrees ?? 0),
  };
}

describe("skyfield backdrop", () => {
  beforeEach(() => {
    installRecordingContext();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    Object.assign(globalThis, WINDOW_SIZE);
  });

  it("sits behind the page, out of reach of the pointer and of readers", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01");

    const drawing = await findSky();
    const backdrop = screen.getByTestId("skyfield-backdrop");

    expect(backdrop.getAttribute("aria-hidden")).toBe("true");
    expect(backdrop.className).toContain("pointer-events-none");
    expect(backdrop.className).toContain("fixed");
    expect(drawing.frame.viewport).toStrictEqual({
      height: window.innerHeight,
      width: window.innerWidth,
    });
    await expect(
      screen.findByRole("grid", { name: "March 2026" }),
    ).resolves.toBeDefined();
  });

  it("asks for the sky the defaults describe, the size of the window", async () => {
    await expect(
      findRequest("/?layout.date=2026-03-01"),
    ).resolves.toStrictEqual({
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

  it("asks for the speed, the magnitude, the observer and the scale the link sets", async () => {
    await expect(
      findRequest(
        "/?layout.date=2026-03-01&skyfield.pixelsPerSecond=12&skyfield.maxMag=3&skyfield.lat=60&skyfield.lon=10&skyfield.starScale=2&skyfield.vFov=45&skyfield.altBottom=-10",
      ),
    ).resolves.toMatchObject({
      bottomAltitudeDegrees: -10,
      faintestMagnitude: 3,
      latitudeDegrees: 60,
      longitudeDegrees: 10,
      pixelsPerSecond: 12,
      starScale: 2,
      verticalFieldOfViewDegrees: 45,
    });
  });

  it("still reads the observer from a link that spells the keys sky", async () => {
    await expect(
      findRequest("/?layout.date=2026-03-01&sky.lat=60&sky.lon=10"),
    ).resolves.toMatchObject({ latitudeDegrees: 60, longitudeDegrees: 10 });
  });

  it("asks for the figures the link names, and none for an empty list", async () => {
    await expect(
      findRequest(
        "/?layout.date=2026-03-01&skyfield.constellations=ursa_major,leo",
      ),
    ).resolves.toMatchObject({ constellations: ["ursa_major", "leo"] });

    cleanup();

    await expect(
      findRequest("/?layout.date=2026-03-01&skyfield.constellations="),
    ).resolves.toMatchObject({ constellations: ["none"] });
  });

  it("asks for the figures and the ecliptic stroked as the link says", async () => {
    await expect(
      findRequest(
        "/?layout.date=2026-03-01&skyfield.ecliptic=false&skyfield.lineColor=%23ff8800&skyfield.lineOpacity=0.5&skyfield.lineWidth=2",
      ),
    ).resolves.toMatchObject({
      ecliptic: false,
      lineColor: "#ff8800",
      lineOpacity: 0.5,
      lineWidth: 2,
    });
  });

  it("asks for the constellation boundaries and lines the link sets", async () => {
    await expect(
      findRequest(
        "/?layout.date=2026-03-01&skyfield.lines=false&skyfield.boundaries=true&skyfield.boundaryColor=%23ff8800&skyfield.boundaryOpacity=0.4&skyfield.boundaryWidth=2",
      ),
    ).resolves.toMatchObject({
      boundaries: true,
      boundaryColor: "#ff8800",
      boundaryOpacity: 0.4,
      boundaryWidth: 2,
      lines: false,
    });
  });

  it("asks for the tuning view when told to", async () => {
    await expect(
      findRequest("/?layout.date=2026-03-01&skyfield.debug=true"),
    ).resolves.toMatchObject({ debug: true });
  });

  it("falls back to the defaults for values that do not parse", async () => {
    const normal = await findRequest("/?layout.date=2026-03-01");

    cleanup();

    await expect(
      findRequest(
        "/?layout.date=2026-03-01&skyfield.maxMag=banana&skyfield.lat=999&skyfield.debug=yes&skyfield.vFov=-4&skyfield.lon=east&skyfield.starScale=0&skyfield.altBottom=up&skyfield.pixelsPerSecond=fast",
      ),
    ).resolves.toStrictEqual(normal);
  });

  it("asks for the background gradient in the colors of the link", async () => {
    await expect(
      findRequest(
        "/?layout.date=2026-03-01&skyfield.top=ff0000&skyfield.bottom=%2300f",
      ),
    ).resolves.toMatchObject({
      backgroundBottomColor: "#0000ff",
      backgroundTopColor: "#ff0000",
    });
  });

  it("never sends a color of the link unless it is hexadecimal", async () => {
    await expect(
      findRequest(
        "/?layout.date=2026-03-01&skyfield.top=red%22/%3E%3Ci%3E&skyfield.bottom=%3Cb%3E",
      ),
    ).resolves.toMatchObject({
      backgroundBottomColor: "#0d1533",
      backgroundTopColor: "#04060f",
    });
  });

  it("draws the sky the API answers", async () => {
    await renderCalendarRoute(
      "/?layout.date=2026-03-01&skyfield.lat=60&skyfield.lon=10",
      {
        api: {
          skyfield: turnByLatitude,
        },
      },
    );

    await expect(findSky()).resolves.toMatchObject({
      background: "linear-gradient(#04060f, #0d1533)",
      drift: true,
      scene: { sky: createBareSky(60) },
    });
  });

  it("asks for a new sky when the link changes while the page is open", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01", {
      api: { skyfield: turnByLatitude },
    });
    const api = readServedApi();

    await findSky();

    expect(readSidereal()).toBe(90);

    const router = vi.mocked(getRouter).mock.results.at(-1)?.value as
      | ReturnType<typeof getRouter>
      | undefined;

    await act(async () => {
      await router?.navigate({
        search: (previous: Record<string, unknown>) => ({
          ...previous,
          "skyfield.lat": 60,
        }),
        to: "/",
      });
    });

    await waitFor(() => {
      expect(readSidereal()).toBe(60);
    });

    expect(api.requests.skyfield.at(-1)).toMatchObject({
      latitudeDegrees: 60,
    });
  });

  it("leaves the calendar alone when only the sky's keys change", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01", {
      api: { skyfield: turnByLatitude },
    });
    await findSky();
    // The month's groups load after it draws, and registering them renders the layouts once more.
    await screen.findAllByTestId("calendar-group-pill");

    const router = vi.mocked(getRouter).mock.results.at(-1)?.value as
      | ReturnType<typeof getRouter>
      | undefined;
    const rendered = vi.mocked(Layouts).mock.calls.length;

    await act(async () => {
      await router?.navigate({
        search: (previous: Record<string, unknown>) => ({
          ...previous,
          "skyfield.lat": 60,
        }),
        to: "/",
      });
    });

    await waitFor(() => {
      expect(readSidereal()).toBe(60);
    });

    expect(vi.mocked(Layouts)).toHaveBeenCalledTimes(rendered);
  });

  it("says nothing of the pole's own one-degree cut at the defaults", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    await renderCalendarRoute("/?layout.date=2026-03-01");
    await findSky();

    expect(warn).not.toHaveBeenCalledWith(
      expect.stringContaining("field of view was reduced"),
    );

    warn.mockRestore();
  });

  it("says when the API reduced a field of view that would put the pole on screen", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    await renderCalendarRoute(
      "/?layout.date=2026-03-01&skyfield.lat=40&skyfield.vFov=90",
      {
        api: {
          skyfield: (input) => ({
            measurements: {
              bottomAltitudeDegrees: 0,
              fieldOfViewClamped: true,
              fieldOfViewLimitDegrees: 50,
              periodSeconds: 600,
              poleDistanceAboveScreen: 0,
              realTimeMultiple: 1,
              segmentsDrawn: 0,
              starsDrawn: 0,
              starsInCatalog: 0,
              svgLength: 0,
              topAltitudeDegrees: 50,
              verticalFieldOfViewDegrees: 50,
            },
            sky: createBareSky(input.width),
          }),
        },
      },
    );
    await findSky();

    await waitFor(() => {
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining("field of view was reduced"),
      );
    });
    warn.mockRestore();
  });

  it("draws nothing, and asks for nothing, for skyfield=off", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01&skyfield=off");
    const api = readServedApi();

    await screen.findByRole("grid", { name: "March 2026" });

    expect(
      screen.getByTestId("skyfield-backdrop").querySelector("canvas"),
    ).toBeNull();
    expect(api.requests.skyfield).toHaveLength(0);
  });

  it("draws nothing, and asks for nothing, at a latitude of zero or below", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01&skyfield.lat=0");
    const api = readServedApi();

    await screen.findByRole("grid", { name: "March 2026" });

    expect(
      screen.getByTestId("skyfield-backdrop").querySelector("canvas"),
    ).toBeNull();
    expect(api.requests.skyfield).toHaveLength(0);
  });

  it("asks for a still sky when the page asks for reduced motion, and follows the setting", async () => {
    setReducedMotion(true);

    await renderCalendarRoute("/?layout.date=2026-03-01");
    const api = readServedApi();
    await expect(findSky()).resolves.toHaveProperty("drift", false);
    expect(api.requests.skyfield.at(-1)).toMatchObject({
      still: true,
    });

    act(() => {
      setReducedMotion(false);
    });

    await waitFor(() => {
      expect(getSkyfieldDrawing()?.drift).toBe(true);
    });

    act(() => {
      setReducedMotion(true);
    });

    await waitFor(() => {
      expect(getSkyfieldDrawing()?.drift).toBe(false);
    });
  });

  it("refits after the window is resized, once it settles", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01");
    const api = readServedApi();

    await findSky();
    const before = readViewport();
    const asked = api.requests.skyfield.length;

    vi.useFakeTimers();
    Object.assign(globalThis, { innerHeight: 600, innerWidth: 500 });
    act(() => {
      globalThis.dispatchEvent(new Event("resize"));
      vi.advanceTimersByTime(100);
    });

    expect(api.requests.skyfield).toHaveLength(asked);
    expect(readViewport()).toStrictEqual(before);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    vi.useRealTimers();

    await waitFor(() => {
      expect(readViewport()).toStrictEqual({ height: 600, width: 500 });
    });

    expect(api.requests.skyfield).toHaveLength(asked + 1);
  });
});
