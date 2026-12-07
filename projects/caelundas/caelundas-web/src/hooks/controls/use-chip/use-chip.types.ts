import type { CalendarGroupReference } from "../../../components/calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { ChipProperties } from "../../../components/controls/chip/chip";

// 🏷️ Types

/**
 * How a chip draws a group.
 */
export interface GroupChipOptions {
  /**
   * Draws it bare, for an event's box that carries its color.
   */
  bare?: boolean;
  /**
   * Classes added to the chip.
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
   * Packs the chip tighter.
   */
  dense?: boolean;
  /**
   * Whether the group is open.
   */
  expanded?: boolean | undefined;
  /**
   * Turns the chip into a button that opens or closes the group.
   */
  onToggle?: (() => void) | undefined;
}

/**
 * What sets a chip to draw a group or a tag.
 */
export interface UseChipResult {
  /**
   * Sets a chip to draw a group: icon, name and count.
   */
  getGroupChipProperties: (
    group: CalendarGroupReference,
    options: Readonly<GroupChipOptions>,
  ) => ChipProperties;
  /**
   * Sets a chip to draw a tag: its lead symbol, then its name.
   */
  getTagChipProperties: (id: string, label: string) => ChipProperties;
}
