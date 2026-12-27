import { useLayoutEffect } from "react";

import { useSkyfieldStore } from "../../hooks/use-skyfield-store/use-skyfield-store";

import { useSkyfieldBodies } from "./hooks/use-skyfield-bodies/use-skyfield-bodies";
import { useSkyfieldPaint } from "./hooks/use-skyfield-paint/use-skyfield-paint";
import { useSkyfieldShapes } from "./hooks/use-skyfield-shapes/use-skyfield-shapes";
import { useSkyfieldView } from "./hooks/use-skyfield-view/use-skyfield-view";
import { useSkyfieldWheel } from "./hooks/use-skyfield-wheel/use-skyfield-wheel";

import type { SkyfieldOptions } from "../../hooks/use-skyfield/use-skyfield.types";
import type { SkyfieldFrame } from "./hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldScene } from "./skyfield-canvas.types";
import type { ReactNode } from "react";

// 🔖 Type

/** What one canvas of sky is drawn from. */
export interface SkyfieldCanvasProperties {
  className?: string;
  frame: SkyfieldFrame;
  options: SkyfieldOptions;
  scene: SkyfieldScene;
}

// 🧩 Component

/**
 * Draws one instant of the sky on a canvas, hidden from assistive technology.
 */
export function SkyfieldCanvas(
  properties: Readonly<SkyfieldCanvasProperties>,
): ReactNode {
  const { className, frame, options, scene } = properties;
  const { almanac, highlight, symbols } = scene;

  // 🪝 Hooks
  const { publishSkyfieldProjection } = useSkyfieldStore();
  const { view } = useSkyfieldView({ frame, scene });
  const { wheelShapes } = useSkyfieldWheel({ options, symbols, view });
  const { bodyShapes } = useSkyfieldBodies({
    almanac,
    highlight,
    symbols,
    view,
  });
  const { shapes } = useSkyfieldShapes({
    bodyShapes,
    highlight,
    options,
    view,
    wheelShapes,
  });
  const { canvasReference } = useSkyfieldPaint({ frame, shapes });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // After the paint above, what a pointer reads.
  useLayoutEffect(() => {
    const canvas = canvasReference.current;

    if (canvas) {
      publishSkyfieldProjection({ canvas, view, wheelShapes });
    }
  }, [canvasReference, publishSkyfieldProjection, wheelShapes, view]);

  useLayoutEffect(
    () => () => {
      publishSkyfieldProjection();
    },
    [publishSkyfieldProjection],
  );

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skyfield-canvas"
    >
      <canvas
        ref={canvasReference}
        className="max-w-none"
      />
    </div>
  );
}
