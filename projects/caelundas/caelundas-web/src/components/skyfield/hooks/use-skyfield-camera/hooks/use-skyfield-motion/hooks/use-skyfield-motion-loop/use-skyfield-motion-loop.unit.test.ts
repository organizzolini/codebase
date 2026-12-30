import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createMotionState } from "../../../../../../../../../testing/browser/skyfield-motion";
import { createSkyfieldOptions } from "../../../../../../../../../testing/browser/skyfield-scene";
import { useSkyfieldPlayback } from "../../../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldStore } from "../../../../../use-skyfield-store/use-skyfield-store";

import { useSkyfieldMotionLoop } from "./use-skyfield-motion-loop";

import type {
  SkyfieldDrawn,
  SkyfieldMotionState,
} from "../../../../use-skyfield-camera.types";

const { renderMotionFrame, startMotionLoop } = renderHook(() =>
  useSkyfieldMotionLoop(),
).result.current;
const {
  clearSkyfieldPlaybackKeyframes,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
} = renderHook(() => useSkyfieldPlayback()).result.current;
const {
  getSkyfieldCameraPose,
  getSkyfieldDrawing,
  publishSkyfieldCameraPose,
  publishSkyfieldDrawing,
} = renderHook(() => useSkyfieldStore()).result.current;

/** What a frame of the motion publishes for the canvas. */
function draw(motion: SkyfieldMotionState): SkyfieldDrawn | undefined {
  renderMotionFrame(motion);

  return getSkyfieldDrawing();
}

