import { DATE_FIELD } from "../../../../../../../query-bar/query-string.constants";
import { listClauses } from "../../../layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";

import {
  CLOSED_PREFIX,
  EVERY_GROUP,
  EVERY_GROUP_ENTRY,
  GROUP_LEVEL,
  OPEN_ENTRY,
  PLACE_MONTHS,
  READ_PLACES,
} from "./use-open-query.constants";

import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type { GroupLevelsQuery } from "../../../layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { DrawnPlaces, OpenEntry } from "./use-open-query.types";
import type { QueryFilterNode } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * Whether a group is open in a place: by its own choice there, else its level's, else the whole place's, else everywhere's.
 */
export function isOpenAt(
  open: ReadonlySet<string>,
  place: string,
  groupId: string,
): boolean {
  if (place !== "") {
    for (const id of [
      groupId,
      groupId.replace(GROUP_LEVEL, "/$1:*"),
      EVERY_GROUP,
    ]) {
      if (open.has(`${place}${id}`)) {
        return true;
      }

      if (open.has(`${CLOSED_PREFIX}${place}${id}`)) {
        return false;
      }
    }
  }

  return open.has(groupId);
}

/**
 * The counts of the spans holding every month of a place, a bar's own included, in the order asked: widest first.
 */
export function listHoldingCounts(
  place: string,
  counts: readonly number[] = [],
  spans: readonly EventSpan[] = [],
): number[] {
  const months = PLACE_MONTHS[place.charAt(0)] ?? 1;
  const start = place.replace(/^[hqy]/u, "").slice(0, "YYYY-MM".length);
  const month = Number(start.slice("YYYY-".length)) + months - 1;
  const end = `${start.slice(0, "YYYY-".length)}${String(month).padStart(2, "0")}`;
  const held: number[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const [index, { first, last }] of spans.entries()) {
    if (
      first.slice(0, end.length) <= start &&
      end <= last.slice(0, end.length)
    ) {
      held.push(counts[index] ?? 0);
    }
  }

  return held;
}

/**
 * The ids of the groups to read: those open everywhere, and in the `drawn` places; a year's keep their place.
 */
export function listReadGroups(
  open: ReadonlySet<string>,
  drawn?: DrawnPlaces,
  loaded: readonly string[] = [],
): Set<string> {
  const read = new Set<string>();

  for (const id of open) {
    const entry = readOpenEntry(id);

    if (!entry.isClosed && isReadPlace(entry.place, drawn)) {
      for (const groupId of listEntryGroups(open, entry, loaded)) {
        read.add(drawn === "year" ? `${entry.place}${groupId}` : groupId);
      }
    }
  }

  return read;
}

/**
 * What an open id says: the group, the place it holds for (everywhere when empty), and whether it is closed there.
 */
export function readOpenEntry(id: string): OpenEntry {
  const [, closed = "", place = "", groupId = id] = OPEN_ENTRY.exec(id) ?? [];

  return {
    groupId,
    isClosed: closed !== "",
    isEveryGroup: EVERY_GROUP_ENTRY.test(groupId),
    place,
  };
}

/**
 * A group's own id, without the place a year's read keeps before it.
 */
export function toGroupId(id: string): string {
  return id.slice(Math.max(0, id.indexOf("/")));
}

/**
 * The first and last day of some months from a `YYYY-MM` one.
 */
export function toMonthsSpan(month: string, count: number): EventSpan {
  const first = `${month}-01`;
  const next = new Date(first);

  // The day before the month after the last.
  next.setUTCMonth(next.getUTCMonth() + count, 0);

  return { first, last: next.toISOString().slice(0, first.length) };
}

/**
 * What a group open in one place of the year reads by: a month's days, or a bar's span; nothing when open everywhere.
 */
export function toPlacedRead(
  place: string,
  filter: null | QueryFilterNode | undefined,
): Partial<Pick<GroupLevelsQuery, "days" | "filter">> {
  if (place === "") {
    return {};
  }

  const months = PLACE_MONTHS[place.charAt(0)];

  if (months === undefined) {
    const { first, last } = toMonthsSpan(place, 1);

    return { days: [first, last], filter: filter ?? null };
  }

  const { first, last } = toMonthsSpan(
    place.slice(1, "yYYYY-MM".length),
    months,
  );

  // Listed beside the span's rules: a date rule bounds a read only at the top.
  const through: QueryFilterNode[] = [...listClauses(filter)];

  // Written here, not beneath, to keep the call stack within its limit.
  for (const day of [first, last]) {
    through.push({
      condition: { field: DATE_FIELD, operator: "BETWEEN", values: [day, day] },
    });
  }

  return { days: [first, last], filter: { and: through } };
}

// 🔏 Private Functions

/**
 * Whether groups open in a place are read: everywhere's, and a drawn kind of place's.
 */
function isReadPlace(place: string, drawn: DrawnPlaces | undefined): boolean {
  return (
    place === "" || (drawn !== undefined && READ_PLACES[drawn].test(place))
  );
}

/**
 * The groups an entry opens: its own, or for a whole place those loaded that are open there.
 */
function listEntryGroups(
  open: ReadonlySet<string>,
  entry: ReturnType<typeof readOpenEntry>,
  loaded: readonly string[],
): string[] {
  const { groupId, isEveryGroup, place } = entry;

  if (!isEveryGroup) {
    return [groupId];
  }

  const ids: string[] = [];

  // Every group everywhere names none to read: Expand all reads those itself.
  for (const id of place === "" ? [] : loaded) {
    if (isOpenAt(open, place, id)) {
      ids.push(id);
    }
  }

  return ids;
}
