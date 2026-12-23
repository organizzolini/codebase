import { useSyncExternalStore } from "react";

import { paintSkyfieldTuning } from "./components/skyfield-canvas/hooks/use-skyfield-paint/skyfield-paint.utilities";
import { SkyfieldCanvas } from "./components/skyfield-canvas/skyfield-canvas";
import {
  getSkyfieldDrawing,
  getSkyfieldHighlight,
  subscribeSkyfieldDrawing,
  subscribeSkyfieldHighlight,
} from "./hooks/use-skyfield-overrides/skyfield-store.utilities";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * How the backdrop is placed.
 */
export interface SkyfieldBackdropProperties {
  className?: string;
  /**
   * How opaque the sky is drawn, from 0 to 1; opaque without it.
   */
  opacity?: number | undefined;
}

// 🧩 Component

/**
 * Renders the skyfield behind the page, hidden from assistive technology. Each
 * new frame renders only this.
 */
export function SkyfieldBackdrop(
  properties: Readonly<SkyfieldBackdropProperties>,
): ReactNode {
  const { className, opacity } = properties;

  // 🪝 Hooks
  const drawing = useSyncExternalStore(
    subscribeSkyfieldDrawing,
    getSkyfieldDrawing,
    getSkyfieldDrawing,
  );
  const highlight = useSyncExternalStore(
    subscribeSkyfieldHighlight,
    getSkyfieldHighlight,
    getSkyfieldHighlight,
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skyfield-backdrop"
      style={opacity === undefined ? undefined : { opacity }}
    >
      <div
        className="size-full"
        style={drawing && { background: drawing.background }}
      >
        {drawing && (
          <SkyfieldCanvas
            drift={drawing.drift}
            frame={drawing.frame}
            scene={{ ...drawing.scene, highlight }}
            style={drawing.style}
          />
        )}
        {drawing?.tuned && (
          <canvas
            ref={(canvas) => {
              if (canvas && drawing.tuned) {
                paintSkyfieldTuning(canvas, drawing.tuned, drawing.frame);
              }
            }}
            className="absolute inset-0"
            data-testid="skyfield-tuning"
          />
        )}
      </div>
    </div>
  );
}
