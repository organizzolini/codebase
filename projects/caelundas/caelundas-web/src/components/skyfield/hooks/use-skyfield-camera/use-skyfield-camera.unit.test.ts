import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createSkyfieldOptions } from "../../../../../testing/browser/skyfield-scene";
import {
  installViewport,
  setReducedMotion,
} from "../../../../../testing/browser/viewport";
import { createBareSky } from "../../../../../testing/calendar/calendar-api/calendar-sky";
import { dateRule } from "../../../../../testing/event-filters";
import { useSkyfieldPlayback } from "../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldProjection } from "../../components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import { useSkyfieldStore } from "../use-skyfield-store/use-skyfield-store";
import { EMPTY_SKYFIELD_ALMANAC } from "../use-skyfield/skyfield.constants";

import { useSkyfieldCamera } from "./use-skyfield-camera";

import type { SkyfieldProjectionName } from "../use-skyfield/skyfield.types";
import type {
  SkyfieldCommitted,
  SkyfieldOptions,
} from "../use-skyfield/use-skyfield.types";

const {
  advanceSkyfieldPlayback,
  clearSkyfieldPlaybackKeyframes,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  storeSkyfieldPlaybackKeyframe,
  subscribeSkyfieldPlayback,
  toggleSkyfieldPlayback,
} = renderHook(() => useSkyfieldPlayback()).result.current;
const { projectSkyPoint } = renderHook(() => useSkyfieldProjection()).result
  .current;
const {
  getSkyfieldCameraPose,
  getSkyfieldDrawing,
  publishLiveSkyfieldCamera,
  publishSkyfieldAlmanac,
  publishSkyfieldDetails,
  subscribeSkyfieldDrawing,
} = renderHook(() => useSkyfieldStore()).result.current;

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

const PLAYBACK_START = Date.parse("2026-12-01T00:00:00.000Z");
const DAY = 86_400_000;

/** The sky's point at a place on a plane of 800 pixels at the equator, about the pole. */
function atPlane(x: number, y: number): [number, number] {
  const degrees = (radians: number): number => (radians * 180) / Math.PI;
  const hours = (degrees(Math.atan2(x, -y)) / 15 + 24) % 24;

  return [hours, 90 - 2 * degrees(Math.atan(Math.hypot(x, y) / 800))];
}

/** One body as the API answers it. */
function buildBody(
  slug: string,
  rightAscensionHours: number,
  declinationDegrees: number,
): SkyfieldCommitted["bodies"][number] {
  return {
    color: "#ffffff",
    declinationDegrees,
    eclipticLongitudeDegrees: 0,
    glyph: "",
    name: slug,
    radius: 7,
    rightAscensionHours,
    signDegrees: 0,
    signName: "Aries",
    slug,
  };
}

/** A committed dome sky with the bodies at the given plane points. */
function buildSky(
  bodies: Readonly<Record<string, readonly [number, number]>>,
  { lst = 120 } = {},
): SkyfieldCommitted {
  return {
    bodies: Object.entries(bodies).map(([slug, [x, y]]) => {
      const [hours, degrees] = atPlane(x, y);

      return buildBody(slug, hours, degrees);
    }),
    interactive: true,
    sky: createBareSky(lst),
  };
}

