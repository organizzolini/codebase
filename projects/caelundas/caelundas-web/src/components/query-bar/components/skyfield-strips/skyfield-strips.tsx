import { QueryStrip } from "@codebase/presentation";

import { SKYFIELD_MENUS } from "../../query-string.constants";

import { useSkyfieldStrips } from "./hooks/use-skyfield-strips/use-skyfield-strips";

import type { ReactNode } from "react";

// 🔖 Type

/** Properties for the skyfield toolbar strips. */
export interface SkyfieldStripsProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders Skyfield toolbar strips: Altitude, Longitude, Zoom, Focus, and Play.
 */
export function SkyfieldStrips(
  properties: Readonly<SkyfieldStripsProperties>,
): ReactNode {
  const { className } = properties;

  // 🪝 Hooks
  const { strips } = useSkyfieldStrips();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skyfield-strips"
    >
      {strips.map((model) => (
        <QueryStrip
          key={model.title}
          menus={SKYFIELD_MENUS}
          model={model}
        />
      ))}
    </div>
  );
}
