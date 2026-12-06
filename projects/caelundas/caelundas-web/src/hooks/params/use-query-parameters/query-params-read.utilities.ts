import { parseMetrics } from "../../../components/layouts/metrics/metrics.utilities";
import { normalizeEventFilter } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.utilities";
import { MAXIMUM_GROUP_LEVELS } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants";
import {
  parseFoldedStrips,
  toFoldSearch,
} from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.utilities";

import {
  columnsSchema,
  filterGroupSchema,
  groupLevelSchema,
  groupSortsSchema,
  levelsSchema,
} from "./use-query-parameters.constants";

import type { EventGrouping } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type { QueryParameters } from "./use-query-parameters.types";

// 🌎 Public Functions

/**
 * Reads the query strips' parameters; a value that does not parse falls back to its default, so a stale link still opens.
 */
export function readQueryParameters(
  search: Readonly<Record<string, unknown>>,
): QueryParameters {
  const filter = filterGroupSchema.safeParse(search["filter"]).data;

  return {
    filter: filter === undefined ? undefined : normalizeEventFilter(filter),
    fold: toFoldSearch(parseFoldedStrips(search["fold"])),
    group: parseGrouping(search["group"]),
    page: parsePositiveInteger(search["page"]),
    "page.size": parsePositiveInteger(search["page.size"]),
    "select.columns": parseColumns(search["select.columns"]),
    "select.metrics": parseMetrics(search["select.metrics"]),
    sort: parseSorts(search["sort"]),
  };
}

// 🔏 Private Functions

/**
 * Reads the table's columns from the link, one value or a list; none when there are none.
 */
function parseColumns(value: unknown): string[] | undefined {
  const columns = columnsSchema.safeParse(
    Array.isArray(value) ? value : [value],
  ).data;

  return columns === undefined || columns.length === 0 ? undefined : columns;
}

/**
 * Reads a grouping from the link, dropping unparsable levels, keeping at most the levels a grouping nests; none when there are none.
 */
function parseGrouping(value: unknown): EventGrouping | undefined {
  const levels = levelsSchema
    .safeParse(value)
    .data?.flatMap((level) => groupLevelSchema.safeParse(level).data ?? [])
    .slice(0, MAXIMUM_GROUP_LEVELS);

  return levels === undefined || levels.length === 0 ? undefined : levels;
}

/**
 * Reads a whole number of at least one from the link, a number or its text; none otherwise.
 */
function parsePositiveInteger(value: unknown): number | undefined {
  const number = typeof value === "string" ? Number(value) : value;

  return typeof number === "number" && Number.isInteger(number) && number >= 1
    ? number
    : undefined;
}

/**
 * Reads the sorts from the link, one object or a list of them, first sort first; none when there are none.
 */
function parseSorts(value: unknown): GroupSort[] | undefined {
  const sorts = groupSortsSchema.safeParse(
    Array.isArray(value) ? value : [value],
  ).data;

  return sorts === undefined || sorts.length === 0 ? undefined : sorts;
}
