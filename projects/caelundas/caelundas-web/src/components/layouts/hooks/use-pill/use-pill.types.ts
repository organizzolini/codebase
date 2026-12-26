import type { PillProperties } from "../../components/pill/pill";
import type { CalendarGroupReference } from "./calendar-groups.types";

// 🏷️ Types

/**
 * How a pill draws a group.
 */
export interface GroupPillOptions {
  /**
   * Draws it bare, for an event's box that carries its color.
   */
  bare?: boolean;
  /**
   * Classes added to the pill.
   */
  className?: string;
  /**
   * The tint of the pill.
   */
  color?: string | undefined;
  /**
   * How many events the group holds.
   */
  count: number;
  /**
   * Packs the pill tighter.
   */
  dense?: boolean;
  /**
   * Whether the group is open.
   */
  expanded?: boolean | undefined;
  /**
   * Whether the pill presses from inside another button.
   */
  isInline?: boolean | undefined;
  /**
   * Turns the pill into a button that opens or closes the group.
   */
  onToggle?: (() => void) | undefined;
}

/**
 * What sets a pill to draw a group or an attribute.
 */
export interface UsePillResult {
  /**
   * Sets a pill to draw an attribute: its lead symbol, then its name.
   */
  getAttributePillProperties: (id: string, label: string) => PillProperties;
  /**
   * Sets a pill to draw a group: icon, name and count.
   */
  getGroupPillProperties: (
    group: CalendarGroupReference,
    options: Readonly<GroupPillOptions>,
  ) => PillProperties;
}
