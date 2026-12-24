import { ChevronLeft, ChevronRight, ListTree } from "lucide-react";
import { createElement } from "react";

import {
  DisplayStrip,
  FilterStrip,
  GroupStrip,
  SortStrip,
} from "@codebase/presentation";

import { DateFacet } from "./components/date-facet/date-facet";
import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { PageStrip } from "./components/page-strip/page-strip";
import { SelectStrip } from "./components/select-strip/select-strip";
import { SkyfieldStrips } from "./components/skyfield-strips/skyfield-strips";
import { ViewStrip } from "./components/view-strip/view-strip";
import { useCalendarCatalog } from "./hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog";
import { useCalendarQuery } from "./hooks/use-calendar-query/use-calendar-query";
import { useGroupCapabilities } from "./hooks/use-group-capabilities/use-group-capabilities";
import { isMetricLayout } from "./hooks/use-layout-parameters/layout-names.utilities";
import { useSkyRows } from "./hooks/use-sky-rows/use-sky-rows";
import {
  DISPLAY_MENUS,
  FILTER_MENUS,
  GROUP_MENUS,
  SORT_MENUS,
} from "./query-string.constants";

import type { FacetFieldsFragment } from "../../graphql/generated/operations";
import type { PageData } from "../calendar-frame/events-api.types";
import type { FilterDateRange } from "./components/date-facet/date-facet.types";
import type { LayoutName } from "./hooks/use-layout-parameters/layout-names.types";
import type { QueryFacetModel } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The data and layout the strips ask about. */
export interface QueryBarProperties {
  className?: string;
  /** The days the layout shows, drawn as the Filter strip's date range. */
  date?: FilterDateRange | undefined;
  facets: readonly FacetFieldsFragment[];
  layout: LayoutName;
  /** Where the table's page sits; no Page strip without it. */
  page?: null | PageData | undefined;
}

// 🧩 Component

/** Renders what asks the calendar a question, in a row: layout, look, view, paging, selecting, grouping, sorting, then filter. */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const { className, date, facets, layout, page } = properties;

  // 🪝 Hooks
  const query = useCalendarQuery({ facets, layout });
  const { catalog, filterCatalog } = useCalendarCatalog({
    facets,
    layout,
    selecting: query.value.selecting,
    sorting: query.value.sorting?.levels,
  });
  const sky = useSkyRows({ layout });
  const grouping = useGroupCapabilities(layout);

  // 🏗 Setup
  const dates = date === undefined ? [] : [toDateFacet(date)];
  const filterStrip = (
    <div
      className="contents"
      data-testid="filter-strip"
    >
      <FilterStrip
        catalog={filterCatalog}
        className="contents"
        facets={{ after: [], before: dates }}
        menus={FILTER_MENUS}
        onChange={query.onChange}
        value={query.value}
      />
    </div>
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-bar"
    >
      <LayoutStrip
        catalog={catalog}
        value={query.value}
      />
      <div
        className="contents"
        data-testid="display-strip"
      >
        <DisplayStrip
          catalog={catalog}
          className="contents"
          items={sky.items}
          menus={DISPLAY_MENUS}
          onChange={query.onChange}
          onPick={sky.onPick}
          picked={sky.picked}
          value={query.value}
        />
      </div>
      <ViewStrip
        catalog={catalog}
        query={query}
      />
      {layout === "table" && page ? (
        <PageStrip
          catalog={catalog}
          page={page}
          query={query}
        />
      ) : null}
      {layout === "skyfield" ? (
        <>
          {filterStrip}
          <SkyfieldStrips className="contents" />
        </>
      ) : (
        <>
          {layout === "table" || isMetricLayout(layout) ? (
            <SelectStrip
              catalog={catalog}
              layout={layout}
              onChange={query.onChange}
              value={query.value}
            />
          ) : null}
          <div
            className="contents"
            data-testid="group-strip"
          >
            <GroupStrip
              {...grouping}
              catalog={catalog}
              className="contents"
              icon={ListTree}
              menus={GROUP_MENUS}
              onChange={query.onChange}
              value={query.value}
              listedLevels
            />
          </div>
          <div
            className="contents"
            data-testid="sort-strip"
          >
            <SortStrip
              catalog={catalog}
              className="contents"
              menus={SORT_MENUS}
              onChange={query.onChange}
              value={query.value}
              bulkFacets
            />
          </div>
          {filterStrip}
        </>
      )}
    </div>
  );
}

// 🔏 Private Functions

/**
 * The facet of the days the layout shows: back, the range button, forward, and Today while the days shown leave it out.
 */
function toDateFacet(date: Readonly<FilterDateRange>): QueryFacetModel {
  const { navigation, picker } = date;

  return {
    icon: createElement(ChevronLeft, { "aria-hidden": true }),
    iconOnly: true,
    key: "date",
    label: "Previous",
    onPress: navigation.prev,
    pinned: true,
    segments: [
      {
        key: "range",
        label: navigation.title,
        ...(picker === undefined
          ? {}
          : {
              panel: (close: () => void) =>
                createElement(DateFacet, {
                  onClose: close,
                  picker,
                }),
            }),
      },
      {
        icon: createElement(ChevronRight, { "aria-hidden": true }),
        iconOnly: true,
        key: "next",
        label: "Next",
        onPress: navigation.next,
      },
      ...(navigation.isToday === true
        ? []
        : [
            {
              key: "today",
              label: "Today",
              onPress: navigation.today,
            },
          ]),
    ],
  };
}
