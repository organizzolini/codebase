import {
  OPEN_COUNTED_PAGE,
  OPEN_MAXIMUM_LENGTH,
  PATH_SEPARATOR,
  searchSchema,
} from "./query-link.constants";

import type { QueryState } from "../query-bar/query-bar.types";
import type { QueryLevelPage, QueryReadOptions } from "./query-link.types";

// 🌎 Public Functions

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

/**
 * Reads the query out of a link's search, dropping what is invalid or too long.
 */
export function readQuery(
  search: Record<string, unknown>,
  options: Readonly<QueryReadOptions>,
): QueryState {
  const { exclusiveSorts = [], layout, layouts } = options;
  const read = searchSchema.parse(search);
  const state = fitOpen({
    ...read,
    layout: layouts.includes(read.layout) ? read.layout : layout,
  });

  return state.sorting === undefined
    ? state
    : {
        ...state,
        sorting: {
          levels: latestSortLevels(state.sorting.levels, exclusiveSorts),
        },
      };
}

/** The page of one level: the query's at the top, else the one `open` holds. */
export function toLevelPage(
  value: QueryState,
  path: readonly string[],
  defaultPageSize: number,
): QueryLevelPage {
  const size = value.pagination?.size ?? defaultPageSize;

  if (path.length === 0) {
    // A read is given its page and size, so none takes a default of its own.
    const pagination = value.pagination ?? { page: 1, size };

    return { page: pagination.page, query: { ...value, pagination }, size };
  }

  const page = value.open?.[toPathKey(path)] ?? 1;

  return { page, query: { ...value, pagination: { page, size } }, size };
}

/** The name a heading's path goes by in the query's `open`. */
export function toPathKey(path: readonly string[]): string {
  return path.join(PATH_SEPARATOR);
}

/** The query with these headings open; none leaves no `open` behind. */
export function withOpenPaths(
  value: QueryState,
  entries: readonly (readonly [string, number])[],
): QueryState {
  const { open: _open, ...rest } = value;

  return entries.length === 0
    ? rest
    : { ...rest, open: Object.fromEntries(entries) };
}

// 🔏 Private Functions

/** The sort levels that apply: the latest of each field and of each exclusive set. */
function latestSortLevels<TLevel extends { field: string }>(
  levels: readonly TLevel[],
  exclusiveSorts: readonly (readonly string[])[],
): TLevel[] {
  const latest = new Map<readonly string[] | string, TLevel>();

  for (const level of levels) {
    const key =
      exclusiveSorts.find((set) => set.includes(level.field)) ?? level.field;

    // Deleted first, so that the order is that of the levels kept.
    latest.delete(key);
    latest.set(key, level);
  }

  return [...latest.values()];
}

/** How long text is once written into a link's search. */
function toEncodedLength(text: string): number {
  return new URLSearchParams([["", text]]).toString().length - 1;
}
