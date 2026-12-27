import { useMemo } from "react";

import { useAttributeIndex } from "@codebase/presentation";

import {
  expandQuery,
  toLayoutAttributes,
} from "../../../../../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities";
import { createEventGroupFields } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  readDates,
  readDateView,
  toFilterEdit,
} from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { readOpeningLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import {
  defaultGroup,
  readDisplay,
} from "../../../../../query-bar/query-string.utilities";
import { parseCalendarDate } from "../use-calendar-days/calendar-days.utilities";

import type {
  AttributeFieldsFragment,
  SortLevelInput,
} from "../../../../../../graphql/generated/operations";
import type {
  GroupingWrite,
  LevelsGrouping,
  SortWrite,
} from "../../../../../calendar-frame/events-api.types";
import type { LayoutContext } from "../../../../../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.types";
import type {
  UseIndexCalendarOptions,
  UseIndexCalendarResult,
} from "./use-index-calendar.types";
import type {
  Attribute,
  QueryFilterRule,
  UseAttributeIndexResult,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Derives the anchor date, display flags, group fields, and sort state for `IndexCalendar`.
 */
export function useIndexCalendar(
  options: Readonly<UseIndexCalendarOptions>,
): UseIndexCalendarResult {
  const { attributes = [], facets = [], page, query, search = {} } = options;
  const { onChange, value } = query;
  const opening = readOpeningLayout(search.layout);
  const { day } = readDateView(readDates(search.filtering?.rules), opening);

  // 🪝 Hooks
  const { splitLevels } = useAttributeIndex();
  const anchor = useMemo(() => parseCalendarDate(day, new Date()), [day]);
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup
  const firstPosition = page ? (page.page - 1) * page.size + 1 : undefined;
  // As the reads take it: each root written out.
  const sort = expandSort(value.sorting, attributes, {
    columns: value.selecting?.attributes,
    layout: opening,
  });

  // 💪 Handlers
  // The event menu and headers write through the strips' writer, from the link's own levels.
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
          value.grouping?.levels === undefined
            ? defaultGroup(fields)
            : value.grouping;
        const grouping = write(
          makeSplitGrouping(splitLevels)(held, field, offered),
        );

        onChange({ ...value, grouping });
      }) satisfies GroupingWrite,
      // The table's headers and the Charts layout still hand over no sorts as `undefined`.
      handleSortChange: ((field, write): void => {
        const offered = toLayoutAttributes(attributes, {
          columns: value.selecting?.attributes,
          layout: opening,
        });
        const held = value.sorting?.levels ?? [];
        const next = write(makeSplitSort(splitLevels)(held, field, offered));

        onChange({ ...value, sorting: next && { levels: next } });
      }) satisfies SortWrite,
    }),
    [attributes, fields, onChange, opening, value],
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
  sorting: undefined | { levels: readonly SortLevelInput[] },
  rows: readonly AttributeFieldsFragment[],
  context: Readonly<LayoutContext>,
): SortLevelInput[] | undefined {
  return expandQuery({ sorting }, toLayoutAttributes(rows, context)).sorting
    ?.levels;
}

/** The link's grouping with any root holding the pick written out, for a writer to change. */
function makeSplitGrouping(
  splitLevels: UseAttributeIndexResult["splitLevels"],
): (
  { levels, ...grouping }: Readonly<LevelsGrouping>,
  field: string,
  attributes: readonly Attribute[],
) => LevelsGrouping {
  return (
    { levels, ...grouping }: Readonly<LevelsGrouping>,
    field: string,
    attributes: readonly Attribute[],
  ): LevelsGrouping => {
    return { ...grouping, levels: splitLevels(attributes, levels, { field }) };
  };
}

/** The link's sort with any root holding the pick written out, its order kept by each. */
function makeSplitSort(
  splitLevels: UseAttributeIndexResult["splitLevels"],
): (
  sort: readonly SortLevelInput[],
  field: string,
  attributes: readonly Attribute[],
) => SortLevelInput[] {
  return (
    sort: readonly SortLevelInput[],
    field: string,
    attributes: readonly Attribute[],
  ): SortLevelInput[] => {
    const split = new Map<string, SortLevelInput>();

    for (const { field: level, order } of sort) {
      const slugs = splitLevels(attributes, [level], { field, strip: "sort" });

      for (const slug of slugs) {
        if (!split.has(slug)) split.set(slug, { field: slug, order });
      }
    }

    return [...split.values()];
  };
}
