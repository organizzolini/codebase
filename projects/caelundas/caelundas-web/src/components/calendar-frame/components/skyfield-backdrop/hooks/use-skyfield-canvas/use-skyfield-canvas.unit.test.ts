import { act, render, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldStar,
  createSkyfieldStyle,
} from "../../../../../../../testing/browser/skyfield-scene";
import { setReducedMotion } from "../../../../../../../testing/browser/viewport";

import { useSkyfieldCanvas } from "./use-skyfield-canvas";

import type { RecordingContext } from "../../../../../../../testing/browser/recording-context";
import type { UseSkyfieldCanvasProperties } from "./use-skyfield-canvas.types";

const properties: UseSkyfieldCanvasProperties = {
  drift: true,
  frame: createSkyfieldFrame(),
  scene: createSkyfieldScene(),
  style: createSkyfieldStyle(),
};

/** Mounts the hook, answering its canvas and a way to change its props. */
function mount(overrides: Partial<UseSkyfieldCanvasProperties> = {}): {
  canvas: HTMLCanvasElement;
  update: (next: Partial<UseSkyfieldCanvasProperties>) => void;
} {
  let current = { ...properties, ...overrides };
  const view = render(createElement(SkyfieldCanvas, current));
  const canvas = view.container.querySelector("canvas");

  if (canvas === null) {
    throw new Error("The hook mounted no canvas");
  }

  return {
    canvas,
    update: (next) => {
      current = { ...current, ...next };
      view.rerender(createElement(SkyfieldCanvas, current));
    },
  };
}

/** Hides or shows the tab. */
function setHidden(hidden: boolean): void {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(
    hidden ? "hidden" : "visible",
  );
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

/** The hook's canvas, mounted. */
function SkyfieldCanvas(
  props: Readonly<UseSkyfieldCanvasProperties>,
): ReturnType<typeof createElement> {
  const { canvasRef } = useSkyfieldCanvas(props);

  return createElement("canvas", { ref: canvasRef });
}

describe(useSkyfieldCanvas, () => {
  let recording: RecordingContext;

  beforeEach(() => {
    recording = installRecordingContext();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldCanvas(properties));

    expect(result.current).toStrictEqual({ canvasRef: { current: null } });
  });

  it("draws a drifting sky as a disc about the pole and turns it", () => {
    const { canvas } = mount();

    // The pole at (400, 300) is 500 pixels from the farthest corner.
    expect([canvas.width, canvas.height]).toStrictEqual([1000, 1000]);
    expect([canvas.style.left, canvas.style.top]).toStrictEqual([
      "-100px",
      "-200px",
    ]);
    expect(canvas.style.animation).toContain(
      "100s linear infinite skyfield-drift",
    );
    expect(canvas.style.animationPlayState).toBe("running");
  });

  it("draws a steady sky at the window's size, without turning", () => {
    const { canvas } = mount({ drift: false });

    expect([canvas.width, canvas.height]).toStrictEqual([800, 600]);
    expect(canvas.style.animation).toBe("");
  });

  it("repaints only when something drawn changes", () => {
    const { update } = mount();

    update({});

    expect(recording.named("clearRect")).toHaveLength(1);

    update({ style: createSkyfieldStyle({ lines: false }) });

    expect(recording.named("clearRect")).toHaveLength(2);
  });

  it("redraws on a resize and keeps the turn's phase", () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(0);
    const { canvas, update } = mount();
    const { animation } = canvas.style;

    now.mockReturnValue(25_000);
    update({
      frame: createSkyfieldFrame({ viewport: { height: 600, width: 1000 } }),
    });

    expect(recording.named("clearRect")).toHaveLength(2);
    expect(canvas.style.animation).toBe(animation);

    // A new period a quarter turn in starts a quarter of the way along.
    update({
      scene: createSkyfieldScene({ siderealPeriodSeconds: 200 }),
    });

    expect(canvas.style.animation).toContain("200s linear -50s");
  });

  it("starts the turn afresh for a sky drawn at another angle", () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(0);
    const { canvas, update } = mount();

    const turned = createSkyfieldFrame({ rotationDegrees: -90 });

    now.mockReturnValue(25_000);
    update({ frame: turned });
    update({
      frame: turned,
      scene: createSkyfieldScene({ siderealPeriodSeconds: 200 }),
    });

    // The new drawing already holds the quarter turn made, so none is owed.
    expect(canvas.style.animation).toContain("200s linear infinite");
  });

  it("keeps the star rings when the drifting disc outgrows the window", () => {
    const style = createSkyfieldStyle({ tuning: true });
    const scene = createSkyfieldScene({
      stars: [
        createSkyfieldStar(),
        createSkyfieldStar({ declinationDegrees: -30 }),
      ],
    });
    const recording = installRecordingContext();

    mount({
      frame: createSkyfieldFrame({ starRing: { inner: 0, outer: 120 } }),
      scene,
      style,
    });

    expect(recording.named("arc")).toHaveLength(1);
  });

  it("neither paints nor turns in a hidden tab", () => {
    const { canvas, update } = mount();

    setHidden(true);
    update({ style: createSkyfieldStyle({ lines: false }) });

    expect(recording.named("clearRect")).toHaveLength(1);
    expect(canvas.style.animationPlayState).toBe("paused");

    setHidden(false);

    expect(recording.named("clearRect")).toHaveLength(2);
    expect(canvas.style.animationPlayState).toBe("running");
  });

  it("holds the sky still for reduced motion", () => {
    setReducedMotion(true);

    const { canvas } = mount();

    expect(canvas.style.animation).toBe("");
  });
});