/** Where the camera stands, apart from the sky's turn. */
function cameraOf(): undefined | { aim: number; poleY: number; zoom: number } {
  const frame = getSkyfieldDrawing()?.frame;

  return (
    frame && { aim: frame.aimDegrees, poleY: frame.origin.y, zoom: frame.zoom }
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
function mountCamera(
  initial: SkyfieldCommitted | undefined,
  map: Partial<SkyfieldOptions> = {},
): {
  draw: (next?: SkyfieldCommitted) => void;
  unmount: () => void;
} {
  let sky = initial;
  const options = createSkyfieldOptions({
    ...map,
    interactive: initial?.interactive ?? true,
  });
  const { rerender, unmount } = renderHook(() =>
    useSkyfieldCamera({ options, sky }),
  );
  const draw = (next?: SkyfieldCommitted): void => {
    sky = next ?? sky;
    rerender();
  };

  return { draw, unmount };
}

/** How far a drawn body is from the middle of the viewport, in pixels. */
function offCenter(slug: string): number {
  const body = getSkyfieldDrawing()?.scene.bodies.find(
    (drawn) => drawn.slug === slug,
  );
  const screen = toScreen(body?.point ?? [Number.NaN, Number.NaN]);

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
        bodies: Object.entries(bodiesAt(day)).map(([slug, [hours, degrees]]) =>
          buildBody(slug, hours, degrees),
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
  setReducedMotion(true);
}

/** Runs one queued frame at a time. */
function runFrame(frame: FrameRequestCallback, timestamp: number): void {
  act(() => {
    frame(timestamp);
  });
}

/** Where a point of the sky lands in the drawn frame. */
function toScreen(point: readonly [number, number]): { x: number; y: number } {
  const frame = getSkyfieldDrawing()?.frame;

  return (
    (frame && projectSkyPoint(frame, point)) ?? {
      x: Number.NaN,
      y: Number.NaN,
    }
  );
}

/** How far the drawn sky is turned. */
function turn(): number {
  return -(getSkyfieldDrawing()?.frame.rotationDegrees ?? Number.NaN);
}

describe(useSkyfieldCamera, () => {
  beforeEach(() => {
    // This file's own copy, as the reset above loads the modules again.
    installViewport();
    vi.stubGlobal("innerWidth", 1000);
    vi.stubGlobal("innerHeight", 800);
  });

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
    vi.unstubAllGlobals();
  });

  it("returns its result", () => {
    router.search = { layout: "skyfield" };

    const { result } = renderHook(() =>
      useSkyfieldCamera({ options: createSkyfieldOptions(), sky: undefined }),
    );

    expect(result.current).toStrictEqual({});
  });

  it.each([
    ["stereographic", 10, 55],
    ["stereographic", -90, -45],
    ["orthographic", -90, -45],
    ["gnomonic", -135, -90],
    ["gnomonic", 225, 270],
    ["equirectangular", 0, 0],
    ["mercator", -90, -90],
    ["hammer", 45, 0],
  ] as const)(
    "reads the link's altitude for a %s map: %d is %d",
    (projection, linked, altitudeDegrees) => {
      const run = controlFrames();

      router.search = {
        layout: "skyfield",
        "skyfield.altBottom": linked,
        "skyfield.projection": projection,
      };
      mountCamera(buildSky({}));
      run();

      expect(getSkyfieldCameraPose()?.altitudeDegrees).toBeCloseTo(
        altitudeDegrees,
        9,
      );
    },
  );

  it.each([
    ["stereographic", 450],
    ["orthographic", 450],
    ["mercator", 750],
    ["hammer", 750],
  ] as const)(
    "stops a %s map at its widest, %d°, in the link and a preview alike",
    (projection, widest) => {
      const run = controlFrames();
      const zoom = 90 / widest;

      router.search = {
        layout: "skyfield",
        "skyfield.projection": projection,
        "skyfield.vFov": 750,
      };
      const { unmount } = mountCamera(buildSky({}), { projection });

      run();

      expect(getSkyfieldCameraPose()?.zoom).toBeCloseTo(zoom, 9);

      unmount();
      router.search = { layout: "skyfield", "skyfield.focus": "sky:whole" };
      mountCamera(buildSky({}), { projection });
      run();
      act(() => {
        publishLiveSkyfieldCamera(
          { altitudeDegrees: 0, longitudeDegrees: 0, zoom: 0.01 },
          "zoom",
        );
      });
      run();

      expect(getSkyfieldCameraPose()?.zoom).toBeCloseTo(zoom, 9);
    },
  );

  it("glides an ellipse backdrop to a new date, then drifts on", () => {
    const run = controlFrames();
    const backdrop = (lst: number): SkyfieldCommitted => ({
      ...buildSky({}, { lst }),
      interactive: false,
    });
    const turn = (): number =>
      getSkyfieldDrawing()?.frame.rotationDegrees ?? Number.NaN;

    router.search = { "skyfield.projection": "mollweide" };
    const { draw } = mountCamera(backdrop(120), { projection: "mollweide" });
    const before = turn();

    draw(backdrop(160));

    expect(turn()).toBeCloseTo(before, 6);

    run(45);
    const between = turn();

    expect(between).toBeLessThan(before - 5);
    expect(run(75)).toBe(1);
    // About 40 degrees along the ecliptic, and what it drifted since.
    expect(before - turn()).toBeGreaterThan(35);
    expect(before - turn()).toBeLessThan(45);
  });

  /** Mounts the camera on a stereographic link that can change. */
  const mountLink = (
    isInteractive: boolean,
  ): {
    arrive: () => void;
    pick: (projection: SkyfieldProjectionName, layout?: boolean) => void;
  } => {
    let interactive = isInteractive;
    let sky = { ...buildSky({ mars: [300, 200] }), interactive };
    let options = createSkyfieldOptions({ interactive });

    router.search = interactive ? { layout: "skyfield" } : {};

    const { rerender } = renderHook(() => useSkyfieldCamera({ options, sky }));

    return {
      arrive: () => {
        sky = { ...sky, interactive };
        rerender();
      },
      pick: (projection, layout = interactive) => {
        interactive = layout;
        options = createSkyfieldOptions({ interactive, projection });
        router.search = {
          "skyfield.projection": projection,
          ...(layout && { layout: "skyfield" }),
        };
        rerender();
      },
    };
  };
  const POINT = [11, 30] as const;

  it.each([
    ["in the Skyfield layout", true],
    ["behind the other layouts", false],
  ])(
    "glides from the map on screen to another picked %s",
    (_case, isInteractive) => {
      const run = controlFrames();
      const { pick } = mountLink(isInteractive);

      run(5);
      const before = toScreen(POINT);

      pick("mercator");

      expect(getSkyfieldDrawing()?.frame.projection).toBe("mercator");

      // Still where it was, and barely off it a frame later.
      expect(toScreen(POINT).x).toBeCloseTo(before.x, 9);
      expect(toScreen(POINT).y).toBeCloseTo(before.y, 9);

      run(2);

      expect(
        Math.hypot(toScreen(POINT).x - before.x, toScreen(POINT).y - before.y),
      ).toBeLessThan(2);

      run(40);

      expect(getSkyfieldDrawing()?.frame.maps).toHaveLength(2);

      run(60);

      expect(getSkyfieldDrawing()?.frame.maps).toBeUndefined();
    },
  );

  it("stops the loop once a glide in the Skyfield layout arrives", () => {
    const run = controlFrames();
    const { pick } = mountLink(true);

    run();
    pick("hammer");

    expect(run()).toBe(0);
    expect(getSkyfieldDrawing()?.frame.maps).toBeUndefined();
  });

  it("carries on from what is on screen when another map is picked in the middle of a glide", () => {
    const run = controlFrames();
    const { pick } = mountLink(true);

    run();
    pick("mercator");
    run(40);
    const before = toScreen(POINT);

    pick("mollweide");

    expect(toScreen(POINT).x).toBeCloseTo(before.x, 9);
    expect(toScreen(POINT).y).toBeCloseTo(before.y, 9);
    expect(run()).toBe(0);
    expect(getSkyfieldDrawing()?.frame.maps).toBeUndefined();
  });

  it.each([
    ["entering", false],
    ["leaving", true],
  ])(
    "glides between both when %s the Skyfield layout brings another map",
    (_case, isInteractive) => {
      const run = controlFrames();
      const { arrive, pick } = mountLink(isInteractive);

      run(5);
      const before = toScreen(POINT);

      pick("orthographic", !isInteractive);
      // Held, without using up the glide, until the layout's own sky comes.
      run(30);

      expect(getSkyfieldDrawing()?.frame.projection).toBe("stereographic");

      arrive();

      expect(toScreen(POINT).x).toBeCloseTo(before.x, 9);
      expect(toScreen(POINT).y).toBeCloseTo(before.y, 9);

      run(120);

      expect(getSkyfieldDrawing()?.frame).toMatchObject({
        aimDegrees: isInteractive ? 90 : 45,
        projection: "orthographic",
      });
      expect(getSkyfieldDrawing()?.frame.maps).toBeUndefined();
    },
  );

  it.each([true, false])(
    "swaps maps at once under reduced motion, interactive %s",
    (isInteractive) => {
      controlFrames();
      reduceMotion();
      const { pick } = mountLink(isInteractive);

      pick("mercator");

      expect(getSkyfieldDrawing()?.frame).toMatchObject({
        projection: "mercator",
      });
      expect(getSkyfieldDrawing()?.frame.maps).toBeUndefined();
    },
  );

  it("still eases the camera and the turn of an ellipse in the Skyfield layout", () => {
    const run = controlFrames();

    router.search = {
      layout: "skyfield",
      "skyfield.projection": "hammer",
    };
    const { draw } = mountCamera(buildSky({}), { projection: "hammer" });

    run();
    draw(buildSky({}, { lst: 160 }));
    run(1);

    const turned = getSkyfieldDrawing()?.frame.rotationDegrees ?? 0;

    expect(turned).toBeLessThan(-120);
    expect(turned).toBeGreaterThan(-160);

    expect(run()).toBe(0);
    expect(getSkyfieldDrawing()?.frame.rotationDegrees).toBe(-160);
  });

  it("frames the dome, eases bodies and the turn across skies, and takes live previews", () => {
    const run = controlFrames();

    router.search = {
      layout: "skyfield",
      "skyfield.altBottom": 45,
      "skyfield.lon": -74,
      "skyfield.vFov": 225,
    };

    const { draw } = mountCamera(
      buildSky({ moon: [200, 200], sun: [100, 100] }),
    );

    expect(getSkyfieldDrawing()?.frame).toMatchObject({
      origin: { x: 500, y: 400 },
      rotationDegrees: -120,
      zoom: 0.4,
    });
    expect(getSkyfieldDrawing()?.scene.symbols).toBe("glyphs");

    // Live camera preview updates immediately
    act(() => {
      publishLiveSkyfieldCamera({
        altitudeDegrees: 60,
        longitudeDegrees: -64,
        zoom: 0.5,
      });
    });

    expect(getSkyfieldDrawing()?.frame.rotationDegrees).toBe(-130);

    // Moved bodies, a newly added planet and a new sidereal angle
    const moved = buildSky(
      { mars: [300, 300], moon: [260, 200], sun: [160, 100] },
      { lst: 135 },
    );

    draw(moved);
    run(1);
    // A second sky while the loop is already running
    draw({ ...moved });

    expect(run()).toBe(0);

    const points = new Map(
      getSkyfieldDrawing()?.scene.bodies.map((body) => [body.slug, body.point]),
    );

    for (const body of moved.bodies) {
      expect(points.get(body.slug)?.[0]).toBeCloseTo(
        body.rightAscensionHours,
        2,
      );
      expect(points.get(body.slug)?.[1]).toBeCloseTo(
        body.declinationDegrees,
        1,
      );
    }
  });

  it("glides into the Skyfield layout from the backdrop, and back out to its drift", () => {
    const run = controlFrames();
    const backdrop = { ...buildSky({}), interactive: false };
    const frame = (): undefined | { poleY: number; scale: number } => {
      const drawn = getSkyfieldDrawing()?.frame;

      return drawn && { poleY: drawn.origin.y, scale: drawn.scale };
    };
    let sky: SkyfieldCommitted = backdrop;
    let options = createSkyfieldOptions({ interactive: false });

    router.search = {};

    const { rerender } = renderHook(() => useSkyfieldCamera({ options, sky }));
    const outside = frame();

    options = createSkyfieldOptions({ interactive: true });
    router.search = { layout: "skyfield", "skyfield.focus": "sky:whole" };
    rerender();

    // Held until the sky is the layout's too.
    expect(frame()).toStrictEqual(outside);

    sky = buildSky({ mars: [300, 200] });
    rerender();

    expect(frame()?.poleY).toBeCloseTo(outside?.poleY ?? Number.NaN, 6);
    expect(frame()?.scale).toBeCloseTo(outside?.scale ?? Number.NaN, 6);

    run(45);
    const between = frame();

    expect(between?.poleY).toBeGreaterThan(outside?.poleY ?? Number.NaN);
    expect(between?.poleY).toBeLessThan(400);
    expect(run()).toBe(0);
    expect(cameraOf()?.poleY).toBeCloseTo(400, 1);
    expect(cameraOf()?.zoom).toBeCloseTo(0.4, 3);

    options = createSkyfieldOptions({ interactive: false });
    router.search = { layout: "calendar-month" };
    sky = { ...backdrop };
    rerender();

    expect(frame()?.poleY).toBeCloseTo(400, 1);
    // It arrives, and drifts on.
    expect(run(120)).toBe(1);
    // The view follows the ecliptic as it drifts, by a little.
    expect(frame()?.poleY).toBeCloseTo(outside?.poleY ?? Number.NaN, -1);
  });

  it("glides back from where it was when the layout is left on the way in", () => {
    const run = controlFrames();
    const backdrop = { ...buildSky({}), interactive: false };
    const poleY = (): number =>
      getSkyfieldDrawing()?.frame.origin.y ?? Number.NaN;
    let sky: SkyfieldCommitted = backdrop;
    let options = createSkyfieldOptions({ interactive: false });

    router.search = {};

    const { rerender } = renderHook(() => useSkyfieldCamera({ options, sky }));
    const outside = poleY();

    options = createSkyfieldOptions({ interactive: true });
    router.search = { layout: "skyfield", "skyfield.focus": "sky:whole" };
    sky = buildSky({});
    rerender();
    run(45);
    const between = poleY();

    options = createSkyfieldOptions({ interactive: false });
    router.search = {};
    rerender();

    expect(poleY()).toBe(between);

    sky = { ...backdrop };
    rerender();

    expect(poleY()).toBeCloseTo(between, 6);

    run(45);

    expect(poleY()).toBeLessThan(between);
    expect(poleY()).toBeGreaterThan(outside);

    run(75);

    expect(poleY()).toBeCloseTo(outside, -1);
  });

  it("changes layouts at once under reduced motion", () => {
    const run = controlFrames();
    const backdrop = { ...buildSky({}), interactive: false };
    let sky: SkyfieldCommitted = backdrop;
    let options = createSkyfieldOptions({ interactive: false });

    reduceMotion();
    router.search = {};

    const { rerender } = renderHook(() => useSkyfieldCamera({ options, sky }));

    options = createSkyfieldOptions({ interactive: true });
    router.search = { layout: "skyfield", "skyfield.focus": "sky:whole" };
    sky = buildSky({});
    rerender();
    run(1);

    expect(getSkyfieldDrawing()?.frame).toMatchObject({
      origin: { x: 500, y: 400 },
      zoom: 0.4,
    });
  });

  it("drifts the backdrop on, held over a sky opening on the same point", () => {
    const run = controlFrames();
    const backdrop = { ...buildSky({ mars: [300, 200] }), interactive: false };

    router.search = {};

    const { draw } = mountCamera(backdrop);

    expect(turn()).toBe(120);
    expect(getSkyfieldDrawing()?.scene.bodies).toMatchObject([
      { slug: "mars" },
    ]);
    // It never settles.
    expect(run(40)).toBe(1);

    const drifted = turn();

    expect(drifted).toBeGreaterThan(120);

    draw({ ...backdrop });

    expect(turn()).toBe(drifted);
  });

  it("glides the backdrop to a sky opening on another point", () => {
    const run = controlFrames();

    router.search = {};

    const { draw } = mountCamera({ ...buildSky({}), interactive: false });

    run(40);
    const drifted = turn();

    draw({ ...buildSky({}, { lst: 200 }), interactive: false });

    expect(turn()).toBeCloseTo(drifted, 6);

    run(45);

    expect(turn()).toBeGreaterThan(drifted);
    expect(turn()).toBeLessThan(200);

    run(75);

    expect(turn()).toBeCloseTo(200, 0);
  });

  it("turns the backdrop at once by as much as the link's longitude moves", () => {
    controlFrames();
    router.search = {};

    const sky = { ...buildSky({}), interactive: false };
    let options = createSkyfieldOptions();
    const { rerender } = renderHook(() => useSkyfieldCamera({ options, sky }));

    options = createSkyfieldOptions({ longitudeDegrees: -64 });
    rerender();

    expect(turn()).toBe(130);
  });

  it("opens the backdrop on the longitude the link names", () => {
    controlFrames();
    router.search = {};

    const sky = { ...buildSky({}), interactive: false };
    const options = createSkyfieldOptions({ longitudeDegrees: -64 });

    renderHook(() => useSkyfieldCamera({ options, sky }));

    expect(turn()).toBe(130);
  });

  it("stops the drift for reduced motion and takes it up again", () => {
    const run = controlFrames();

    router.search = {};
    reduceMotion();
    mountCamera({ ...buildSky({}), interactive: false });

    expect(run()).toBe(0);

    act(() => {
      setReducedMotion(false);
    });

    expect(run(10)).toBe(1);

    reduceMotion();

    expect(run()).toBe(0);
  });

  it("locks sky rotation and linearly interpolates planets during playback", () => {
    const mid = Date.parse("2026-12-02T00:00:00.000Z");
    const end = Date.parse("2026-12-03T00:00:00.000Z");

    setSkyfieldPlaybackRange(PLAYBACK_START, end);
    router.search = {
      layout: "skyfield",
      "skyfield.altBottom": 45,
      "skyfield.lon": -74,
      "skyfield.vFov": 225,
    };

    const { draw } = mountCamera(buildSky({ moon: [800, 0], sun: [0, -800] }));

    act(() => {
      storeSkyfieldPlaybackKeyframe({
        bodies: [buildBody("sun", 0, 0), buildBody("moon", 6, 0)],
        timeMs: PLAYBACK_START,
      });
      storeSkyfieldPlaybackKeyframe({
        bodies: [buildBody("sun", 6, 0)],
        timeMs: mid,
      });
      toggleSkyfieldPlayback();
      advanceSkyfieldPlayback(0.5);
    });

    expect(getSkyfieldDrawing()?.frame.rotationDegrees).toBe(-120);
    expect(getSkyfieldDrawing()?.scene.bodies[0]).toMatchObject({
      point: [3, 0],
      slug: "sun",
    });

    // A sky arriving during playback keeps the turn and prunes filtered bodies
    draw(buildSky({ sun: [100, 200] }, { lst: 280 }));
    // Playing, the next playback frame draws it.
    act(() => {
      advanceSkyfieldPlayback(0);
    });

    expect(
      getSkyfieldDrawing()?.scene.bodies.map((body) => body.slug),
    ).toStrictEqual(["sun"]);
    expect(getSkyfieldDrawing()?.frame.rotationDegrees).toBe(-120);

    // Paused, every change is drawn at once.
    act(() => {
      toggleSkyfieldPlayback();
    });

    // Reduced motion snaps the camera without scheduling frames
    reduceMotion();
    router.search = {
      layout: "skyfield",
      "skyfield.altBottom": 10,
      "skyfield.lon": -74,
      "skyfield.vFov": 90,
    };
    draw();

    expect(getSkyfieldDrawing()?.frame).toMatchObject({
      rotationDegrees: -120,
      zoom: 1,
    });

    // A new almanac redraws what the canvas is given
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

    expect(getSkyfieldDrawing()?.scene.almanac?.bodies).toStrictEqual(["sun"]);

    act(() => {
      publishSkyfieldAlmanac(EMPTY_SKYFIELD_ALMANAC);
    });

    expect(getSkyfieldDrawing()?.scene.almanac).toBeUndefined();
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

    mountCamera(buildSky({ mars: [300, 200], venus: [-100, 50] }));

    run(1);

    expect(offCenter("mars")).toBeGreaterThan(1);
    expect(run()).toBe(0);
    expect(offCenter("mars")).toBeLessThan(1);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it("is centered in the first frame with reduced motion", () => {
    const run = controlFrames();

    reduceMotion();
    router.search = focused("body:mars");

    const { draw } = mountCamera(buildSky({ mars: [300, 200] }));

    run(1);

    expect(offCenter("mars")).toBeLessThan(1);

    draw(buildSky({ mars: [-200, 100] }));
    run(1);

    expect(offCenter("mars")).toBeLessThan(1);
  });

  it("keeps the link's zoom while centered", () => {
    const run = controlFrames();

    reduceMotion();
    router.search = focused("body:mars", { "skyfield.vFov": 20 });

    mountCamera(buildSky({ mars: [300, 200] }));

    run(1);

    expect(cameraOf()).toHaveProperty("zoom", 4.5);
    expect(offCenter("mars")).toBeLessThan(1);
  });

  it("holds the pose while the target is off the sky and follows its return", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    const { draw } = mountCamera(buildSky({ mars: [300, 200] }));

    run();
    const held = cameraOf();

    draw(buildSky({ venus: [-100, 50] }));
    run();

    expect(cameraOf()).toStrictEqual(held);

    draw(buildSky({ mars: [-300, 100] }));

    expect(run()).toBe(0);
    expect(offCenter("mars")).toBeLessThan(1);
  });

  it("holds the pose under reduced motion while the target is off the sky", () => {
    const run = controlFrames();

    reduceMotion();
    router.search = focused("body:mars");

    const { draw } = mountCamera(buildSky({ mars: [300, 200] }));
    run(1);
    const held = cameraOf();

    draw(buildSky({ venus: [-100, 50] }));
    run(1);

    expect(cameraOf()).toStrictEqual(held);
  });

  it.each([false, true])(
    "takes the link's zoom while the target is off the sky, reduced motion %s",
    (reduced) => {
      const run = controlFrames();

      if (reduced) {
        reduceMotion();
      }

      router.search = focused("body:mars");

      const { draw } = mountCamera(buildSky({ mars: [300, 200] }));

      run();
      draw(buildSky({ venus: [-100, 50] }));
      run();

      const spin = (): number | undefined =>
        getSkyfieldDrawing()?.frame.rotationDegrees;
      const held = spin();

      // Two presses of a zoom control, one after the other.
      for (const [verticalFieldOfView, scale] of [
        [45, 2],
        [30, 3],
      ] as const) {
        router.search = {
          ...focused("body:mars"),
          "skyfield.vFov": verticalFieldOfView,
        };
        draw();

        expect(run()).toBe(0);
        expect(cameraOf()).toHaveProperty("zoom", scale);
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
    const at = [6.752, -16.72] as const;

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
    router.search = focused("star:32349", { filter: [dateRule("2026-12-01")] });

    const { draw } = mountCamera(buildSky({}, { lst: 40 }));

    run();
    const first = toScreen(at);

    router.search = focused("star:32349", { filter: [dateRule("2026-06-01")] });
    draw(buildSky({}, { lst: 220 }));
    run();
    const second = toScreen(at);

    expect(Math.hypot(first.x - 500, first.y - 400)).toBeLessThan(1);
    expect(Math.hypot(second.x - 500, second.y - 400)).toBeLessThan(1);
  });

  it("eases in during playback, then stays exactly centered, and eases to a new target", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    const { draw } = mountCamera(
      buildSky({ mars: [300, 200], venus: [-100, 50] }),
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

      expect(offCenter("mars")).toBeLessThan(1);

      run(1);

      expect(offCenter("mars")).toBeLessThan(1);
    }

    router.search = focused("body:venus");
    draw();
    step();
    run(1);

    expect(offCenter("venus")).toBeGreaterThan(1);

    for (let frame = 0; frame < 60; frame += 1) {
      step();
      run(1);
    }

    step();

    expect(offCenter("venus")).toBeLessThan(1);

    act(() => {
      toggleSkyfieldPlayback();
    });

    expect(run()).toBe(0);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it("draws the camera with its bodies in each playback frame", () => {
    const frames = controlFrames();

    router.search = focused("body:moon");

    mountCamera(buildSky({ moon: [100, 0] }));
    const advance = playBodies((day) => ({ moon: [day, 3 * day] }));

    for (let step = 0; step < 90; step += 1) {
      advance();
      frames(1);
    }

    // The almanac redraws discs and lines here, before another frame can run.
    for (let step = 0; step < 5; step += 1) {
      const before = cameraOf();

      advance();

      expect(cameraOf()).not.toStrictEqual(before);
      expect(offCenter("moon")).toBeLessThan(0.5);
    }
  });

  it("keeps every body of an aspect in the viewport through playback", () => {
    const run = controlFrames();

    router.search = focused("aspect:grand_trine:jupiter:mars:venus");

    mountCamera(
      buildSky({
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
        expect(offCenter(slug)).toBeLessThan(400);
      }

      run(1);
    }
  });

  it("publishes each playback frame once, with the almanac its clock dates", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    mountCamera(buildSky({ mars: [300, 200] }));
    const step = playBodies((day) => ({ mars: [2 + day, 10 + day] }));
    let almanac = EMPTY_SKYFIELD_ALMANAC;
    let published = 0;
    // As the sky hook does when the clock is synced to the interface.
    const offPlayback = subscribeSkyfieldPlayback(() => {
      almanac = { ...EMPTY_SKYFIELD_ALMANAC };
      publishSkyfieldAlmanac(almanac);
    });
    const offDrawing = subscribeSkyfieldDrawing(() => {
      published += 1;
    });
    const counts: number[] = [];
    const startMs = Date.now();

    for (let frame = 0; frame < 20; frame += 1) {
      published = 0;
      vi.spyOn(Date, "now").mockReturnValue(startMs + frame * 1000);
      step();
      run(1);
      counts.push(published);
    }

    offPlayback();
    offDrawing();

    expect(counts).toStrictEqual(Array.from({ length: 20 }, () => 1));
    expect(getSkyfieldDrawing()?.scene.almanac).toBe(almanac);
  });

  it("stops following on release and keeps following through a zoom", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    const { draw } = mountCamera(buildSky({ mars: [300, 200] }));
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
    // Playing, the next playback frame draws it.
    step();

    expect(cameraOf()).toHaveProperty("zoom", 2);
    expect(offCenter("mars")).toBeLessThan(1);

    step();
    run(1);

    expect(cameraOf()).toHaveProperty("zoom", 2);
    expect(offCenter("mars")).toBeLessThan(1);

    act(() => {
      publishLiveSkyfieldCamera(
        { altitudeDegrees: 20, longitudeDegrees: -30, zoom: 1 },
        "release",
      );
    });
    step();
    const released = cameraOf();

    for (let frame = 0; frame < 30; frame += 1) {
      step();
      run(1);
    }

    expect(cameraOf()).toStrictEqual(released);

    // A change of the link's camera lets the link decide again.
    router.search = focused("body:mars", { "skyfield.vFov": 45 });
    draw();

    for (let frame = 0; frame < 60; frame += 1) {
      step();
      run(1);
    }

    expect(offCenter("mars")).toBeLessThan(1);
  });

  it("draws what waited for a playback frame once playback pauses or stalls", () => {
    const run = controlFrames();

    router.search = { layout: "skyfield", "skyfield.lon": -74 };

    mountCamera(buildSky({ mars: [300, 200] }));
    const step = playBodies((day) => ({ mars: [2 + day, 10 + day] }));
    let published = 0;
    const offDrawing = subscribeSkyfieldDrawing(() => {
      published += 1;
    });
    const publishZoom = (zoom: number): void => {
      act(() => {
        publishLiveSkyfieldCamera(
          { altitudeDegrees: 20, longitudeDegrees: -30, zoom },
          "zoom",
        );
      });
    };

    step();
    published = 0;
    publishZoom(2);

    expect(published).toBe(0);

    // Past the last keyframe it holds, the clock stalls.
    act(() => {
      clearSkyfieldPlaybackKeyframes();
      storeSkyfieldPlaybackKeyframe({
        bodies: [buildBody("mars", 2, 10)],
        timeMs: PLAYBACK_START,
      });
    });
    published = 0;
    act(() => {
      advanceSkyfieldPlayback(1 / 30);
    });

    expect(published).toBe(1);
    expect(cameraOf()).toHaveProperty("zoom", 2);

    act(() => {
      storeSkyfieldPlaybackKeyframe({
        bodies: [buildBody("mars", 3, 11)],
        timeMs: PLAYBACK_START + DAY,
      });
    });
    step();
    published = 0;
    publishZoom(3);

    expect(published).toBe(0);

    act(() => {
      toggleSkyfieldPlayback();
    });

    expect(published).toBeGreaterThan(0);
    expect(cameraOf()).toHaveProperty("zoom", 3);

    run();
    offDrawing();
  });

  it("stays centered when a pinch is written during playback", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    const { draw } = mountCamera(buildSky({ mars: [300, 200] }));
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

      expect(offCenter("mars")).toBeLessThan(1);
    }
  });

  it("keeps a previewed zoom within the camera's limits", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    mountCamera(buildSky({ mars: [300, 200] }));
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

    expect(cameraOf()).toHaveProperty("zoom", 12);

    zoom(0.01);

    expect(cameraOf()).toHaveProperty("zoom", 0.2);
  });

  it("takes up the target again when told to follow", () => {
    const run = controlFrames();

    router.search = focused("body:mars");

    mountCamera(buildSky({ mars: [300, 200] }));
    const pose = { altitudeDegrees: 20, longitudeDegrees: -30, zoom: 1 };

    run();
    act(() => {
      publishLiveSkyfieldCamera(pose, "zoom");
      publishLiveSkyfieldCamera(pose, "release");
    });
    run();

    expect(offCenter("mars")).toBeGreaterThan(1);

    act(() => {
      publishLiveSkyfieldCamera(pose, "follow");
    });
    run();

    expect(offCenter("mars")).toBeLessThan(1);
    // The target's own zoom, not the previewed one
    expect(cameraOf()).toHaveProperty("zoom", 1.8);
  });

  it.each([false, true])(
    "frames the focus again on a new map, with reduced motion %s",
    (isReduced) => {
      const run = controlFrames();
      const sky = buildSky({ mars: [300, 200] });
      let options = createSkyfieldOptions({
        interactive: true,
        projection: "mollweide",
      });

      if (isReduced) reduceMotion();

      router.search = { layout: "skyfield", "skyfield.focus": "body:mars" };

      const { rerender } = renderHook(() =>
        useSkyfieldCamera({ options, sky }),
      );

      run();

      expect(getSkyfieldCameraPose()?.altitudeDegrees).toBe(0);

      // The link's own camera is the same for both, so only the map says so.
      options = createSkyfieldOptions({
        interactive: true,
        projection: "mercator",
      });
      rerender();
      run();

      expect(getSkyfieldCameraPose()?.altitudeDegrees).toBeCloseTo(
        sky.bodies[0]?.declinationDegrees ?? Number.NaN,
        1,
      );
    },
  );

  it("ignores the focus outside the Skyfield layout", () => {
    const run = controlFrames();

    router.search = { layout: "calendar-month", "skyfield.focus": "body:mars" };

    mountCamera(buildSky({ mars: [300, 200] }));

    run();

    expect(cameraOf()).toBeUndefined();
    expect(getSkyfieldCameraPose()).toBeUndefined();
  });

  it("publishes the pose of every frame only while the Skyfield layout is mounted", () => {
    reduceMotion();
    router.search = { layout: "skyfield", "skyfield.vFov": 45 };

    const { draw, unmount } = mountCamera(buildSky({}));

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
