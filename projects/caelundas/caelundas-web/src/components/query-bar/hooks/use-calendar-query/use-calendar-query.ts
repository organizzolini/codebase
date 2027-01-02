import { useNavigate, useSearch } from "@tanstack/react-router";
import { Shapes, Smile } from "lucide-react";
import { createElement, useMemo } from "react";

import { useCalendarDays } from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { useLayoutNames } from "../../../layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names";
import { useMetricCatalog } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { PAGE_SIZES } from "../../query-string.constants";
import { defaultPage, readSelectedColumns } from "../../query-string.utilities";
import { createEventGroupFields } from "../use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { isPagedLayout } from "../use-layout-parameters/layout-names.utilities";

import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";
import { useQueryLink } from "./hooks/use-query-link/use-query-link";
import { listKnownViews } from "./use-calendar-query.utilities";

import type { CalendarSearch } from "../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type {
  UseCalendarQueryProperties,
  UseCalendarQueryResult,
} from "./use-calendar-query.types";
import type { QueryFacetModel, QueryState } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads the link as the shared strips' state and writes their changes, all but the display as history entries.
 */
export function useCalendarQuery(
  properties: Readonly<UseCalendarQueryProperties>,
): UseCalendarQueryResult {
  const { attributes, isUnread = false, layout, valuedAttributes } = properties;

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
      "skyfield.projection": current["skyfield.projection"],
      sorting: current.sorting,
    }),
    structuralSharing: true,
  });
  const { catalog: metricCatalog } = useMetricCatalog();
  // Worked out here, as the link's own hooks would pass the depth limit.
  const context = useMemo(() => {
    const fields = createEventGroupFields(valuedAttributes);

    return {
      attributes,
      fields,
      layout,
      metricCatalog,
      views: isUnread ? VIEWS : listKnownViews(fields, attributes),
    };
  }, [attributes, isUnread, layout, metricCatalog, valuedAttributes]);
  const { toCalendarQuery, toColumnsSearch, toQueryString } = useQueryLink();
  const { readTimelineScale } = useCalendarDays();
  const { readLayoutOption, toLayoutOptionSlug } = useLayoutNames();

  // 🏗 Setup
  const value = {
    ...toCalendarQuery(search, context),
    layout: toLayoutOptionSlug({
      layout,
      projection: search["skyfield.projection"],
      scale: readTimelineScale(search.filtering?.rules),
    }),
  };

  // 💪 Handlers
  // A new view, selection, filter, grouping or sort is a history entry; a look
  // is not, and keeps the page where it is scrolled.
  const onChange: UseCalendarQueryResult["onChange"] = (next, edit) => {
    const isLook =
      JSON.stringify(toEntry(next)) === JSON.stringify(toEntry(value));

    void navigate({
      replace: isLook,
      resetScroll: !isLook,
      search: (previous) =>
        toQueryString(next, {
          ...edit,
          ...context,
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
    toQueryString(next, { ...context, previous });
  const onColumnsChange: UseCalendarQueryResult["onColumnsChange"] = (
    columns,
  ) => {
    void navigate({
      replace: false,
      resetScroll: false,
      search: (previous) => toColumnsSearch(previous, columns, metricCatalog),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    columns: readLayoutColumns(layout, search.selecting),
    onChange,
    onColumnsChange,
    onPageChange,
    pagination: search.pagination ?? defaultPage(),
    readLayoutOption,
    symbolsFacet: toSymbolsFacet(value, onChange),
    toSearch,
    value,
  };
}

// 🔏 Private Functions

/** The columns the link names on a layout that has them. */
function readLayoutColumns(
  layout: LayoutName,
  selecting: CalendarSearch["selecting"],
): readonly string[] | undefined {
  return isPagedLayout(layout) ? readSelectedColumns(selecting) : undefined;
}

/** What of a state, when it changes, is a new history entry. */
function toEntry({
  filtering,
  grouping,
  selecting,
  sorting,
  viewing,
}: QueryState): unknown[] {
  return [filtering?.rules ?? [], grouping, selecting, sorting, viewing];
}

/** The Settings strip's one facet: which symbols are drawn, a press switching them. */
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
