import {
  CLOSED_PREFIX,
  EVERY_GROUP,
  GROUP_LEVEL,
  OPEN_ENTRY,
  PLACE_PREFIXES,
} from "../use-open-query/use-open-query.constants";

import type { PlaceKind } from "../use-open-query/use-open-query.types";
import type { UseOpenPlacesResult } from "./use-open-places.types";

// 🧩 Hook

/**
 * Changes which groups are open in each place, and names the places.
 */
export function useOpenPlaces(): UseOpenPlacesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    clearPlaces,
    findPlaces,
    setOpenAt,
    setPlaces,
    toBlockPlace,
    toPlace,
  };
}

// 🔏 Private Functions

/**
 * The open ids once every place opens or closes some facets; a whole place that says the opposite keeps its others.
 */
function clearPlaces(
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
 * Whether any place has a choice of its own, open and closed, at some facets.
 */
function findPlaces(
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
      // A whole place speaks for the facets it has no opposite entry for.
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
 * The open ids once a group, its id after its place's name, opens or closes there; no other place changes.
 */
function setOpenAt(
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
function setPlaces(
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
function toBlockPlace(
  members: readonly { readonly id: string }[] | undefined,
): string {
  return `${PLACE_PREFIXES.block}${members?.[0]?.id ?? ""}`;
}

/**
 * The name of a place whose groups open on their own; `toBlockPlace` names an hour-grid block's.
 */
function toPlace(kind: PlaceKind, name: string): string {
  return `${PLACE_PREFIXES[kind]}${name}`;
}
