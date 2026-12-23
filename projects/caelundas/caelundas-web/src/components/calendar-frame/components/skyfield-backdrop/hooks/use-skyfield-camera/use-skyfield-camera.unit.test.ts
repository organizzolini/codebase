import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  advanceSkyfieldPlayback,
  clearSkyfieldPlaybackKeyframes,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  storeSkyfieldPlaybackKeyframe,
  toggleSkyfieldPlayback,
} from "../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  getSkyfieldCameraPose,
  publishLiveSkyfieldCamera,
  publishSkyfieldAlmanac,
  publishSkyfieldDetails,
} from "../use-skyfield-overrides/skyfield-store.utilities";
import { EMPTY_SKYFIELD_ALMANAC } from "../use-skyfield/skyfield.constants";

import { useSkyfieldCamera } from "./use-skyfield-camera";

vi.hoisted(() => {
  vi.resetModules();
});

const router = vi.hoisted(() => ({
  navigate: vi.fn<() => void>(),
  search: {},
}));

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: (() => router.navigate) as never,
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
    `<circle data-star="17702|2.87|3.79|24.10|-0.09" cx="70" cy="70" r="2"></circle>` +
    `</g></g></svg>`
  );
}

const PLAYBACK_START = Date.parse("2026-12-01T00:00:00.000Z");
const DAY = 86_400_000;

/** A sky with the bodies at the given plane points, plus any extra markup. */
function buildFocusSvg(
  bodies: Readonly<Record<string, readonly [number, number]>>,
  { extra = "", lst = 120 } = {},
): string {
  const markers = Object.entries(bodies).map(
    ([slug, [x, y]]) =>
      `<g data-skyfield-upright="" data-body="${slug}" data-x="${String(x)}" data-y="${String(y)}"></g>`,
  );

  return (
    `<svg viewBox="0 0 1000 800"><g data-skyfield-camera="" data-skyfield-scale="800">` +
    `<g data-skyfield-spin="" data-skyfield-lst="${String(lst)}">${markers.join("")}${extra}` +
    `</g></g></svg>`
  );
}

/** The camera group's drawn transform. */
function cameraOf(container: HTMLElement): string | undefined {
  return (
    container
      .querySelector("[data-skyfield-camera]")
      ?.getAttribute("transform") ?? undefined
  );
}

/** Queues animation frames so a test runs them itself. */
function controlFrames(): (limit?: number) => number {
  const queue = new Map<number, FrameRequestCallback>();
  let identifier = 0;
  let timestamp = performance.now();

  vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((frame) => {
    identifier += 1;
    queue.set(identifier, frame);

    return identifier;
  });
  vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation((id) => {
    queue.delete(id);
  });

  // Returns how many frames are still waiting.
  return (limit = 200) => {
    for (let count = 0; count < limit && queue.size > 0; count += 1) {
      const [id, frame] = [...queue][0] ?? [0, () => {}];

      queue.delete(id);
      timestamp += 16;
      runFrame(frame, timestamp);
    }

    return queue.size;
  };
}

/** Mounts the camera over a sky; `draw` swaps in another. */
function mountCamera(markup: string): {
  container: HTMLDivElement;
  draw: (next?: string) => void;
  unmount: () => void;
} {
  const container = document.createElement("div");
  const { rerender, result, unmount } = renderHook(
    ({ sky }: { sky: string | undefined }) => useSkyfieldCamera({ sky }),
    { initialProps: { sky: undefined as string | undefined } },
  );
  let drawn = 0;
  const draw = (next?: string): void => {
    if (next !== undefined) {
      container.innerHTML = next;
      drawn += 1;
    }
    rerender({ sky: String(drawn) });
  };

  result.current.contentRef.current = container;
  draw(markup);

  return { container, draw, unmount };
}

/** How far a drawn body is from the middle of the viewport, in pixels. */
function offCenter(container: HTMLElement, slug: string): number {
  const marker = container.querySelector(`[data-body="${slug}"]`);
  const at = /translate\((\S+) (\S+)\)/u.exec(
    marker?.getAttribute("transform") ?? "",
  );
  const screen = toScreen(container, [Number(at?.[1]), Number(at?.[2])]);

  return Math.hypot(screen.x - 500, screen.y - 400);
}

