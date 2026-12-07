import type { EventRowComparison } from "./table-event-row.types";

// 🌎 Public Functions

/**
 * Whether two renderings of an event row draw the same, by event and depth, not identity.
 */
export function areEventRowsEqual(
  previous: Readonly<EventRowComparison>,
  next: Readonly<EventRowComparison>,
): boolean {
  return (
    previous.columns === next.columns &&
    previous.timeZone === next.timeZone &&
    previous.row.depth === next.row.depth &&
    previous.row.position === next.row.position &&
    previous.row.record === next.row.record
  );
}

// 🔏 Private Functions
