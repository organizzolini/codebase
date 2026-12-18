import { SkyfieldBackdropMount } from "./components/skyfield-backdrop/skyfield-backdrop-mount";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Document content rendered over the skyfield backdrop.
 */
export interface CalendarFrameProperties {
  children?: ReactNode;
  className?: string;
}

// 🧩 Component

/**
 * Mounts the skyfield backdrop behind the active route content.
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
      <SkyfieldBackdropMount />
      {children}
    </div>
  );
}