/** Starts playback over daily keyframes of the given `(RA, Dec)` positions. */
function playBodies(
  bodiesAt: (day: number) => Readonly<Record<string, [number, number]>>,
): () => void {
  setSkyfieldPlaybackRange(PLAYBACK_START, PLAYBACK_START + 10 * DAY);
  act(() => {
    for (let day = 0; day <= 10; day += 1) {
      storeSkyfieldPlaybackKeyframe({
        aspectsMarkup: "",
        bodies: Object.entries(bodiesAt(day)).map(
          ([slug, [hours, degrees]]) => ({
            color: "#ffffff",
            declinationDegrees: degrees,
            eclipticLongitudeDegrees: 0,
            glyph: "",
            name: slug,
            radius: 7,
            rightAscensionHours: hours,
            signDegrees: 0,
            signName: "Aries",
            slug,
          }),
        ),
        timeMs: PLAYBACK_START + day * DAY,
      });
    }
    toggleSkyfieldPlayback();
  });

  return () => {
    act(() => {
      advanceSkyfieldPlayback(1 / 30);
    });
  };
}

/** Makes the page ask for reduced motion. */
function reduceMotion(): void {
  vi.spyOn(globalThis, "matchMedia").mockReturnValue({
    matches: true,
  } as MediaQueryList);
}

/** Runs one queued frame at a time. */
function runFrame(frame: FrameRequestCallback, timestamp: number): void {
  act(() => {
    frame(timestamp);
  });
}

/** Where a point of the sky's plane lands in the 1000 by 800 viewport. */
function toScreen(
  container: HTMLElement,
  point: readonly [number, number],
): { x: number; y: number } {
  const camera = /translate\((\S+) (\S+)\) scale\((\S+)\)/u.exec(
    container
      .querySelector("[data-skyfield-camera]")
      ?.getAttribute("transform") ?? "",
  );
  const spin = /rotate\((\S+)\)/u.exec(
    container
      .querySelector("[data-skyfield-spin]")
      ?.getAttribute("transform") ?? "",
  );
  const angle = (Number(spin?.[1]) * Math.PI) / 180;
  const zoom = Number(camera?.[3]);
  const [x, y] = point;

  return {
    x: Number(camera?.[1]) + zoom * (x * Math.cos(angle) - y * Math.sin(angle)),
    y: Number(camera?.[2]) + zoom * (x * Math.sin(angle) + y * Math.cos(angle)),
  };
}

