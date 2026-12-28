import { useSyncExternalStore } from "react";

import { useSkyfieldStore } from "../../hooks/use-skyfield-store/use-skyfield-store";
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
  const {
    getSkyfieldDrawing,
    getSkyfieldHighlight,
    subscribeSkyfieldDrawing,
    subscribeSkyfieldHighlight,
  } = useSkyfieldStore();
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
          frame={drawing.frame}
          options={drawing.options}
          scene={{ ...drawing.scene, highlight }}
        />
      )}
    </div>
  );
}
