import { PATH_SEPARATOR } from "../../../../query-link.constants";
import { toPathKey, withOpenPaths } from "../../../../query-link.utilities";

import type { QueryState } from "../../../../components/query-language/query-language.types";
import type { Refusal } from "../../use-open-paths.types";
import type { UseOpenFacetsResult } from "./use-open-facets.types";

// 🧩 Hook

/**
 * Opens, collapses and lists the headings drawn.
 */
export function useOpenFacets(): UseOpenFacetsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    collapseFacet,
    expandFacet,
    listDrawn,
    toRefusal,
    withHeadingPagination,
  };
}

// 🔏 Private Functions

/** Closes every heading of a facet, counted from 0, and what they hold. */
function collapseFacet(value: QueryState, level: number): QueryState {
  return withOpenPaths(
    value,
    Object.entries(value.open ?? {}).filter(
      ([key]) => key.split(PATH_SEPARATOR).length <= level,
    ),
  );
}

/** Opens headings, in the order given, each keeping any page it was on. */
function expandFacet(value: QueryState, keys: readonly string[]): QueryState {
  const open = { ...value.open };

  for (const key of keys) open[key] ??= 1;

  return withOpenPaths(value, Object.entries(open));
}

/** The drawn headings of a facet, counted from 0, in the order drawn. */
function listDrawn(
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

/** By each facet above a path, the drawn row that leads down it. */
function toHeldRows(
  path: readonly string[],
  drawn: ReadonlyMap<string, readonly string[]>,
): ReadonlyMap<string, number> {
  const held = new Map<string, number>();

  for (const depth of path.keys()) {
    const facet = path.slice(0, depth).join(PATH_SEPARATOR);
    const next = path.slice(0, depth + 1).join(PATH_SEPARATOR);
    const row = drawn.get(facet)?.indexOf(next);
    held.set(facet, Math.max(row ?? 0, 0));
  }

  return held;
}

/** A refusal numbered after the last one, or none without words. */
function toRefusal(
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
function withHeadingPagination(
  value: QueryState,
  path: readonly string[],
  change: {
    /** Rows per page while the query names none. */
    defaultPageSize: number;
    /** Drawn headings' path keys, by their facet's path key. */
    drawn: ReadonlyMap<string, readonly string[]>;
    pagination: { page: number; size: number };
  },
): QueryState {
  const { defaultPageSize, drawn, pagination } = change;
  const size = value.pagination?.size ?? defaultPageSize;
  const paged = toPathKey(path);

  if (pagination.size === size) {
    return { ...value, open: { ...value.open, [paged]: pagination.page } };
  }

  // A facet above turns to the heading on the path; another keeps its first row.
  const held = toHeldRows(path, drawn);
  const resized = (facet: string, page: number): number =>
    Math.floor(((page - 1) * size + (held.get(facet) ?? 0)) / pagination.size) +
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
