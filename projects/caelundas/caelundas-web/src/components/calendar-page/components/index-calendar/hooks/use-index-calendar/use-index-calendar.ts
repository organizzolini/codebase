import { useMemo } from "react";

import {
  expandSorting,
  readDates,
  readRules,
  useAttributeIndex,
} from "@codebase/presentation";

import { toLayoutAttributes } from "../../../../../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities";
import { createEventGroupFields } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { readDateView } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { readOpeningLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { MAXIMUM_SORTED_ATTRIBUTES } from "../../../../../query-bar/query-string.constants";
import {
  defaultGroup,
  readDisplay,
} from "../../../../../query-bar/query-string.utilities";
import { parseCalendarDate } from "../use-calendar-days/calendar-days.utilities";

import type {
  AttributeFieldsFragment,
  SortingFacetInput,
} from "../../../../../../graphql/generated/operations";
import type {
  GroupingWrite,
  SortWrite,
} from "../../../../../calendar-frame/events-api.types";
import type { LayoutContext } from "../../../../../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.types";
import type {
  UseIndexCalendarOptions,
  UseIndexCalendarResult,
} from "./use-index-calendar.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🧩 Hook

/**
 * Derives the anchor date, display flags, group fields, and sort state for `IndexCalendar`.
 */
export function useIndexCalendar(
  options: Readonly<UseIndexCalendarOptions>,
): UseIndexCalendarResult {
  const {
    attributes = [],
    page,
    query,
    search = {},
    valuedAttributes = [],
  } = options;
  const { onChange, value } = query;
  const opening = readOpeningLayout(search.layout);
  const day = readDay(search.filtering?.rules, opening);

  // 🪝 Hooks
  const { splitFacets } = useAttributeIndex();
  const anchor = useMemo(() => parseCalendarDate(day, new Date()), [day]);
  const fields = useMemo(
    () => createEventGroupFields(valuedAttributes),
    [valuedAttributes],
  );

  // 🏗 Setup
  const firstPosition = page ? (page.page - 1) * page.size + 1 : undefined;
  // As the reads take it: each root written out.
  const sort = useMemo(
    () =>
      expandSort(value.sorting, attributes, {
        columns: value.selecting?.attributes,
        layout: opening,
      }),
    [attributes, opening, value.selecting?.attributes, value.sorting],
  );

  // 💪 Handlers
  // The event menu and headers write through the strips' writer, from the link's own facets.
  const handlers = useMemo(
    () => ({
      handleFilterChange: (rules: QueryFilterRule[]): void => {
        const { dates, rules: narrowing } = toFilterEdit(rules);

        onChange({ ...value, filtering: { rules: narrowing } }, { dates });
      },
      handleFilterClear: (): void => {
        // The days shown stay; only the rules narrowing them go.
        onChange({ ...value, filtering: { rules: [] } });
      },
      handleGroupingChange: ((field, write): void => {
        const offered = toLayoutAttributes(attributes, {
          columns: value.selecting?.attributes,
          layout: opening,
        });
        const held =
          value.grouping?.facets === undefined
            ? defaultGroup(fields)
            : value.grouping;
        const facets = splitFacets(offered, held.facets, { field });
        const grouping = write({ ...held, facets });

        onChange({ ...value, grouping });
      }) satisfies GroupingWrite,
      // The table's headers and the Charts layout still hand over no sorts as `undefined`.
      handleSortChange: ((field, write): void => {
        const offered = toLayoutAttributes(attributes, {
          columns: value.selecting?.attributes,
          layout: opening,
        });
        const held = value.sorting?.facets ?? [];
        const next = write(
          splitSort(held, (facet) =>
            splitFacets(offered, [facet], { field, strip: "sort" }),
          ),
        );

        onChange({ ...value, sorting: next && { facets: next } });
      }) satisfies SortWrite,
    }),
    [attributes, fields, onChange, opening, splitFacets, value],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...readDisplay(search.display),
    anchor,
    fields,
    firstPosition,
    ...handlers,
    sort,
  };
}

// 🔏 Private Functions

/** A link's sort as a layout's reads take it: each root written out. */
function expandSort(
  sorting: undefined | { facets: readonly SortingFacetInput[] },
  rows: readonly AttributeFieldsFragment[],
  context: Readonly<LayoutContext>,
): SortingFacetInput[] | undefined {
  return expandSorting(
    toLayoutAttributes(rows, context),
    sorting,
    MAXIMUM_SORTED_ATTRIBUTES,
  )?.facets;
}

/** The day the link's date rules open a layout on. */
function readDay(
  rules: Parameters<typeof readDates>[0],
  layout: Parameters<typeof readDateView>[1],
): ReturnType<typeof readDateView>["day"] {
  return readDateView(readDates(rules), layout).day;
}

/** A sort with any root holding the pick written out, its order kept by each. */
function splitSort(
  sort: readonly SortingFacetInput[],
  toSlugs: (facet: string) => readonly string[],
): SortingFacetInput[] {
  const split = new Map<string, SortingFacetInput>();

  for (const { field, order } of sort) {
    for (const slug of toSlugs(field)) {
      if (!split.has(slug)) split.set(slug, { field: slug, order });
    }
  }

  return [...split.values()];
}

/** A link's rules apart from its days, and the days, for the strips' writer. */
function toFilterEdit(filter: readonly QueryFilterRule[]): Readonly<{
  dates: null | readonly [string, string];
  rules: QueryFilterRule[];
}> {
  return { dates: readDates(filter) ?? null, rules: readRules(filter) };
}
