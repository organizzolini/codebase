import { useTimeLabel } from "../../../hooks/time-labels/use-time-label/use-time-label";
import { TimeLabelMenu } from "../time-label-menu/time-label-menu";

import type { TimeLabelLevel } from "../../../hooks/time-labels/use-time-label-levels/use-time-label-levels.types";
import type { DayOpener } from "../../layouts/layout-calendar/components/layout-calendar-month/layout-calendar-month.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A period's label, what opening it does, and its menu.
 */
export interface TimeLabelProperties {
  children?: ReactNode;
  className?: string;
  /**
   * The day as `YYYY-MM-DD`, which the menu's levels open.
   */
  day: string;
  /**
   * Names where it goes, for a screen reader: "Open the week of Nov 25".
   */
  label: string;
  /**
   * Classes for the interactive element itself, so its box is the click and hover target.
   */
  labelClassName?: string;
  /**
   * The level the label is on, marked in its menu.
   */
  level: TimeLabelLevel;
  /**
   * Opens a level of the day, from a click or the menu; the label is only text without it.
   */
  opener?: DayOpener | undefined;
  /**
   * What the menu's items name, such as a weekday, so each reads apart from the next label's.
   */
  subject?: string | undefined;
}

// 🧩 Component

/**
 * A period's label: a button opening the layout beside it, and a menu of the levels it opens on a right click.
 */
export function TimeLabel(
  properties: Readonly<TimeLabelProperties>,
): ReactNode {
  const {
    children,
    className,
    day,
    label,
    labelClassName = "",
    level,
    opener,
    subject,
  } = properties;

  // 🪝 Hooks
  const { handleOpen, handleOpenLevel } = useTimeLabel({
    day,
    level,
    opener,
  });

  // 🏗 Setup
  const classes =
    "hover:bg-muted hover:text-foreground dark:hover:bg-muted/50 cursor-pointer rounded-lg no-underline outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
  const heading =
    handleOpen === undefined ? (
      <span
        aria-haspopup="menu"
        aria-label={label}
        className={`${classes} ${labelClassName}`}
        data-testid="time-label-heading"
        role="button"
        tabIndex={0}
      >
        {children}
      </span>
    ) : (
      <button
        aria-label={label}
        className={`${classes} ${labelClassName}`}
        data-testid="time-label-heading"
        onClick={(event) => {
          event.stopPropagation();
          handleOpen();
        }}
        title={label}
        type="button"
      >
        {children}
      </button>
    );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="time-label"
    >
      {handleOpenLevel === undefined ? (
        heading
      ) : (
        <TimeLabelMenu
          current={level}
          onOpenLevel={handleOpenLevel}
          subject={subject}
        >
          {heading}
        </TimeLabelMenu>
      )}
    </div>
  );
}
