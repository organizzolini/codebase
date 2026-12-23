import { DEFAULT_PAGE_SIZE } from "../../../query-bar/query-bar.constants";

import {
  OPEN_COUNTED_PAGE,
  OPEN_MAXIMUM_LENGTH,
  PATH_SEPARATOR,
} from "./use-open-paths.constants";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { Refusal } from "./use-open-paths.types";

// 🌎 Public Functions

/** Closes every heading of a level, counted from 0, and what they hold. */
export function collapseLevel(value: QueryState, level: number): QueryState {
  return withOpenPaths(
    value,
    Object.entries(value.open ?? {}).filter(
      ([key]) => key.split(PATH_SEPARATOR).length <= level,
    ),
  );
}

/** Opens headings, in the order given, each keeping any page it was on. */
export function expandLevel(
  value: QueryState,
  keys: readonly string[],
): QueryState {
  const open = { ...value.open };

  for (const key of keys) open[key] ??= 1;

  return withOpenPaths(value, Object.entries(open));
}

/** The query with only the first open paths the link has room for. */
export function fitOpen(value: QueryState): QueryState {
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
  const next = [...(drawn.get("") ?? [])];
  let key = next.shift();

  while (key !== undefined) {
    if (key.split(PATH_SEPARATOR).length === level + 1) listed.push(key);
    next.unshift(...(drawn.get(key) ?? []));
    key = next.shift();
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
  next: QueryState,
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
  value: QueryState,
  path: readonly string[],
  change: {
    /** Drawn headings' path keys, by their level's path key. */
    drawn: ReadonlyMap<string, readonly string[]>;
    pagination: { page: number; size: number };
  },
): QueryState {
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
  const open: [string, number][] = [];

  for (const [key, page] of Object.entries(value.open ?? {})) {
    const isPaged =
      key === paged || key.startsWith(`${paged}${PATH_SEPARATOR}`);

    open.push([key, isPaged ? 1 : resized(key, page)]);
  }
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
  value: QueryState,
  path: readonly string[],
  isOpen: boolean,
): QueryState {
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
    const level = path.slice(0, depth).join(PATH_SEPARATOR);
    const next = path.slice(0, depth + 1).join(PATH_SEPARATOR);
    const row = drawn.get(level)?.indexOf(next);
    held.set(level, Math.max(row ?? 0, 0));
  }

  return held;
}

/** The query with these headings open; none leaves no `open` behind. */
function withOpenPaths(
  value: QueryState,
  entries: readonly (readonly [string, number])[],
): QueryState {
  const { open: _open, ...rest } = value;

  return entries.length === 0
    ? rest
    : { ...rest, open: Object.fromEntries(entries) };
}
