import {
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
} from "@codebase/presentation";

import { LAYOUT_ICONS } from "../../../../../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-layouts.constants";
import { TIMELINE_SCALES } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.constants";

import type { LayoutOpening } from "../../layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The day to open, and what the options are headed with.
 */
export interface OpenLayoutOptionsProperties extends LayoutOpening {
  className?: string;
  /**
   * Names the day, where what was clicked does not; no heading when absent.
   */
  label?: string | undefined;
}

// 🧩 Component

/**
 * A right-click menu's options opening a day in the day, week, month or year, the one on screen left out.
 */
export function OpenLayoutOptions(
  properties: Readonly<OpenLayoutOptionsProperties>,
): ReactNode {
  const { className, current, day, label, onOpenDay } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const levels = TIMELINE_SCALES.filter((level) => level !== current);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="open-layout-options"
    >
      <ContextMenuGroup>
        {label === undefined ? null : (
          <ContextMenuLabel>{label}</ContextMenuLabel>
        )}
        {levels.map((level) => (
          <ContextMenuItem
            key={level}
            onClick={() => {
              onOpenDay?.(level, day);
            }}
          >
            {LAYOUT_ICONS[`calendar-${level}`]}
            Open {level}
          </ContextMenuItem>
        ))}
      </ContextMenuGroup>
    </div>
  );
}
