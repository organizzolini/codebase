import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@codebase/presentation";

import { useTimeLabelLevels } from "../../../hooks/time-labels/use-time-label-levels/use-time-label-levels";
import { TimeLabelOption } from "../time-label-option/time-label-option";

import type { TimeLabelLevel } from "../../../hooks/time-labels/use-time-label-levels/use-time-label-levels.types";
import type { DayLevel } from "../../layouts/layout-calendar-month/layout-calendar-month.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What a time label's menu opens from, lists and does.
 */
export interface TimeLabelMenuProperties {
  /**
   * What a right click on opens the menu.
   */
  children?: ReactNode;
  className?: string;
  /**
   * The level the label is on, left out of the menu.
   */
  current: TimeLabelLevel;
  /**
   * Opens a level when its item is chosen.
   */
  onOpenLevel: (level: DayLevel) => void;
  /**
   * What the items name, such as a weekday, so each reads apart from the next label's.
   */
  subject?: string | undefined;
}

// 🧩 Component

/**
 * A right-click menu on its children: the levels they open, the current one left out.
 */
export function TimeLabelMenu(
  properties: Readonly<TimeLabelMenuProperties>,
): ReactNode {
  const { children, className, current, onOpenLevel, subject } = properties;

  // 🪝 Hooks
  const { listTimeLabelLevelItems } = useTimeLabelLevels();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="time-label-menu"
    >
      <ContextMenu>
        <ContextMenuTrigger render={<span className="inline-flex" />}>
          {children}
        </ContextMenuTrigger>
        <ContextMenuContent
          align="start"
          side="bottom"
        >
          {listTimeLabelLevelItems(current)
            .filter(({ isCurrent }) => !isCurrent)
            .map(({ Icon, label, level }) => (
              <ContextMenuItem
                key={level}
                aria-label={
                  subject === undefined ? undefined : `${label}, ${subject}`
                }
                onClick={() => {
                  onOpenLevel(level);
                }}
              >
                <TimeLabelOption
                  className="flex items-center gap-1.5"
                  Icon={Icon}
                  label={label}
                />
              </ContextMenuItem>
            ))}
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
