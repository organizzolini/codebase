import { useNavigate, useSearch } from "@tanstack/react-router";
import { Shapes, Smile } from "lucide-react";
import { createElement, useMemo } from "react";

import { useLayoutNames } from "../../../layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names";
import { useMetricCatalog } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { DATE_FIELD, PAGE_SIZES } from "../../query-string.constants";
import { defaultPage, readSelectedColumns } from "../../query-string.utilities";
import { createEventGroupFields } from "../use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useDateRules } from "../use-layout-parameters/hooks/use-layout/hooks/use-date-rules/use-date-rules";

import { useQueryLink } from "./hooks/use-query-link/use-query-link";

import type {
  UseCalendarQueryProperties,
  UseCalendarQueryResult,
} from "./use-calendar-query.types";
import type { QueryFacetModel, QueryState } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads the link as the shared strips' state and writes their changes, all but the days and display as history entries.
 */
export function useCalendarQuery(
  properties: Readonly<UseCalendarQueryProperties>,
): UseCalendarQueryResult {
  const { attributes, facets, layout } = properties;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const search = useSearch({
    from: "/",
    select: (current) => ({
      display: current.display,
      filtering: current.filtering,
      grouping: current.grouping,
      layout: current.layout,
      pagination: current.pagination,
      selecting: current.selecting,
      sorting: current.sorting,
    }),
    structuralSharing: true,
  });
  const { catalog: metricCatalog } = useMetricCatalog();
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const { toCalendarQuery, toColumnsSearch, toQueryString } = useQueryLink();
  const { readTimelineScale } = useDateRules();
  const { toLayoutOptionSlug } = useLayoutNames();

  // 🏗 Setup
  const value = {
    ...toCalendarQuery(search, { attributes, fields, layout, metricCatalog }),
    layout: toLayoutOptionSlug(
      layout,
      readTimelineScale(search.filtering?.rules),
    ),
  };

  // 💪 Handlers
  // A new view, selection, filter, grouping or sort is a history entry; a look
  // or the days are not.
  const onChange: UseCalendarQueryResult["onChange"] = (next, edit) => {
    void navigate({
      replace: JSON.stringify(toEntry(next)) === JSON.stringify(toEntry(value)),
      search: (previous) =>
        toQueryString(next, {
          ...edit,
          attributes,
          fields,
          layout,
          metricCatalog,
          previous,
        }),
    });
  };
  const onPageChange: UseCalendarQueryResult["onPageChange"] = ({
    page,
    size,
  }) => {
    const standard = defaultPage();

    void navigate({
      replace: false,
      search: (previous) => ({
        ...previous,
        pagination:
          page === standard.page && size === standard.size
            ? undefined
            : {
                page,
                size:
                  PAGE_SIZES.find((offered) => offered === size) ??
                  standard.size,
              },
      }),
    });
  };
  const toSearch: UseCalendarQueryResult["toSearch"] = (next, previous) =>
    toQueryString(next, {
      attributes,
      fields,
      layout,
      metricCatalog,
      previous,
    });
  const onColumnsChange: UseCalendarQueryResult["onColumnsChange"] = (
    columns,
  ) => {
    void navigate({
      replace: false,
      search: (previous) => toColumnsSearch(previous, columns, metricCatalog),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    columns:
      layout === "table" ? readSelectedColumns(search.selecting) : undefined,
    onChange,
    onColumnsChange,
    onPageChange,
    pagination: search.pagination ?? defaultPage(),
    symbolsFacet: toSymbolsFacet(value, onChange),
    toSearch,
    value,
  };
}

// 🔏 Private Functions

/** What of a state, when it changes, is a new history entry. */
function toEntry({
  filtering,
  grouping,
  selecting,
  sorting,
  viewing,
}: QueryState): unknown[] {
  const filters = filtering?.rules.filter(({ field }) => field !== DATE_FIELD);

  return [filters ?? [], grouping, selecting, sorting, viewing];
}

/** The Display strip's one facet: which symbols are drawn, a press switching them. */
function toSymbolsFacet(
  value: QueryState,
  onChange: UseCalendarQueryResult["onChange"],
): QueryFacetModel {
  const isEmojis = value.display.includes("emojis");

  return {
    icon: createElement(isEmojis ? Smile : Shapes, { "aria-hidden": "true" }),
    key: "symbols",
    label: isEmojis ? "Emojis" : "Glyphs",
    onPress: () => {
      onChange({
        ...value,
        display: isEmojis
          ? value.display.filter((slug) => slug !== "emojis")
          : [...value.display, "emojis"],
      });
    },
    title: isEmojis ? "Emojis, switch to glyphs" : "Glyphs, switch to emojis",
  };
}
