import {
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuTrigger,
} from "@codebase/presentation";

import {
  ALL_DAY_LABELS,
  ALL_DAY_MODE_ICONS,
  ALL_DAY_MODES,
  ALL_DAY_NAME,
} from "./calendar-all-day.constants";
import { getNextAllDayMode } from "./calendar-all-day.utilities";

import type { AllDayMode } from "./calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The all-day row's state, and where to ask for another.
 */
export interface CalendarAllDayControlProperties {
  className?: string;
  /**
   * What the button says and its label names; "All day" when absent.
   */
  label?: string | undefined;
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
  /**
   * Whether the icon sits above a wrapping label.
   */
  stacked?: boolean;
}

// 🧩 Component

/**
 * An "All day" button: a click steps to the next state, a right click lists all three.
 */
export function CalendarAllDayControl(
  properties: Readonly<CalendarAllDayControlProperties>,
): ReactNode {
  const {
    className,
    label: name = ALL_DAY_NAME,
    mode,
    onModeChange,
    stacked = false,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const next = getNextAllDayMode(mode);
  const Icon = ALL_DAY_MODE_ICONS[mode];
  const label = `${name}: ${ALL_DAY_LABELS[mode]}. Click for ${ALL_DAY_LABELS[next]}. Right-click to choose.`;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-all-day-control"
    >
      <ContextMenu>
        <ContextMenuTrigger render={<span className="block w-full" />}>
          <Button
            aria-label={label}
            className={`bg-background w-full min-w-0 cursor-pointer justify-center px-1.5 text-xs ${stacked ? "h-auto min-h-6 flex-col gap-0.5 py-1 leading-tight whitespace-normal" : "h-6 gap-1.5 whitespace-nowrap"}`}
            onClick={() => {
              onModeChange(next);
            }}
            size="sm"
            title={label}
            variant="outline"
          >
            <Icon
              aria-hidden="true"
              className="size-3 shrink-0"
            />
            <span className="text-center">{name}</span>
          </Button>
        </ContextMenuTrigger>
        <ContextMenuContent
          align="start"
          side="bottom"
        >
          <ContextMenuRadioGroup
            onValueChange={(value: unknown) => {
              const picked = ALL_DAY_MODES.find(
                (candidate) => candidate === value,
              );

              if (picked !== undefined) {
                onModeChange(picked);
              }
            }}
            value={mode}
          >
            {ALL_DAY_MODES.map((state) => {
              const StateIcon = ALL_DAY_MODE_ICONS[state];

              return (
                <ContextMenuRadioItem
                  key={state}
                  value={state}
                >
                  <StateIcon aria-hidden="true" />
                  {ALL_DAY_LABELS[state]}
                </ContextMenuRadioItem>
              );
            })}
          </ContextMenuRadioGroup>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
