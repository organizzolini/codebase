import type { PillProperties } from "../../../components/controls/pill/pill";
import type { CalendarGroupReference } from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";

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
 * What sets a pill to draw a group or a tag.
 */
export interface UsePillResult {
  /**
   * Sets a pill to draw a group: icon, name and count.
   */
  getGroupPillProperties: (
    group: CalendarGroupReference,
    options: Readonly<GroupPillOptions>,
  ) => PillProperties;
  /**
   * Sets a pill to draw a tag: its lead symbol, then its name.
   */
  getTagPillProperties: (id: string, label: string) => PillProperties;
}