describe(useSkyfieldCamera, () => {
  afterEach(() => {
    cleanup();
    publishSkyfieldDetails({
      bodies: [],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });
    router.navigate.mockClear();
    setSkyfieldPlaybackRange(0, 0);
    resetSkyfieldPlayback();
    clearSkyfieldPlaybackKeyframes();
    vi.restoreAllMocks();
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
      container.querySelector('[data-star^="17702|"]')?.hasAttribute("stroke"),
    ).toBe(true);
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
    router.search = { layout: "calendar-month" };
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

  const focused = (
    focus: string,
    extra: Record<string, unknown> = {},
  ): Record<string, unknown> => ({
    layout: "skyfield",
    "skyfield.focus": focus,
    ...extra,
  });

  it("glides to the link's focus and centers it without navigating", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    const { container } = mountCamera(
      buildFocusSvg({ mars: [300, 200], venus: [-100, 50] }),
    );

    run(1);

    expect(offCenter(container, "mars")).toBeGreaterThan(1);
    expect(run()).toBe(0);
    expect(offCenter(container, "mars")).toBeLessThan(1);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it("is centered in the first frame with reduced motion", () => {
    const run = controlFrames();

    reduceMotion();
    router.search = focused("body:mars");

    const { container, draw } = mountCamera(
      buildFocusSvg({ mars: [300, 200] }),
    );

    run(1);

    expect(offCenter(container, "mars")).toBeLessThan(1);

    draw(buildFocusSvg({ mars: [-200, 100] }));
    run(1);

    expect(offCenter(container, "mars")).toBeLessThan(1);
  });

  it("keeps the link's zoom while centered", () => {
    const run = controlFrames();

    reduceMotion();
    router.search = focused("body:mars", { "skyfield.vFov": 20 });

    const { container } = mountCamera(buildFocusSvg({ mars: [300, 200] }));

    run(1);

    expect(cameraOf(container)).toContain("scale(4.5000)");
    expect(offCenter(container, "mars")).toBeLessThan(1);
  });

  it("holds the pose while the target is off the sky and follows its return", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    const { container, draw } = mountCamera(
      buildFocusSvg({ mars: [300, 200] }),
    );

    run();
    const held = cameraOf(container);

    draw(buildFocusSvg({ venus: [-100, 50] }));
    run();

    expect(cameraOf(container)).toBe(held);

    draw(buildFocusSvg({ mars: [-300, 100] }));

    expect(run()).toBe(0);
    expect(offCenter(container, "mars")).toBeLessThan(1);
  });

  it("holds the pose under reduced motion while the target is off the sky", () => {
    const run = controlFrames();

    reduceMotion();
    router.search = focused("body:mars");

    const { container, draw } = mountCamera(
      buildFocusSvg({ mars: [300, 200] }),
    );
    run(1);
    const held = cameraOf(container);

    draw(buildFocusSvg({ venus: [-100, 50] }));
    run(1);

    expect(cameraOf(container)).toBe(held);
  });

  it.each([false, true])(
    "takes the link's zoom while the target is off the sky, reduced motion %s",
    (reduced) => {
      const run = controlFrames();

      if (reduced) {
        reduceMotion();
      }

      router.search = focused("body:mars");

      const { container, draw } = mountCamera(
        buildFocusSvg({ mars: [300, 200] }),
      );

      run();
      draw(buildFocusSvg({ venus: [-100, 50] }));
      run();

      const spin = (): null | string | undefined =>
        container
          .querySelector("[data-skyfield-spin]")
          ?.getAttribute("transform");
      const held = spin();

      // Two presses of a zoom control, one after the other.
      for (const [verticalFieldOfView, scale] of [
        [45, "scale(2.0000)"],
        [30, "scale(3.0000)"],
      ] as const) {
        router.search = {
          ...focused("body:mars"),
          "skyfield.vFov": verticalFieldOfView,
        };
        draw();

        expect(run()).toBe(0);
        expect(cameraOf(container)).toContain(scale);
        expect(spin()).toBe(held);
      }
    },
  );

  it("centers the same star on two different dates", () => {
    const run = controlFrames();
    const brightStar = {
      colorIndex: 0,
      declinationDegrees: -16.72,
      hipparcosNumber: 32_349,
      magnitude: -1.46,
      rightAscensionHours: 6.752,
    };
    const radius = 800 * Math.tan(((90 + 16.72) * Math.PI) / 360);
    const angle = (6.752 * Math.PI) / 12;
    const at = [radius * Math.sin(angle), -radius * Math.cos(angle)] as const;

    publishSkyfieldDetails({
      bodies: [],
      constellations: [
        {
          designation: "CMa",
          edgeCount: 1,
          isZodiac: false,
          name: "Canis Major",
          starCount: 1,
          stars: [brightStar],
        },
      ],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });
    router.search = focused("star:32349", { "layout.date": "2026-12-01" });

    const { container, draw } = mountCamera(buildFocusSvg({}, { lst: 40 }));

    run();
    const first = toScreen(container, at);

    router.search = focused("star:32349", { "layout.date": "2026-06-01" });
    draw(buildFocusSvg({}, { lst: 220 }));
    run();
    const second = toScreen(container, at);

    expect(Math.hypot(first.x - 500, first.y - 400)).toBeLessThan(1);
    expect(Math.hypot(second.x - 500, second.y - 400)).toBeLessThan(1);
  });

  it("eases in during playback, then stays exactly centered, and eases to a new target", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    const { container, draw } = mountCamera(
      buildFocusSvg({ mars: [300, 200], venus: [-100, 50] }),
    );
    const step = playBodies((day) => ({
      mars: [2 + day, 10 + day],
      venus: [14 - day / 2, -5],
    }));

    for (let frame = 0; frame < 60; frame += 1) {
      step();
      run(1);
    }

    for (let frame = 0; frame < 30; frame += 1) {
      step();

      expect(offCenter(container, "mars")).toBeLessThan(1);

      run(1);

      expect(offCenter(container, "mars")).toBeLessThan(1);
    }

    router.search = focused("body:venus");
    draw();
    step();
    run(1);

    expect(offCenter(container, "venus")).toBeGreaterThan(1);

    for (let frame = 0; frame < 60; frame += 1) {
      step();
      run(1);
    }

    step();

    expect(offCenter(container, "venus")).toBeLessThan(1);
    expect(run()).toBe(0);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it("draws the camera with its bodies in each playback frame", () => {
    const frames = controlFrames();

    router.search = focused("body:moon");

    const { container } = mountCamera(buildFocusSvg({ moon: [100, 0] }));
    const advance = playBodies((day) => ({ moon: [day, 3 * day] }));

    advance();
    frames();

    // The almanac redraws discs and lines here, before another frame can run.
    for (let step = 0; step < 5; step += 1) {
      const before = cameraOf(container);

      advance();

      expect(cameraOf(container)).not.toBe(before);
      expect(offCenter(container, "moon")).toBeLessThan(0.5);
    }
  });

  it("keeps every body of an aspect in the viewport through playback", () => {
    const run = controlFrames();

    router.search = focused("aspect:grand_trine:jupiter:mars:venus");

    const { container } = mountCamera(
      buildFocusSvg({
        jupiter: [-200, 100],
        mars: [300, 200],
        venus: [0, -250],
      }),
    );
    const step = playBodies((day) => ({
      jupiter: [2 + day / 4, 10],
      mars: [6 + day / 2, 20],
      venus: [4 + day, 30],
    }));

    for (let frame = 0; frame < 60; frame += 1) {
      step();
      run(1);
    }

    for (let frame = 0; frame < 120; frame += 1) {
      step();

      for (const slug of ["jupiter", "mars", "venus"]) {
        expect(offCenter(container, slug)).toBeLessThan(400);
      }

      run(1);
    }
  });

  it("stops following on release and keeps following through a zoom", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    const { container, draw } = mountCamera(
      buildFocusSvg({ mars: [300, 200] }),
    );
    const step = playBodies((day) => ({ mars: [2 + day, 10] }));

    for (let frame = 0; frame < 60; frame += 1) {
      step();
      run(1);
    }

    act(() => {
      publishLiveSkyfieldCamera(
        { altitudeDegrees: 0, longitudeDegrees: 0, zoom: 2 },
        "zoom",
      );
    });

    expect(cameraOf(container)).toContain("scale(2.0000)");
    expect(offCenter(container, "mars")).toBeLessThan(1);

    step();
    run(1);

    expect(cameraOf(container)).toContain("scale(2.0000)");
    expect(offCenter(container, "mars")).toBeLessThan(1);

    act(() => {
      publishLiveSkyfieldCamera(
        { altitudeDegrees: 20, longitudeDegrees: -30, zoom: 1 },
        "release",
      );
    });
    const released = cameraOf(container);

    for (let frame = 0; frame < 30; frame += 1) {
      step();
      run(1);
    }

    expect(cameraOf(container)).toBe(released);

    // A change of the link's camera lets the link decide again.
    router.search = focused("body:mars", { "skyfield.vFov": 45 });
    draw();

    for (let frame = 0; frame < 60; frame += 1) {
      step();
      run(1);
    }

    expect(offCenter(container, "mars")).toBeLessThan(1);
  });

  it("stays centered when a pinch is written during playback", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    const { container, draw } = mountCamera(
      buildFocusSvg({ mars: [300, 200] }),
    );
    const step = playBodies((day) => ({ mars: [2 + day, 10 + day] }));

    for (let frame = 0; frame < 60; frame += 1) {
      step();
      run(1);
    }

    act(() => {
      publishLiveSkyfieldCamera(
        { altitudeDegrees: 0, longitudeDegrees: 0, zoom: 2 },
        "zoom",
      );
    });
    router.search = focused("body:mars", { "skyfield.vFov": 45 });
    draw();

    for (let frame = 0; frame < 10; frame += 1) {
      step();
      run(1);

      expect(offCenter(container, "mars")).toBeLessThan(1);
    }
  });

  it("keeps a previewed zoom within the camera's limits", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    const { container } = mountCamera(buildFocusSvg({ mars: [300, 200] }));
    const zoom = (value: number): void => {
      act(() => {
        publishLiveSkyfieldCamera(
          { altitudeDegrees: 0, longitudeDegrees: 0, zoom: value },
          "zoom",
        );
      });
      run();
    };

    run();
    zoom(40);

    expect(cameraOf(container)).toContain("scale(12.0000)");

    zoom(0.01);

    expect(cameraOf(container)).toContain("scale(0.2000)");
  });

  it("takes up the target again when told to follow", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    const { container } = mountCamera(buildFocusSvg({ mars: [300, 200] }));
    const pose = { altitudeDegrees: 20, longitudeDegrees: -30, zoom: 1 };

    run();
    act(() => {
      publishLiveSkyfieldCamera(pose, "zoom");
      publishLiveSkyfieldCamera(pose, "release");
    });
    run();

    expect(offCenter(container, "mars")).toBeGreaterThan(1);

    act(() => {
      publishLiveSkyfieldCamera(pose, "follow");
    });
    run();

    expect(offCenter(container, "mars")).toBeLessThan(1);
    // The target's own zoom, not the previewed one
    expect(cameraOf(container)).toContain("scale(1.8000)");
  });

  it("ignores the focus outside the Skyfield layout", () => {
    const run = controlFrames();

    router.search = { layout: "calendar-month", "skyfield.focus": "body:mars" };

    const { container } = mountCamera(buildFocusSvg({ mars: [300, 200] }));

    run();

    expect(cameraOf(container)).toBeUndefined();
    expect(getSkyfieldCameraPose()).toBeUndefined();
  });

  it("publishes the pose of every frame only while the Skyfield layout is mounted", () => {
    reduceMotion();
    router.search = { layout: "skyfield", "skyfield.vFov": 45 };

    const { draw, unmount } = mountCamera(buildFocusSvg({}));

    expect(getSkyfieldCameraPose()?.zoom).toBe(2);

    router.search = { layout: "calendar-month" };
    draw();

    expect(getSkyfieldCameraPose()).toBeUndefined();

    router.search = { layout: "skyfield" };
    draw();

    expect(getSkyfieldCameraPose()).toBeDefined();

    unmount();

    expect(getSkyfieldCameraPose()).toBeUndefined();
  });
});
