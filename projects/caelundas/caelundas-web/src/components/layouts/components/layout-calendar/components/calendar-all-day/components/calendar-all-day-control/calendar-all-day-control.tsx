import { ChevronDown, ChevronRight } from "lucide-react";

import {
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@codebase/presentation";

import { OpenLayoutOptions } from "../../../open-layout-options/open-layout-options";
import { ALL_DAY_NAME } from "../../calendar-all-day.constants";

import type { LayoutOpening } from "../../../../layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What a bar's or date's button opens, and its name.
 */
export interface CalendarAllDayControlProperties {
  className?: string;
  /**
   * Whether it is the period holding today, which is drawn filled.
   */
  isCurrent?: boolean | undefined;
  /**
   * Whether every group it heads is open; undefined with none to open.
   */
  isOpen: boolean | undefined;
  /**
   * What the button says and its label names; "All day" when absent.
   */
  label?: string | undefined;
  /**
   * Its full name in the tooltip; the label when absent.
   */
  name?: string | undefined;
  onToggle: () => void;
  /**
   * The day its menu opens in the other layouts.
   */
  opening: LayoutOpening;
}

// 🧩 Component

/**
 * A bar's or date's button: a click opens or closes every group it heads, a right click lists the other layouts.
 */
export function CalendarAllDayControl(
  properties: Readonly<CalendarAllDayControlProperties>,
): ReactNode {
  const {
    className,
    isCurrent,
    isOpen,
    label = ALL_DAY_NAME,
    name = label,
    onToggle,
    opening,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const Icon = isOpen === true ? ChevronDown : ChevronRight;
  const action =
    isOpen === undefined ? "" : `Click to ${isOpen ? "close" : "open"}. `;
  const description = `${name}. ${action}Right-click for other layouts.`;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-all-day-control"
    >
      <ContextMenu disabled={opening.onOpenDay === undefined}>
        <ContextMenuTrigger render={<span className="block w-full" />}>
          <Button
            aria-expanded={isOpen}
            aria-label={description}
            className="h-auto min-h-6 w-full min-w-0 justify-center gap-1 px-1.5 py-0.5 text-xs whitespace-normal [&[aria-expanded]]:cursor-pointer"
            onClick={onToggle}
            size="sm"
            title={description}
            variant={isCurrent === true ? "default" : "outline"}
          >
            {isOpen === undefined ? null : (
              <Icon
                aria-hidden="true"
                className="size-3 shrink-0"
              />
            )}
            <span className="text-center">{label}</span>
          </Button>
        </ContextMenuTrigger>
        <ContextMenuContent
          align="start"
          side="bottom"
        >
          <OpenLayoutOptions {...opening} />
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
