import {
  CLOSED_PREFIX,
  EVERY_GROUP,
  OPEN_ENTRY,
  PLACE_PREFIXES,
} from "./open-places.constants";

import type { OpenEntry, PlaceKind } from "./open-places.types";

// 🌎 Public Functions

/**
 * The open ids with every place's own choices at some levels dropped, and its whole-place choice when it says the opposite.
 */
export function clearPlaces(
  open: ReadonlySet<string>,
  levels: readonly number[],
  isOpen: boolean,
): Set<string> {
  const kept = new Set<string>();

  // The ids are read here rather than by readOpenEntry, which keeps the call stacks shallow.
  for (const id of open) {
    const isCleared = id.endsWith(EVERY_GROUP)
      ? id.startsWith(CLOSED_PREFIX) === isOpen
      : levels.includes(id.split(/\/\d+:/u).length - 2);

    if (id.replace(OPEN_ENTRY, "$2") === "" || !isCleared) {
      kept.add(id);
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
  let hasClosed = false;
  let hasOpen = false;

  for (const id of open) {
    const isWithin =
      id.endsWith(EVERY_GROUP) ||
      levels.includes(id.split(/\/\d+:/u).length - 2);

    if (isWithin && id.replace(OPEN_ENTRY, "$2") !== "") {
      const isClosed = id.startsWith(CLOSED_PREFIX);

      hasClosed ||= isClosed;
      hasOpen ||= !isClosed;
    }
  }

  return { hasClosed, hasOpen };
}

/**
 * Whether a group is open in a place: by its own choice there, else the whole place's, else everywhere's.
 */
export function isOpenAt(
  open: ReadonlySet<string>,
  place: string,
  groupId: string,
): boolean {
  if (place !== "") {
    for (const id of [groupId, EVERY_GROUP]) {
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
 * The ids of the groups to read: those open everywhere, and those open on a day when the days draw read groups.
 */
export function listReadGroups(
  open: ReadonlySet<string>,
  hasDays: boolean,
): Set<string> {
  const read = new Set<string>();

  for (const id of open) {
    const { groupId, isClosed, isEveryGroup, place } = readOpenEntry(id);

    if (
      !isClosed &&
      !isEveryGroup &&
      (place === "" || (hasDays && /^\d/u.test(place)))
    ) {
      read.add(groupId);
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
    isEveryGroup: groupId === EVERY_GROUP,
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
 * The name of a place whose groups open on their own: a day's cell or all-day column, a week's bar or a month's.
 */
export function toPlace(kind: PlaceKind, day: string): string {
  return `${PLACE_PREFIXES[kind]}${day}`;
}

// 🔏 Private Functions
