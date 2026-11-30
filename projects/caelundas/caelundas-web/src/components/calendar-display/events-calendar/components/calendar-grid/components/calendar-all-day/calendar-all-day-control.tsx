import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@codebase/presentation";

import {
  ALL_DAY_LABELS,
  ALL_DAY_MODE_ICONS,
} from "./calendar-all-day.constants";
import { getNextAllDayMode } from "./calendar-all-day.utilities";

import type { AllDayMode } from "./calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The all-day row's state, and where to ask for the next.
 */
export interface CalendarAllDayControlProperties {
  className?: string;
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
}

// 🧩 Component

/**
 * A button that steps the all-day row from Icon to Name to Expand, its icon and word naming the state the next click moves to.
 */
export function CalendarAllDayControl(
  properties: Readonly<CalendarAllDayControlProperties>,
): ReactNode {
  const { className, mode, onModeChange } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const next = getNextAllDayMode(mode);
  const action = ALL_DAY_LABELS[next];
  const Icon = ALL_DAY_MODE_ICONS[next];
  const label = `All day: ${ALL_DAY_LABELS[mode]}. Click for ${action}.`;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-all-day-control"
    >
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              aria-expanded={mode !== "contracted"}
              aria-label={label}
              className="bg-background h-6 w-full min-w-0 cursor-pointer justify-center gap-1.5 px-1 text-xs whitespace-nowrap"
              onClick={() => {
                onModeChange(next);
              }}
              size="sm"
              variant="outline"
            />
          }
        >
          <Icon
            aria-hidden="true"
            className="size-3 shrink-0"
          />
          {action}
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </div>
  );
}
