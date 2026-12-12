import {
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@codebase/presentation";

import { useAllDay } from "../../../../../hooks/layout-calendar/use-layout-calendar-fitting-count/hooks/use-all-day/use-all-day";

import {
  ALL_DAY_LABELS,
  ALL_DAY_MODE_ICONS,
  ALL_DAY_MODES,
  ALL_DAY_NAME,
} from "./calendar-all-day.constants";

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
   * Sets every bar to a state; its items are in the menu only when given.
   */
  onSetAll?: ((mode: AllDayMode) => void) | undefined;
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
    onSetAll,
  } = properties;

  // 🪝 Hooks
  const { getNextAllDayMode } = useAllDay();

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
            className="bg-background h-6 w-full min-w-0 cursor-pointer justify-center gap-1.5 px-1.5 text-xs whitespace-nowrap"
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
          {onSetAll === undefined ? null : (
            <>
              <ContextMenuSeparator />
              <ContextMenuGroup>
                <ContextMenuLabel>Set all to</ContextMenuLabel>
                {ALL_DAY_MODES.map((state) => {
                  const StateIcon = ALL_DAY_MODE_ICONS[state];

                  return (
                    <ContextMenuItem
                      key={state}
                      onClick={() => {
                        onSetAll(state);
                      }}
                    >
                      <StateIcon aria-hidden="true" />
                      {ALL_DAY_LABELS[state]}
                    </ContextMenuItem>
                  );
                })}
              </ContextMenuGroup>
            </>
          )}
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
