import { DATE_FIELD } from "../../../../../../../query-bar/query-string.constants";
import { listClauses } from "../../../layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";

import {
  CLOSED_PREFIX,
  EVERY_GROUP,
  EVERY_GROUP_ENTRY,
  GROUP_LEVEL,
  OPEN_ENTRY,
  PLACE_MONTHS,
  PLACE_PREFIXES,
  READ_PLACES,
} from "./use-open-query.constants";

import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type { GroupLevelsQuery } from "../../../layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { DrawnPlaces, OpenEntry, PlaceKind } from "./use-open-query.types";
import type { QueryFilterNode } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * The open ids once every place opens or closes some levels; a whole place that says the opposite keeps its others.
 */
export function clearPlaces(
  open: ReadonlySet<string>,
  levels: readonly number[],
  isOpen: boolean,
): Set<string> {
  const kept = new Set<string>();
  const prefix = isOpen ? "" : CLOSED_PREFIX;

  // The ids are read here rather than by readOpenEntry, which keeps the call stacks shallow.
  for (const id of open) {
    const place = id.replace(OPEN_ENTRY, "$2");

    if (
      place === "" ||
      !levels.includes(Number(id.replace(GROUP_LEVEL, "$1")))
    ) {
      kept.add(id);
    }

    if (id.endsWith(EVERY_GROUP) && id.startsWith(CLOSED_PREFIX) === isOpen) {
      for (const level of levels) {
        kept.add(`${prefix}${place}/${String(level)}:*`);
      }
    }
  }

  return kept;
}

/**
 * Whether any place has a choice of its own, open and closed, at some levels.
 */
export function findPlaces(
  open: ReadonlySet<string>,
  levels: readonly number[],
): { hasClosed: boolean; hasOpen: boolean } {
  const found = new Set<boolean>();

  // One loop rather than a helper, which keeps the call stacks shallow.
  for (const id of open) {
    const isClosed = id.startsWith(CLOSED_PREFIX);
    const place = id.replace(OPEN_ENTRY, "$2");

    for (const level of levels) {
      const entry = `${isClosed ? "" : CLOSED_PREFIX}${place}/${String(level)}:*`;
      // A whole place speaks for the levels it has no opposite entry for.
      const isWithin = id.endsWith(EVERY_GROUP)
        ? !open.has(entry)
        : Number(id.replace(GROUP_LEVEL, "$1")) === level;

      if (isWithin && place !== "") {
        found.add(isClosed);
      }
    }
  }

  return { hasClosed: found.has(true), hasOpen: found.has(false) };
}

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
 * The open ids once a group, its id after its place's name, opens or closes there; no other place changes.
 */
export function setOpenAt(
  open: ReadonlySet<string>,
  placedId: string,
  isOpen: boolean,
): Set<string> {
  const next = new Set(open);

  next.delete(placedId);
  next.delete(`${CLOSED_PREFIX}${placedId}`);
  next.add(`${isOpen ? "" : CLOSED_PREFIX}${placedId}`);

  return next;
}

/**
 * The open ids once whole places open or close, which drops their groups' own choices; only places with none when filling.
 */
export function setPlaces(
  open: ReadonlySet<string>,
  places: readonly string[],
  options: Readonly<{ isFilling?: boolean | undefined; isOpen: boolean }>,
): Set<string> {
  const chosen = new Set<string>();
  const next = new Set<string>();

  for (const id of open) {
    const place = id.replace(OPEN_ENTRY, "$2");

    chosen.add(place);

    if (options.isFilling === true || !places.includes(place)) {
      next.add(id);
    }
  }

  for (const place of places) {
    if (options.isFilling !== true || !chosen.has(place)) {
      next.add(`${options.isOpen ? "" : CLOSED_PREFIX}${place}${EVERY_GROUP}`);
    }
  }

  return next;
}

/**
 * The place of an hour-grid block, which goes by its first event.
 */
export function toBlockPlace(
  members: readonly { readonly id: string }[] | undefined,
): string {
  return `${PLACE_PREFIXES.block}${members?.[0]?.id ?? ""}`;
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
 * The name of a place whose groups open on their own; `toBlockPlace` names an hour-grid block's.
 */
export function toPlace(kind: PlaceKind, name: string): string {
  return `${PLACE_PREFIXES[kind]}${name}`;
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
