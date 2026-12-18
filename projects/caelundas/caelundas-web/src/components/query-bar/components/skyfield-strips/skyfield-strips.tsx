import { QueryStripView } from "../query-strip/query-strip-view";

import { useSkyfieldStrips } from "./hooks/use-skyfield-strips/use-skyfield-strips";

import type { ReactNode } from "react";

// 🔖 Type

/** Properties for the skyfield toolbar strips. */
export interface SkyfieldStripsProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders the Skyfield-specific toolbar strips: Points, Lines, Altitude, Longitude, and Zoom.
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
        <QueryStripView
          key={model.title}
          model={model}
        />
      ))}
    </div>
  );
}
