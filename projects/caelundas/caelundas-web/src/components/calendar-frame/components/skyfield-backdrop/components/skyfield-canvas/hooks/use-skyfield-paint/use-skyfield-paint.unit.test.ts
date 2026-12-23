import { act, renderHook } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { describe, expect, it, vi } from "vitest";

import { installAnimations } from "../../../../../../../../../testing/browser/animations";
import { installRecordingContext } from "../../../../../../../../../testing/browser/recording-context";
import { createSkyfieldFrame } from "../../../../../../../../../testing/browser/skyfield-scene";
import { setReducedMotion } from "../../../../../../../../../testing/browser/viewport";
import { toDiscFrame } from "../use-skyfield-view/skyfield-view.utilities";

import { loadSkyfieldIcon } from "./skyfield-icon.utilities";
import { useSkyfieldPaint } from "./use-skyfield-paint";

const properties = {
  drawn: createSkyfieldFrame(),
  drift: false,
  frame: createSkyfieldFrame(),
  period: 100,
  shapes: [],
};

/** The degrees a keyframe turns the element. */
function degreesOf(keyframe: Keyframe | undefined): number {
  return Number.parseFloat(String(keyframe?.["rotate"]));
}

/** A window of a size, its pole above it, drifting once every 360 seconds. */
function driftingProperties(width: number, height: number): typeof properties {
  const frame = createSkyfieldFrame({
    pole: { x: width / 2, y: -200 },
    viewport: { height, width },
  });

  return {
    ...properties,
    drawn: toDiscFrame(frame),
    drift: true,
    frame,
    period: 360,
  };
}

/** Paints a canvas with what is given, answering both. */
function paintDrifting(given: typeof properties): {
  canvas: HTMLCanvasElement;
  view: { unmount: () => void };
} {
  const canvas = document.createElement("canvas");
  const view = renderHook(() => {
    const painted = useSkyfieldPaint(given);

    painted.canvasReference.current ??= canvas;

    return painted;
  });

  return { canvas, view };
}

