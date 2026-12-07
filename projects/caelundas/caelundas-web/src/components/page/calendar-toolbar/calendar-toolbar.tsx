import { useState } from "react";

import { useCalendarToolbar } from "../../../hooks/page/use-calendar-toolbar/use-calendar-toolbar";
import { useToolbarSticky } from "../../../hooks/page/use-toolbar-sticky/use-toolbar-sticky";
import { OpenDatePickerContext } from "../calendar-date-picker/calendar-date-picker.constants";
import { CalendarNavigationGroup } from "../calendar-navigation-group/calendar-navigation-group";
import { CalendarNavigationSlot } from "../calendar-navigation-group/calendar-navigation-slot.constants";

import type {
  CalendarDatePickerBinding,
  CalendarNavigation,
} from "../calendar-navigation-group/calendar-navigation-group.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The toolbar's navigation, plus the controls it shows.
 */
export interface CalendarToolbarProperties {
  className?: string;
  /**
   * Narrows the row for a phone, with the date above the controls.
   */
  compact?: boolean | undefined;
  /**
   * What the title's date picker needs; the title is plain text when absent.
   */
  datePicker?:
    | Omit<CalendarDatePickerBinding, "onOpenChange" | "open">
    | undefined;
  /**
   * Drawn on one line: the Layout, Display, View, Group and Sort strips, then Filter
   * with the date selector and the filters' chips.
   */
  filters?: ReactNode;
  navigation: CalendarNavigation;
}

// 🧩 Component

/** Renders the toolbar's controls on one line, wrapping when cramped; a phone's date selector takes its own row. */
export function CalendarToolbar(
  properties: Readonly<CalendarToolbarProperties>,
): ReactNode {
  const { className, compact, datePicker, filters, navigation } = properties;

  // 🪝 Hooks
  const { hasContent } = useCalendarToolbar();
  const { reference, style } = useToolbarSticky(compact === true);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  // 🏗 Setup
  const hasFilters = hasContent(filters);
  const picker =
    datePicker === undefined
      ? undefined
      : { ...datePicker, onOpenChange: setIsPickerOpen, open: isPickerOpen };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  // A button presses down a pixel when it is clicked, which in a row of
  // buttons that change what is shown reads as a bounce; the buttons here stay
  // put, the way the menu buttons, which are exempt from it, already do.
  return (
    <div
      ref={reference}
      className={className}
      data-testid="calendar-toolbar"
      style={style}
    >
      <OpenDatePickerContext
        value={
          picker === undefined
            ? null
            : () => {
                setIsPickerOpen(true);
              }
        }
      >
        <div
          className="flex min-w-0 flex-wrap items-start gap-2 px-2 py-2 [&_[data-slot=button]]:active:translate-y-0!"
          data-testid="calendar-toolbar-row"
        >
          <CalendarNavigationSlot
            value={
              hasFilters ? (
                <CalendarNavigationGroup
                  className="contents"
                  compact={compact}
                  navigation={navigation}
                  picker={picker}
                />
              ) : null
            }
          >
            {filters}
          </CalendarNavigationSlot>
          {hasFilters ? null : (
            <CalendarNavigationGroup
              compact={compact}
              navigation={navigation}
              picker={picker}
            />
          )}
        </div>
      </OpenDatePickerContext>
    </div>
  );
}
