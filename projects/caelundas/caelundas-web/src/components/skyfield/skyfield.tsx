import { SkyfieldAnimation } from "./components/skyfield-animation/skyfield-animation";
import { useSkyfieldCamera } from "./hooks/use-skyfield-camera/use-skyfield-camera";
import { useSkyfieldOpacity } from "./hooks/use-skyfield-opacity/use-skyfield-opacity";
import { useSkyfield } from "./hooks/use-skyfield/use-skyfield";

import type { ReactNode } from "react";

// 🔖 Type

/** Where the sky is placed. */
export interface SkyfieldProperties {
  className?: string;
}

// 🧩 Component

/**
 * Loads the link's sky and moves its camera. Only the animation inside renders each frame.
 */
export function Skyfield(properties: Readonly<SkyfieldProperties>): ReactNode {
  const { className } = properties;

  // 🪝 Hooks
  const { options, sky } = useSkyfield();
  const { skyOpacity } = useSkyfieldOpacity();
  useSkyfieldCamera({ options, sky });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skyfield"
      style={{ opacity: skyOpacity }}
    >
      <SkyfieldAnimation className="size-full" />
    </div>
  );
}
