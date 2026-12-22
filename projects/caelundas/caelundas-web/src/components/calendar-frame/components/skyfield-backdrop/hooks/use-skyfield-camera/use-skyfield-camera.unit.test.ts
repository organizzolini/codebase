import { act, renderHook } from "@testing-library/react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import {
  advanceSkyfieldPlayback,
  clearSkyfieldPlaybackKeyframes,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  storeSkyfieldPlaybackKeyframe,
  toggleSkyfieldPlayback,
} from "../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  publishLiveSkyfieldCamera,
  publishSkyfieldAlmanac,
} from "../use-skyfield-overrides/skyfield-store.utilities";
import { EMPTY_SKYFIELD_ALMANAC } from "../use-skyfield/skyfield.constants";

import { useSkyfieldCamera } from "./use-skyfield-camera";

// Test files share a module registry: empty it so this file's mocks reach
// modules already loaded.
vi.hoisted(() => {
  vi.resetModules();
});

const router = vi.hoisted(() => ({ search: {} }));

vi.mock(import("@tanstack/react-router"), () => ({
  useRouterState: ((options: {
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => unknown;
  }) => options.select({ location: { search: router.search } })) as never,
}));

function buildSvg(lst: number, sunX: number, moonX: number): string {
  return (
    `<svg viewBox="0 0 1000 800"><g data-skyfield-camera="" data-skyfield-scale="800">` +
    `<g data-skyfield-spin="" data-skyfield-lst="${String(lst)}">` +
    `<polyline data-body-a="sun" data-body-b="moon" points="${String(sunX)},100 ${String(moonX)},200"></polyline>` +
    `<polyline data-body-a="missing" data-body-b="moon" points="0,0 1,1"></polyline>` +
    `<g data-skyfield-upright="" data-body-a="sun" data-body-b="moon" data-x="0" data-y="0"></g>` +
    `<g data-skyfield-upright="" data-body="sun" data-x="${String(sunX)}" data-y="100"></g>` +
    `<g data-skyfield-upright="" data-body="moon" data-x="${String(moonX)}" data-y="200"></g>` +
    `<g data-skyfield-upright="" data-sign="aries" data-x="50" data-y="50"></g>` +
    `<g data-skyfield-upright=""></g>` +
    `</g></g></svg>`
  );
}

