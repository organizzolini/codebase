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

  it.each([
    ["the Sun on the south pole's own map", "stereographic", -10],
    ["nothing off a half-sky map, holding the view", "orthographic", 90],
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
