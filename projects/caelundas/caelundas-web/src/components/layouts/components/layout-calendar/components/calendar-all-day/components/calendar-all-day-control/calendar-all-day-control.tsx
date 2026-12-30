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

import { OpenLayoutOptions } from "../../../open-layout-options/open-layout-options";
import {
  ALL_DAY_LABELS,
  ALL_DAY_MODE_ICONS,
  ALL_DAY_MODES,
  ALL_DAY_NAME,
} from "../../calendar-all-day.constants";
import { useAllDay } from "../../hooks/use-all-day/use-all-day";

import type { LayoutOpening } from "../../../../layout-calendar.types";
import type { AllDayMode } from "../../calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A bar's or date's state, and where to ask for another.
 */
export interface CalendarAllDayControlProperties {
  className?: string;
  /**
   * Whether it is the period holding today, which is drawn filled.
   */
  isCurrent?: boolean | undefined;
  /**
   * What the button says and its label names; "All day" when absent.
   */
  label?: string | undefined;
  mode: AllDayMode;
  /**
   * What a screen reader and the tooltip call it, such as a date in full; the label when absent.
   */
  name?: string | undefined;
  onModeChange: (mode: AllDayMode) => void;
  /**
   * Sets every bar to a state; its items are in the menu only when given.
   */
  onSetAll?: ((mode: AllDayMode) => void) | undefined;
  /**
   * The day its menu opens in the other layouts.
   */
  opening?: LayoutOpening | undefined;
}

// 🧩 Component

/**
 * A bar's or date's button: a click steps to the next state, a right click lists all three and the other layouts.
 */
export function CalendarAllDayControl(
  properties: Readonly<CalendarAllDayControlProperties>,
): ReactNode {
  const {
    className,
    isCurrent = false,
    label = ALL_DAY_NAME,
    mode,
    name = label,
    onModeChange,
    onSetAll,
    opening,
  } = properties;

  // 🪝 Hooks
  const { getNextAllDayMode } = useAllDay();

  // 🏗 Setup
  const next = getNextAllDayMode(mode);
  const Icon = ALL_DAY_MODE_ICONS[mode];
  const description = `${name}: ${ALL_DAY_LABELS[mode]}. Click for ${ALL_DAY_LABELS[next]}. Right-click to choose.`;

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
            aria-label={description}
            className="h-auto min-h-6 w-full min-w-0 cursor-pointer justify-center gap-1.5 px-1.5 py-0.5 text-xs whitespace-normal"
            onClick={() => {
              onModeChange(next);
            }}
            size="sm"
            title={description}
            variant={isCurrent ? "default" : "outline"}
          >
            <Icon
              aria-hidden="true"
              className="size-3 shrink-0"
            />
            <span className="text-center">{label}</span>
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
          {opening?.onOpenDay === undefined ? null : (
            <>
              <ContextMenuSeparator />
              <OpenLayoutOptions {...opening} />
            </>
          )}
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