describe(useSkyfieldMotionLoop, () => {
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    resetSkyfieldPlayback();
    clearSkyfieldPlaybackKeyframes();
    publishSkyfieldDrawing();
    publishSkyfieldCameraPose();
    vi.restoreAllMocks();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldMotionLoop());

    expect(result.current).toStrictEqual({
      createPlaybackListener: expect.any(Function) as unknown,
      renderMotionFrame: expect.any(Function) as unknown,
      startMotionLoop: expect.any(Function) as unknown,
    });
  });

  it("draws nothing without a sky and a window", () => {
    expect(draw(createMotionState())).toBeUndefined();
    expect(
      draw({ ...createMotionState({}), viewport: undefined }),
    ).toBeUndefined();
  });

  it("draws the backdrop where it has turned to, over its gradient, without bodies", () => {
    const drawing = draw(
      createMotionState({
        backgroundBottomColor: "#222222",
        backgroundTopColor: "#111111",
      }),
    );

    expect(drawing).toMatchObject({
      background: "linear-gradient(#111111, #222222)",
      frame: { rotationDegrees: -120 },
      scene: { bodies: [] },
    });
    expect(drawing?.frame.tuning).toBeUndefined();
  });

  it("shrinks the tuning view about the window it marks, and squares its ground", () => {
    const drawing = draw(createMotionState({ debug: true }));

    expect(drawing?.background).toContain("center / 600px 600px no-repeat");
    expect(drawing?.frame.zoom).toBeLessThan(1);
    expect(drawing?.frame.tuning?.backdrop.zoom).toBe(1);
  });

  it("draws the dome with its bodies, the camera and the eased turn", () => {
    const drawing = draw(createMotionState({ interactive: true }));

    expect(drawing).toMatchObject({
      frame: { rotationDegrees: -120, zoom: 0.4 },
      scene: {
        bodies: [{ name: "Sun", point: [2, 10], slug: "sun" }],
      },
    });
  });

  it.each([true, false])(
    "draws the chosen projection and pole, interactive or not: %s",
    (interactive) => {
      const map = { pole: "south", projection: "lambertEqualArea" } as const;

      expect(
        draw(createMotionState({ interactive, ...map }))?.frame,
      ).toMatchObject(map);
    },
  );

  it("draws a cylindrical map about the camera's declination, saying which map it is", () => {
    const motion = createMotionState({
      interactive: true,
      projection: "equirectangular",
      standardParallelDegrees: 30,
    });

    motion.camera = { ...motion.camera, altitudeDegrees: 25 };

    expect(draw(motion)?.frame).toMatchObject({
      centerDeclinationDegrees: 25,
      origin: { x: 400, y: 300 },
      projection: "equirectangular",
      standardParallelDegrees: 30,
    });
    expect(getSkyfieldCameraPose()).toMatchObject({
      altitudeDegrees: 25,
      projection: "equirectangular",
    });
  });

  it("has no tuning view of a cylindrical map", () => {
    const map = { projection: "mercator" } as const;
    const plain = draw(createMotionState(map));
    const tuned = draw(createMotionState({ ...map, debug: true }));

    expect(tuned?.frame).toStrictEqual(plain?.frame);
    expect(tuned?.background).toBe(plain?.background);
  });

  it.each([
    ["the Sun on the south pole's own map", "stereographic", -10],
    ["nothing off a half-sky map, holding the view", "orthographic", 90],
    ["the Sun on a cylindrical map, whatever the pole", "mercator", 10],
  ] as const)("follows %s", (_case, projection, altitude) => {
    const motion = createMotionState({
      interactive: true,
      pole: "south",
      projection,
    });
    const frames: FrameRequestCallback[] = [];

    motion.focus = { kind: "body", slug: "sun" };
    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((frame) =>
      frames.push(frame),
    );
    startMotionLoop(motion);
    frames[0]?.(performance.now() + 16);

    expect(motion.targetCamera.altitudeDegrees).toBeCloseTo(altitude, 6);
  });

  it.each([
    ["orthographic", -60, 0],
    ["mollweide", 60, 0],
    ["equirectangular", 120, 90],
    ["stereographic", 100, 100],
  ] as const)(
    "holds the view on the %s map, within its altitudes, while the target is off it",
    (projection, held, altitudeDegrees) => {
      const motion = createMotionState({ interactive: true, projection });
      const frames: FrameRequestCallback[] = [];

      // As another map left it; no such body is on the sky.
      motion.camera = { ...motion.camera, altitudeDegrees: held };
      motion.focus = { kind: "body", slug: "mars" };
      vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation(
        (frame) => frames.push(frame),
      );
      startMotionLoop(motion);
      frames[0]?.(performance.now() + 16);

      expect(motion.targetCamera).toMatchObject({
        altitudeDegrees,
        longitudeDegrees: -74,
      });
    },
  );

  it.each([
    ["polar", "stereographic", 0.2],
    ["cylindrical", "mercator", 0.15],
  ] as const)(
    "holds the zoom within a %s map's widest while the target is off it",
    (_case, projection, zoom) => {
      const motion = createMotionState({ interactive: true, projection });
      const frames: FrameRequestCallback[] = [];

      motion.camera = { ...motion.camera, zoom: 0.15 };
      motion.focus = { kind: "body", slug: "mars" };
      vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation(
        (frame) => frames.push(frame),
      );
      startMotionLoop(motion);
      frames[0]?.(performance.now() + 16);

      expect(motion.targetCamera.zoom).toBe(zoom);
    },
  );

  describe("behind the page on an ellipse", () => {
    /** Counts the frames the loop asks for, run 16 ms apart. */
    const run = (motion: SkyfieldMotionState): number => {
      const frames: FrameRequestCallback[] = [];
      let count = 0;
      let now = performance.now();

      vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation(
        (frame) => frames.push(frame),
      );
      startMotionLoop(motion);

      for (
        let frame = frames.shift();
        frame && count < 500;
        frame = frames.shift()
      ) {
        count += 1;
        now += 16;
        frame(now);
      }

      return count;
    };

    it.each(["mollweide", "hammer"] as const)(
      "asks for no frame of a %s map at rest",
      (projection) => {
        const motion = createMotionState({ projection });

        expect(run(motion)).toBe(0);
        expect(motion.frameId).toBe(0);
        // The other maps drift for as long as they are watched.
        expect(run(createMotionState({ projection: "mercator" }))).toBe(500);
      },
    );

    it("glides in from the Skyfield layout, then rests at once however slow the drift", () => {
      const layout = createMotionState({
        interactive: true,
        projection: "hammer",
      });
      const from = draw(layout)?.frame;
      const motion = createMotionState({
        pixelsPerSecond: 0.01,
        projection: "hammer",
      });

      motion.transition = from && {
        from,
        progress: 0,
        startedAt: undefined,
        turnDegrees: 0,
      };

      // 1400 ms of 16 ms frames, with one to start from.
      expect(run(motion)).toBe(89);
      expect(motion.frameId).toBe(0);
      expect(getSkyfieldDrawing()?.frame).toStrictEqual(
        draw(createMotionState({ projection: "hammer" }))?.frame,
      );
    });
  });

  it("holds the drawing while the sky is not yet the layout's own", () => {
    const backdrop = createMotionState({});
    const drawing = draw(backdrop);

    expect(
      draw({
        ...backdrop,
        options: createSkyfieldOptions({ interactive: true }),
      }),
    ).toBe(drawing);
  });
});
