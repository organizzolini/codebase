import { DEFAULT_PAGE_SIZE } from "@codebase/presentation";

import { PATH_SEPARATOR } from "../../numbers-page.constants";

import {
  OPEN_COUNTED_PAGE,
  OPEN_MAXIMUM_LENGTH,
} from "./use-open-paths.constants";

import type { QueryState } from "@codebase/presentation";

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

/**
 * Another page of an opened heading, or another size: that heading from its
 * first, others keeping their first row.
 */
export function withHeadingPagination(
  value: QueryState,
  path: readonly string[],
  pagination: { page: number; size: number },
): QueryState {
  const size = value.pagination?.size ?? DEFAULT_PAGE_SIZE;
  const paged = toPathKey(path);

  if (pagination.size === size) {
    return { ...value, open: { ...value.open, [paged]: pagination.page } };
  }

  const resized = (page: number): number =>
    Math.floor(((page - 1) * size) / pagination.size) + 1;
  const open = Object.entries(value.open ?? {}).map(([key, page]) => {
    const isPaged =
      key === paged || key.startsWith(`${paged}${PATH_SEPARATOR}`);

    return [key, isPaged ? 1 : resized(page)] as const;
  });
  const top = resized(value.pagination?.page ?? 1);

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
