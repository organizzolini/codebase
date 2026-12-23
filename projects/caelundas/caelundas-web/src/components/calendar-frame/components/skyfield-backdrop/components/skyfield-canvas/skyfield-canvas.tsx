import { useLayoutEffect } from "react";

import { publishSkyfieldProjection } from "../../hooks/use-skyfield-overrides/skyfield-store.utilities";

import { useSkyfieldBodies } from "./hooks/use-skyfield-bodies/use-skyfield-bodies";
import { useSkyfieldLabels } from "./hooks/use-skyfield-labels/use-skyfield-labels";
import { useSkyfieldPaint } from "./hooks/use-skyfield-paint/use-skyfield-paint";
import { useSkyfieldShapes } from "./hooks/use-skyfield-shapes/use-skyfield-shapes";
import { useSkyfieldView } from "./hooks/use-skyfield-view/use-skyfield-view";

import type { SkyfieldFrame } from "./hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldScene, SkyfieldStyle } from "./skyfield-canvas.types";
import type { ReactNode } from "react";

// 🔖 Type

/** What one canvas of sky is drawn from. */
export interface SkyfieldCanvasProperties {
  className?: string;
  /** Draw the whole turning disc once and rotate the element. */
  drift: boolean;
  frame: SkyfieldFrame;
  scene: SkyfieldScene;
  style: SkyfieldStyle;
}

// 🧩 Component

/**
 * Draws one instant of the sky on a canvas, hidden from assistive technology.
 */
export function SkyfieldCanvas(
  properties: Readonly<SkyfieldCanvasProperties>,
): ReactNode {
  const { className, drift, frame, scene, style } = properties;
  const { almanac, highlight, symbols } = scene;

  // 🪝 Hooks
  const { view } = useSkyfieldView({ drift, frame, scene });
  const { labelShapes } = useSkyfieldLabels({ style, symbols, view });
  const { bodyShapes } = useSkyfieldBodies({
    almanac,
    highlight,
    style,
    symbols,
    view,
  });
  const { shapes } = useSkyfieldShapes({
    bodyShapes,
    highlight,
    labelShapes,
    style,
    view,
  });
  const { canvasReference } = useSkyfieldPaint({
    drawn: view.frame,
    drift,
    frame,
    period: scene.sky.siderealPeriodSeconds,
    shapes,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // After the paint above, what a pointer reads.
  useLayoutEffect(() => {
    const canvas = canvasReference.current;

    if (canvas) {
      // A turning disc is not where its view says, so a pointer reads nothing.
      publishSkyfieldProjection(
        drift ? undefined : { canvas, labelShapes, view },
      );
    }
  }, [canvasReference, drift, labelShapes, view]);

  useLayoutEffect(
    () => () => {
      publishSkyfieldProjection();
    },
    [],
  );

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skyfield-canvas"
    >
      <canvas ref={canvasReference} />
    </div>
  );
}
