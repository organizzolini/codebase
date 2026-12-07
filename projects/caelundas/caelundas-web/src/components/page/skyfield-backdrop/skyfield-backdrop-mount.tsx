import { useSkyfieldOpacity } from "../../../hooks/skyfield/use-skyfield/hooks/use-skyfield-opacity/use-skyfield-opacity";
import { useSkyfield } from "../../../hooks/skyfield/use-skyfield/use-skyfield";

import { SkyfieldBackdrop } from "./skyfield-backdrop";
import { BACKDROP_CLASS_NAME } from "./skyfield-backdrop.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * How the mounted backdrop is placed.
 */
export interface SkyfieldBackdropMountProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders the skyfield the link asks for behind the page; draws nothing until the sky is built in the browser.
 */
export function SkyfieldBackdropMount(
  properties: Readonly<SkyfieldBackdropMountProperties>,
): ReactNode {
  const { className } = properties;

  // 🪝 Hooks
  const { sky } = useSkyfield();
  const { skyOpacity } = useSkyfieldOpacity();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skyfield-backdrop-mount"
    >
      <SkyfieldBackdrop
        className={BACKDROP_CLASS_NAME}
        opacity={skyOpacity}
        sky={sky}
      />
    </div>
  );
}
