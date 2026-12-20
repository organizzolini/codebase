import { useSkyfieldCamera } from "./components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera";
import { useSkyfieldOpacity } from "./components/skyfield-backdrop/hooks/use-skyfield-opacity/use-skyfield-opacity";
import { useSkyfield } from "./components/skyfield-backdrop/hooks/use-skyfield/use-skyfield";
import { SkyfieldBackdrop } from "./components/skyfield-backdrop/skyfield-backdrop";
import { BACKDROP_CLASS_NAME } from "./components/skyfield-backdrop/skyfield-backdrop.constants";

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
  const { sky } = useSkyfield();
  const { skyOpacity } = useSkyfieldOpacity();
  const { contentRef: contentReference } = useSkyfieldCamera({ sky });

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
      <SkyfieldBackdrop
        className={BACKDROP_CLASS_NAME}
        contentRef={contentReference}
        opacity={skyOpacity}
        sky={sky}
      />
      {children}
    </div>
  );
}
