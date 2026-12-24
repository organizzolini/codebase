import { useSyncExternalStore } from "react";

import {
  getSkyfieldDrawing,
  getSkyfieldHighlight,
  subscribeSkyfieldDrawing,
  subscribeSkyfieldHighlight,
} from "../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import { paintSkyfieldTuning } from "../skyfield-canvas/hooks/use-skyfield-paint/skyfield-paint.utilities";
import { SkyfieldCanvas } from "../skyfield-canvas/skyfield-canvas";

import type { ReactNode } from "react";

// 🔖 Type

/** Where the animated sky is placed. */
export interface SkyfieldAnimationProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders again for each frame the camera publishes, drawing it on the canvas.
 */
export function SkyfieldAnimation(
  properties: Readonly<SkyfieldAnimationProperties>,
): ReactNode {
  const { className } = properties;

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
      className={className}
      data-testid="skyfield-animation"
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
  );
}
