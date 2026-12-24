import { ListTree, MousePointer2 } from "lucide-react";

import {
  DisplayStrip,
  FilterStrip,
  GroupStrip,
  SelectStrip,
  SortStrip,
} from "@codebase/presentation";

import { useDateFacet } from "./components/date-facet/hooks/use-date-facet/use-date-facet";
import { isMetricLayout } from "./components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { LayoutStrips } from "./components/layout-strips/layout-strips";
import { SkyfieldStrips } from "./components/skyfield-strips/skyfield-strips";
import { useCalendarCatalog } from "./hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog";
import { useCalendarQuery } from "./hooks/use-calendar-query/use-calendar-query";
import { useGroupCapabilities } from "./hooks/use-group-capabilities/use-group-capabilities";
import { useSkyRows } from "./hooks/use-sky-rows/use-sky-rows";
import {
  DISPLAY_MENUS,
  FILTER_MENUS,
  GROUP_MENUS,
  PICKER_MENUS,
  SORT_MENUS,
} from "./query-string.constants";

import type { FacetFieldsFragment } from "../../graphql/generated/operations";
import type { PageData } from "../calendar-frame/events-api.types";
import type { FilterDateRange } from "./components/date-facet/date-facet.types";
import type { LayoutName } from "./components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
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
  const { createDateFacet } = useDateFacet();
  const { catalog, filterCatalog } = useCalendarCatalog({
    facets,
    layout,
    selecting: query.value.selecting,
    sorting: query.value.sorting?.levels,
  });
  const sky = useSkyRows({ layout });
  const grouping = useGroupCapabilities(layout);

  // 🏗 Setup
  const dates = date === undefined ? [] : [createDateFacet(date)];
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
      <LayoutStrips
        className="contents"
        display={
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
        }
        layout={layout}
        page={page}
      />
      {layout === "skyfield" ? (
        <>
          {filterStrip}
          <SkyfieldStrips className="contents" />
        </>
      ) : (
        <>
          {layout === "table" || isMetricLayout(layout) ? (
            <div
              className="contents"
              data-testid="select-strip"
            >
              <SelectStrip
                catalog={catalog}
                className="contents"
                icon={MousePointer2}
                menus={{
                  ...PICKER_MENUS,
                  placeholder:
                    layout === "table" ? "Select..." : "Select metrics",
                }}
                onChange={query.onChange}
                value={query.value}
                bulkFacets
              />
            </div>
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
