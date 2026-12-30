import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@codebase/presentation";

import { OpenLayoutOptions } from "../../../../../layout-calendar/components/open-layout-options/open-layout-options";

import { useAxisDay } from "./hooks/use-axis-day/use-axis-day";

import type { LayoutOpening } from "../../../../../layout-calendar/layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The timeline, its scale, and what opens a day at another.
 */
export interface TimelineDateMenuProperties extends Omit<LayoutOpening, "day"> {
  children?: ReactNode;
  className?: string;
  timeZone: string;
}

// 🧩 Component

/**
 * A right-click menu on the dates above the timeline alone, showing the day clicked at another scale.
 */
export function TimelineDateMenu(
  properties: Readonly<TimelineDateMenuProperties>,
): ReactNode {
  const { children, className, current, onOpenDay, timeZone } = properties;

  // 🪝 Hooks
  const { day, handlePointerDown, label } = useAxisDay(timeZone);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="timeline-date-menu"
      style={{ display: "contents" }}
    >
      {/* Off anywhere but the dates, where the bars' menus and the browser's own open. */}
      <ContextMenu disabled={day === undefined || onOpenDay === undefined}>
        <ContextMenuTrigger
          className="contents"
          onPointerDownCapture={handlePointerDown}
        >
          {children}
        </ContextMenuTrigger>
        <ContextMenuContent>
          <OpenLayoutOptions
            current={current}
            day={day ?? ""}
            label={label}
            onOpenDay={onOpenDay}
          />
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
