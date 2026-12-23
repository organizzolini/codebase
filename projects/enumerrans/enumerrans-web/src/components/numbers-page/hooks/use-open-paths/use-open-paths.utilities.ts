import { DEFAULT_PAGE_SIZE } from "@codebase/presentation";

import { PATH_SEPARATOR } from "../../numbers-page.constants";

import {
  OPEN_COUNTED_PAGE,
  OPEN_MAXIMUM_LENGTH,
} from "./use-open-paths.constants";

import type { NumbersState } from "../../numbers-page.types";
import type { Refusal } from "./use-open-paths.types";

// 🌎 Public Functions

/** Closes every heading of a level, counted from 0, and what they hold. */
export function collapseLevel(
  value: NumbersState,
  level: number,
): NumbersState {
  return withOpenPaths(
    value,
    Object.entries(value.open ?? {}).filter(
      ([key]) => key.split(PATH_SEPARATOR).length <= level,
    ),
  );
}

/** Opens headings, in the order given, each keeping any page it was on. */
export function expandLevel(
  value: NumbersState,
  keys: readonly string[],
): NumbersState {
  const open = { ...value.open };

  for (const key of keys) open[key] ??= 1;

  return withOpenPaths(value, Object.entries(open));
}

/** The query with only the first open paths the link has room for. */
export function fitOpen(value: NumbersState): NumbersState {
  const entries = Object.entries(value.open ?? {});
  let length = toEncodedLength("open") + toEncodedLength("{}") + 1;
  let fitting = 0;

  for (const [key] of entries) {
    const entry = `${JSON.stringify(key)}:${OPEN_COUNTED_PAGE}`;

    length += toEncodedLength(entry);
    if (fitting > 0) length += toEncodedLength(",");
    if (length > OPEN_MAXIMUM_LENGTH) break;
    fitting += 1;
  }

  return fitting === entries.length
    ? value
    : withOpenPaths(value, entries.slice(0, fitting));
}

/** The drawn headings of a level, counted from 0, in the order drawn. */
export function listDrawn(
  drawn: ReadonlyMap<string, readonly string[]>,
  level: number,
): string[] {
  const listed: string[] = [];
  const next = [...(drawn.get("") ?? [])].toReversed();
  let key = next.pop();

  while (key !== undefined) {
    if (key.split(PATH_SEPARATOR).length === level + 1) listed.push(key);
    next.push(...[...(drawn.get(key) ?? [])].toReversed());
    key = next.pop();
  }

  return listed;
}

/** The name a heading's path goes by in the query's `open`. */
export function toPathKey(path: readonly string[]): string {
  return path.join(PATH_SEPARATOR);
}

/** A refusal numbered after the last one, or none without words. */
export function toRefusal(
  text: string | undefined,
  next: NumbersState,
  last: Refusal | undefined,
): Refusal | undefined {
  if (text === undefined) return undefined;

  return {
    notice: { key: (last?.notice.key ?? 0) + 1, text },
    open: JSON.stringify(next.open ?? {}),
  };
}

/** Another page of an opened heading, or another size that keeps it drawn. */
export function withHeadingPagination(
  value: NumbersState,
  path: readonly string[],
  change: {
    /** Drawn headings' path keys, by their level's path key. */
    drawn: ReadonlyMap<string, readonly string[]>;
    pagination: { page: number; size: number };
  },
): NumbersState {
  const { drawn, pagination } = change;
  const size = value.pagination?.size ?? DEFAULT_PAGE_SIZE;
  const paged = toPathKey(path);

  if (pagination.size === size) {
    return { ...value, open: { ...value.open, [paged]: pagination.page } };
  }

  // A level above turns to the heading on the path; another keeps its first row.
  const held = toHeldRows(path, drawn);
  const resized = (level: string, page: number): number =>
    Math.floor(((page - 1) * size + (held.get(level) ?? 0)) / pagination.size) +
    1;
  const open = Object.entries(value.open ?? {}).map(([key, page]) => {
    const isPaged =
      key === paged || key.startsWith(`${paged}${PATH_SEPARATOR}`);

    return [key, isPaged ? 1 : resized(key, page)] as const;
  });
  const top = resized("", value.pagination?.page ?? 1);

  return withOpenPaths(
    { ...value, pagination: { page: top, size: pagination.size } },
    open,
  );
}

/**
 * Opens a heading at its first page, or closes it and what it holds.
 */
export function withOpen(
  value: NumbersState,
  path: readonly string[],
  isOpen: boolean,
): NumbersState {
  const key = toPathKey(path);
  const others = Object.entries(value.open ?? {}).filter(
    ([other]) => other !== key && !other.startsWith(`${key}${PATH_SEPARATOR}`),
  );

  return withOpenPaths(value, isOpen ? [...others, [key, 1]] : others);
}

// 🔏 Private Functions

/** How long text is once written into a link's search. */
function toEncodedLength(text: string): number {
  return new URLSearchParams([["", text]]).toString().length - 1;
}

/** By each level above a path, the drawn row that leads down it. */
function toHeldRows(
  path: readonly string[],
  drawn: ReadonlyMap<string, readonly string[]>,
): ReadonlyMap<string, number> {
  const held = new Map<string, number>();

  for (const depth of path.keys()) {
    const level = toPathKey(path.slice(0, depth));
    const row = drawn.get(level)?.indexOf(toPathKey(path.slice(0, depth + 1)));
    held.set(level, Math.max(row ?? 0, 0));
  }

  return held;
}

/** The query with these headings open; none leaves no `open` behind. */
function withOpenPaths(
  value: NumbersState,
  entries: readonly (readonly [string, number])[],
): NumbersState {
  const { open: _open, ...rest } = value;

  return entries.length === 0
    ? rest
    : { ...rest, open: Object.fromEntries(entries) };
}
