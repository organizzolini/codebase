import {
  BLOCK_MAXIMUM_HOURS,
  BLOCK_ROOM,
  HOUR_REM,
} from "./calendar-group-block.constants";

// 🌎 Public Functions

/**
 * The minutes an open block needs to list its events: its header and a row of cards for each few, never past the cap.
 */
export function getOpenBlockMinutes(
  count: number,
  view: keyof typeof BLOCK_ROOM,
): number {
  const room = BLOCK_ROOM[view];
  const rows = Math.ceil(count / room.cardsPerRow);
  const rem = room.headerRem + rows * room.rowRem;

  return Math.min(Math.ceil((rem / HOUR_REM) * 60), BLOCK_MAXIMUM_HOURS * 60);
}