describe(useSkyfieldPaint, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldPaint(properties));

    expect(result.current).toStrictEqual({
      canvasReference: { current: null },
    });
  });

  it("repaints for an icon that arrives before it has subscribed", () => {
    const image = document.createElement("img");

    // `new Image()` answers with what the stubbed function returns.
    /** Every new image is the one the test watches. */
    function createImage(): HTMLImageElement {
      return image;
    }

    vi.stubGlobal("Image", createImage);

    const recording = installRecordingContext();
    const view = renderHook(() => {
      const painted = useSkyfieldPaint(properties);

      painted.canvasReference.current ??= document.createElement("canvas");

      // As a first paint does, before any passive effect has run.
      useLayoutEffect(() => {
        loadSkyfieldIcon("early.svg");
        image.dispatchEvent(new Event("load"));
      }, []);

      return painted;
    });

    // The load repainted the canvas.
    expect(view.result.current.canvasReference.current?.width).toBe(800);
    expect(recording.named("clearRect").length).toBeGreaterThan(0);

    vi.unstubAllGlobals();
  });

  it("repaints at a new pixel ratio, and stops listening with the canvas", () => {
    const listeners = new Set<() => void>();

    vi.spyOn(globalThis, "matchMedia").mockReturnValue({
      addEventListener: (_type: string, listener: () => void) => {
        listeners.add(listener);
      },
      matches: false,
      removeEventListener: (_type: string, listener: () => void) => {
        listeners.delete(listener);
      },
    } as unknown as MediaQueryList);
    installRecordingContext();
    vi.stubGlobal("devicePixelRatio", 1);
    const canvas = document.createElement("canvas");
    const view = renderHook(() => {
      const painted = useSkyfieldPaint(properties);

      painted.canvasReference.current ??= canvas;

      return painted;
    });

    expect(canvas.width).toBe(800);

    vi.stubGlobal("devicePixelRatio", 2);
    act(() => {
      // A copy: each listener joins the set again as it subscribes again.
      const subscribed = [...listeners];

      for (const listener of subscribed) {
        listener();
      }
    });

    expect(canvas.width).toBe(1600);

    view.unmount();

    expect(listeners.size).toBe(0);

    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
  ])(
    "covers a %ix%i window and its turn at a 2x screen's full ratio",
    (width, height) => {
      const animations = installAnimations();

      installRecordingContext();
      vi.stubGlobal("devicePixelRatio", 2);

      const { canvas } = paintDrifting(driftingProperties(width, height));
      const margin = -Number.parseFloat(canvas.style.left);
      const reach = Math.ceil(Math.hypot(width / 2, height + 200));
      const [from, to] = animations[0]?.keyframes ?? [];
      const span = degreesOf(from) - degreesOf(to);

      expect([canvas.width, canvas.height]).toStrictEqual([
        2 * (width + 2 * margin),
        2 * (height + 2 * margin),
      ]);
      expect(canvas.width * canvas.height).toBeLessThanOrEqual(16_777_216);
      expect(canvas.style.top).toBe(canvas.style.left);
      expect(canvas.style.transformOrigin).toBe(
        [`${String(width / 2 + margin)}px`, `${String(margin - 200)}px`].join(
          " ",
        ),
      );
      // The corners stay covered half the span either way.
      expect(margin).toBeGreaterThanOrEqual(
        2 * reach * Math.sin((span * Math.PI) / 720) - 1e-6,
      );
      expect(span).toBeGreaterThanOrEqual(1);
      expect(span).toBeLessThan(5.2);
      expect(animations[0]?.duration).toBeCloseTo(span * 1000);

      vi.unstubAllGlobals();
    },
  );

  it("drops the ratio only for a window past the cap by itself", () => {
    installRecordingContext();
    vi.stubGlobal("devicePixelRatio", 2);

    const { canvas } = paintDrifting(driftingProperties(3840, 2160));

    expect(canvas.width / Number.parseFloat(canvas.style.width)).toBeLessThan(
      2,
    );
    expect(canvas.width * canvas.height).toBeLessThanOrEqual(16_777_216);

    vi.unstubAllGlobals();
  });

  it("paints at the next turn when a span ends, without a jump", () => {
    const animations = installAnimations();
    const now = vi.spyOn(performance, "now").mockReturnValue(0);
    const recording = installRecordingContext();

    paintDrifting(driftingProperties(800, 600));

    const [from, to] = animations[0]?.keyframes ?? [];
    const span = degreesOf(from) - degreesOf(to);

    // At 360 seconds a turn the sky takes a second a degree.
    now.mockReturnValue(span * 1000);
    act(() => {
      animations[0]?.finish();
    });

    const [first, second] = recording
      .named("rotate")
      .map((call) => (Number(call.args[0]) * 180) / Math.PI);

    expect(animations).toHaveLength(2);
    expect(animations[0]?.cancelled).toBe(true);
    // The canvas and the element together stand where they did.
    expect(Number(second) + degreesOf(animations[1]?.keyframes[0])).toBeCloseTo(
      Number(first) + degreesOf(to),
    );
  });

  it("pauses in a hidden tab and takes up the turn on return", () => {
    const animations = installAnimations();
    const now = vi.spyOn(performance, "now").mockReturnValue(0);
    const recording = installRecordingContext();
    const hide = (hidden: boolean): void => {
      vi.spyOn(document, "visibilityState", "get").mockReturnValue(
        hidden ? "hidden" : "visible",
      );
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });
    };

    paintDrifting(driftingProperties(800, 600));
    now.mockReturnValue(1000);
    hide(true);

    expect(animations[0]?.paused).toBe(true);
    expect(animations).toHaveLength(1);

    now.mockReturnValue(60_000);
    hide(false);

    const [first, second] = recording
      .named("rotate")
      .map((call) => (Number(call.args[0]) * 180) / Math.PI);

    // One second was seen, so the sky is one degree further on.
    expect(Number(second)).toBeCloseTo(Number(first) - 1);
    expect(animations).toHaveLength(2);

    vi.restoreAllMocks();
  });

  it("paints the window alone and turns nothing under reduced motion", () => {
    const animations = installAnimations();

    installRecordingContext();
    setReducedMotion(true);

    const { canvas } = paintDrifting(driftingProperties(800, 600));

    expect(animations).toHaveLength(0);
    expect([canvas.width, canvas.height, canvas.style.left]).toStrictEqual([
      800,
      600,
      "0px",
    ]);
  });

  // The API answers these where the pole is at or below the window's middle.
  it.each([-5645, 0])("keeps the sky still for a period of %d", (period) => {
    const animations = installAnimations();

    installRecordingContext();

    const { canvas } = paintDrifting({
      ...driftingProperties(800, 600),
      period,
    });

    expect(animations).toHaveLength(0);
    expect([canvas.width, canvas.height]).toStrictEqual([800, 600]);
  });

  it("stops the turn with the canvas", () => {
    const animations = installAnimations();

    installRecordingContext();
    paintDrifting(driftingProperties(800, 600)).view.unmount();

    expect(animations.at(-1)?.cancelled).toBe(true);
  });
});