describe(useSkyfieldCamera, () => {
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    resetSkyfieldPlayback();
    clearSkyfieldPlaybackKeyframes();
    vi.restoreAllMocks();
  });

  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("returns its result", () => {
    router.search = { layout: "skyfield" };

    const { result } = renderHook(() => useSkyfieldCamera({ sky: undefined }));

    expect(result.current).toStrictEqual({
      contentRef: { current: null },
    });
  });

  it("applies transforms, animates bodies/aspects/sidereal across skies, handles live previews, and resets on exit", () => {
    let frameCallback: FrameRequestCallback | undefined;

    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((cb) => {
      frameCallback = cb;

      return 1;
    });
    vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});

    router.search = {
      layout: "skyfield",
      "skyfield.altBottom": 45,
      "skyfield.lon": -74,
      "skyfield.vFov": 225,
    };

    const container = document.createElement("div");

    container.innerHTML = buildSvg(120, 100, 200);

    const { rerender, result } = renderHook(
      ({ sky }: { sky: string | undefined }) => useSkyfieldCamera({ sky }),
      { initialProps: { sky: undefined as string | undefined } },
    );

    result.current.contentRef.current = container;
    rerender({ sky: container.innerHTML });

    expect(
      container
        .querySelector("[data-skyfield-camera]")
        ?.getAttribute("transform"),
    ).toBe("translate(500.00 400.00) scale(0.4000)");
    expect(
      container
        .querySelector("[data-skyfield-spin]")
        ?.getAttribute("transform"),
    ).toBe("rotate(-120.000)");

    // Live camera preview updates immediately
    act(() => {
      publishLiveSkyfieldCamera({
        altitudeDegrees: 60,
        longitudeDegrees: -64,
        zoom: 0.5,
      });
    });

    expect(
      container
        .querySelector("[data-skyfield-spin]")
        ?.getAttribute("transform"),
    ).toBe("rotate(-130.000)");

    // Swap SVG with moved bodies, a newly added planet, & new sidereal angle, then advance frames
    container.innerHTML = buildSvg(135, 160, 260).replace(
      "</g></g></svg>",
      '<g data-skyfield-upright="" data-body="mars" data-x="300" data-y="300"></g></g></g></svg>',
    );
    rerender({ sky: container.innerHTML });
    // Trigger a second sky update while animation loop is already running
    rerender({ sky: `${container.innerHTML} ` });

    let timestamp = performance.now();

    for (let step = 0; step < 80 && frameCallback !== undefined; step += 1) {
      const next = frameCallback;

      frameCallback = undefined;
      timestamp += 50;
      next(timestamp);
    }

    expect(
      container.querySelector('[data-body="sun"]')?.getAttribute("transform"),
    ).toContain("translate(160.0 100.0)");
    expect(container.querySelector("polyline")?.getAttribute("points")).toBe(
      "160.0,100.0 260.0,200.0",
    );

    // Reduced motion snaps immediately without requesting frames
    vi.spyOn(globalThis, "matchMedia").mockImplementation(
      (query) =>
        ({
          addEventListener: () => {},
          matches: true,
          media: query,
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
    router.search = {
      layout: "skyfield",
      "skyfield.altBottom": 20,
      "skyfield.lon": -50,
      "skyfield.vFov": 90,
    };
    rerender({ sky: `${container.innerHTML} ` });

    // Leaving skyfield layout resets motion state
    router.search = { layout: "month" };
    rerender({ sky: container.innerHTML });

    // Invalid viewBox or missing groups are ignored safely
    const broken = document.createElement("div");

    broken.innerHTML =
      '<svg viewBox="0 0 0 0"><g data-skyfield-camera="" data-skyfield-scale="800"><g data-skyfield-spin="" data-skyfield-lst="120"></g></g></svg>';
    router.search = { layout: "skyfield" };
    result.current.contentRef.current = broken;
    rerender({ sky: broken.innerHTML });
  });

  it("locks sky rotation and linearly interpolates planets and aspect layers during playback", () => {
    const start = Date.parse("2026-12-01T00:00:00.000Z");
    const mid = Date.parse("2026-12-02T00:00:00.000Z");
    const end = Date.parse("2026-12-03T00:00:00.000Z");

    setSkyfieldPlaybackRange(start, end);
    router.search = {
      layout: "skyfield",
      "skyfield.altBottom": 45,
      "skyfield.lon": -74,
      "skyfield.vFov": 225,
    };

    const container = document.createElement("div");

    container.innerHTML =
      '<svg viewBox="0 0 1000 800"><g data-skyfield-camera="" data-skyfield-scale="800">' +
      '<g data-skyfield-spin="" data-skyfield-lst="120">' +
      '<g data-layer="aspects"></g>' +
      '<g data-layer="bodies">' +
      '<g data-skyfield-upright="" data-body="sun" data-x="0" data-y="-800"></g>' +
      '<g data-skyfield-upright="" data-body="moon" data-x="800" data-y="0"></g>' +
      "</g></g></g></svg>";

    const { rerender, result } = renderHook(
      ({ sky }: { sky: string | undefined }) => useSkyfieldCamera({ sky }),
      { initialProps: { sky: undefined as string | undefined } },
    );

    result.current.contentRef.current = container;
    rerender({ sky: container.innerHTML });

    const bodyTemplate = {
      color: "#ffd166",
      eclipticLongitudeDegrees: 0,
      glyph: "☉",
      name: "Sun",
      radius: 7,
      signDegrees: 0,
      signName: "Aries",
      slug: "sun",
    };

    act(() => {
      storeSkyfieldPlaybackKeyframe({
        aspectsMarkup:
          '<g data-layer="aspects"><polyline data-body-a="sun" data-body-b="moon" points="0,0 1,1"></polyline></g>',
        bodies: [
          { ...bodyTemplate, declinationDegrees: 0, rightAscensionHours: 0 },
          {
            ...bodyTemplate,
            declinationDegrees: 0,
            name: "Moon",
            rightAscensionHours: 6,
            slug: "moon",
          },
        ],
        timeMs: start,
      });
      storeSkyfieldPlaybackKeyframe({
        aspectsMarkup: "",
        bodies: [
          { ...bodyTemplate, declinationDegrees: 0, rightAscensionHours: 6 },
        ],
        timeMs: mid,
      });
      toggleSkyfieldPlayback();
      advanceSkyfieldPlayback(0.5);
    });

    const spinTransform = container
      .querySelector("[data-skyfield-spin]")
      ?.getAttribute("transform");
    const sunTransform = container
      .querySelector('[data-body="sun"]')
      ?.getAttribute("transform");

    expect(spinTransform).toBe("rotate(-120.000)");
    expect(sunTransform).toContain("translate(565.7 -565.7)");
    expect(
      container.querySelector('[data-layer="aspects"] polyline'),
    ).not.toBeNull();

    // Incoming SVG during playback keeps sky locked at 120° and prunes bodies removed by filters
    container.innerHTML =
      '<svg viewBox="0 0 1000 800"><g data-skyfield-camera="" data-skyfield-scale="800">' +
      '<g data-skyfield-spin="" data-skyfield-lst="280">' +
      '<g data-layer="bodies">' +
      '<g data-skyfield-upright="" data-body="sun" data-x="100" data-y="200"></g>' +
      "</g></g></g></svg>";
    rerender({ sky: container.innerHTML });

    expect(
      container.querySelector<SVGElement>('[data-body="sun"]')?.dataset[
        "liveX"
      ],
    ).toBeDefined();

    // Reduced motion snaps camera and bodies immediately without scheduling rAF
    vi.spyOn(globalThis, "matchMedia").mockReturnValue({
      matches: true,
    } as MediaQueryList);
    router.search = {
      layout: "skyfield",
      "skyfield.altBottom": 10,
      "skyfield.lon": -74,
      "skyfield.vFov": 90,
    };
    rerender({ sky: container.innerHTML });

    expect(
      container
        .querySelector("[data-skyfield-spin]")
        ?.getAttribute("transform"),
    ).toBe("rotate(-120.000)");

    // Publishing an almanac snapshot renders body-overlays onto the mounted SVG
    act(() => {
      publishSkyfieldAlmanac({
        aspects: [],
        bodies: ["sun"],
        bodyEvents: new Map([
          [
            "sun",
            [
              {
                eventId: "ev-helios",
                kind: "helios",
                name: "Perihelion",
                slug: "perihelion",
              },
            ],
          ],
        ]),
        eclipses: [],
        signs: [],
        wheel: [],
      });
    });

    expect(
      container.querySelector(
        '[data-layer="body-overlays"] [data-helios="perihelion"]',
      ),
    ).not.toBeNull();

    act(() => {
      publishSkyfieldAlmanac(EMPTY_SKYFIELD_ALMANAC);
    });
  });
});
