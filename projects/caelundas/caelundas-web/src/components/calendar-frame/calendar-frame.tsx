import { Skyfield } from "../skyfield/skyfield";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Document content rendered over the sky.
 */
export interface CalendarFrameProperties {
  children?: ReactNode;
  className?: string;
}

// 🧩 Component

/**
 * Mounts the sky behind the active route content.
 */
export function CalendarFrame(
  properties: Readonly<CalendarFrameProperties>,
): ReactNode {
  const { children, className } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-frame"
    >
      <Skyfield className="transition-opacity duration-700 motion-reduce:transition-none pointer-events-none fixed inset-0 -z-10 overflow-hidden" />
      {children}
    </div>
  );
}
