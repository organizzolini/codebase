import { useNightSkyOpacity } from "../../../hooks/calendar/use-night-sky/hooks/use-night-sky-opacity/use-night-sky-opacity";
import { useNightSky } from "../../../hooks/calendar/use-night-sky/use-night-sky";

import { NightSkyBackdrop } from "./night-sky-backdrop";
import { BACKDROP_CLASS_NAME } from "./night-sky-backdrop.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * How the mounted backdrop is placed.
 */
export interface NightSkyBackdropMountProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders the night sky the link asks for behind the page; draws nothing until the sky is built in the browser.
 */
export function NightSkyBackdropMount(
  properties: Readonly<NightSkyBackdropMountProperties>,
): ReactNode {
  const { className } = properties;

  // 🪝 Hooks
  const { sky } = useNightSky();
  const { skyOpacity } = useNightSkyOpacity();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="night-sky-backdrop-mount"
    >
      <NightSkyBackdrop
        className={BACKDROP_CLASS_NAME}
        opacity={skyOpacity}
        sky={sky}
      />
    </div>
  );
}
