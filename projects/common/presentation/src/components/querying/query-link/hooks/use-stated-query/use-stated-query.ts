import { useCallback } from "react";

import { useQueryCatalog } from "../use-query-catalog/use-query-catalog";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { UseStatedQueryResult } from "./use-stated-query.types";

// 🧩 Hook

/**
 * Writes a query as a link states it: defaults and empty parts left out.
 */
export function useStatedQuery(): UseStatedQueryResult {
  // 🪝 Hooks
  const { toFirstPage, toStatedFacets } = useQueryCatalog();

  // 🏗 Setup

  // 💪 Handlers
  const toStatedQuery = useCallback<UseStatedQueryResult["toStatedQuery"]>(
    (previous, next, defaults) => {
      const { filtering } = next;
      const grouping = toStatedFacets(next.grouping?.facets, defaults.grouping);
      const sorting = toStatedFacets(next.sorting?.facets, defaults.sorting);
      const sorted = toStatedFacets(previous.sorting?.facets, defaults.sorting);
      const isChanged =
        filtering !== previous.filtering ||
        JSON.stringify([sorting, grouping]) !==
          JSON.stringify([sorted, previous.grouping]);

      return {
        filtering,
        grouping,
        pagination: isChanged
          ? toFirstPage(previous.pagination, defaults.pageSize)
          : previous.pagination,
        sorting,
      };
    },
    [toFirstPage, toStatedFacets],
  );

  const toColumnsQuery = useCallback<UseStatedQueryResult["toColumnsQuery"]>(
    (previous, columns, defaults) => {
      const drawn = columns.length === 0 ? defaults.columns : columns;
      const metrics = previous.selecting?.metrics;
      const sorts = previous.sorting?.facets.filter(
        ({ field }) => drawn.includes(field) || defaults.isKeptSort(field),
      );

      return {
        pagination: toFirstPage(previous.pagination, defaults.pageSize),
        selecting: toStatedSelecting(columns, metrics, defaults.columns),
        sorting: toStatedFacets(sorts),
      };
    },
    [toFirstPage, toStatedFacets],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    toColumnsQuery,
    toNamedParts,
    toStatedQuery,
    toTickedDisplay,
  };
}

// 🔏 Private Functions

/** The query without the parts naming nothing. */
function toNamedParts<TQuery extends Partial<QueryState>>(
  query: Readonly<TQuery>,
): TQuery {
  const named: TQuery = { ...query };

  if (named.filtering?.rules.length === 0) delete named.filtering;
  if (named.grouping === undefined) delete named.grouping;
  if (named.selecting === undefined) delete named.selecting;
  if (named.sorting === undefined) delete named.sorting;
  if (named.filtering === undefined) delete named.filtering;

  return named;
}

/** The selection; none when it names nothing but the default columns. */
function toStatedSelecting(
  columns: readonly string[],
  metrics: readonly string[] | undefined,
  standard: readonly string[],
): QueryState["selecting"] {
  const isDefault = JSON.stringify(columns) === JSON.stringify(standard);
  const attributes = isDefault ? [] : [...columns];

  if (attributes.length === 0 && metrics === undefined) return undefined;

  return { attributes, ...(metrics && { metrics: [...metrics] }) };
}

/** The display options with a layout's ticks in place of those it shows. */
function toTickedDisplay<TSlug extends string>({
  exclusive,
  linked,
  shown,
  ticked,
}: Readonly<{
  exclusive: ReadonlySet<string>;
  linked: readonly TSlug[];
  shown: readonly TSlug[];
  ticked: readonly TSlug[];
}>): TSlug[] {
  const isNewlyTicked = ticked.some(
    (slug) => exclusive.has(slug) && !shown.includes(slug),
  );
  const isCleared = (slug: TSlug): boolean =>
    isNewlyTicked && exclusive.has(slug);

  return [
    ...linked.filter((slug) => !shown.includes(slug) && !isCleared(slug)),
    ...ticked.filter((slug) => !(isCleared(slug) && shown.includes(slug))),
  ];
}
