import {
  DisplayStrip,
  useCompactFocus,
  useSheetCatalog,
} from "@codebase/presentation";

import { ArrangementStrips } from "./components/arrangement-strips/arrangement-strips";
import { CompactBar } from "./components/compact-bar/compact-bar";
import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { PageStrip } from "./components/page-strip/page-strip";
import { SelectStrip } from "./components/select-strip/select-strip";
import { SkyfieldStrips } from "./components/skyfield-strips/skyfield-strips";
import { ViewStrip } from "./components/view-strip/view-strip";
import { useCalendarCatalog } from "./hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog";
import { useCalendarQuery } from "./hooks/use-calendar-query/use-calendar-query";
import { useGroupCapabilities } from "./hooks/use-group-capabilities/use-group-capabilities";
import { useSkyRows } from "./hooks/use-sky-rows/use-sky-rows";
import { DISPLAY_MENUS } from "./query-string.constants";

import type { AttributeFieldsFragment } from "../../graphql/generated/operations";
import type {
  FacetFieldsFragment,
  PageData,
} from "../calendar-frame/events-api.types";
import type { LayoutName } from "./hooks/use-layout-parameters/layout-names.types";
import type { FilterDateRange, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The data and layout the strips ask about. */
export interface QueryBarProperties {
  /** The attributes query's rows. */
  attributes: readonly AttributeFieldsFragment[];
  className?: string;
  /** The days the layout shows, drawn as the Filter strip's date range. */
  date?: FilterDateRange | undefined;
  facets: readonly FacetFieldsFragment[];
  layout: LayoutName;
  /** Where the table's page sits; no Page strip without it. */
  page?: null | PageData | undefined;
  /** How many results the layout draws, which the sheet's closing button says. */
  total?: number | undefined;
}

// 🧩 Component

/** Renders the calendar's query strips, or a sheet on phones and in Compact. */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const { attributes, className, date, facets, layout, page, total } =
    properties;

  // 🪝 Hooks
  const query = useCalendarQuery({ attributes, facets, layout });
  const { catalog } = useCalendarCatalog({
    attributes,
    facets,
    grouping: query.value.grouping,
    layout,
    selecting: query.value.selecting,
    sorting: query.value.sorting?.levels,
  });
  const sky = useSkyRows({ layout });
  const grouping = useGroupCapabilities(layout, facets);
  const { offered, sheet } = useSheetCatalog({
    catalog,
    value: query.value,
  });
  const { bar, follow } = useCompactFocus(query.value);

  // 🏗 Setup

  // 💪 Handlers
  // The bar's own change, so that turning Compact on or off keeps the focus.
  const handleChange = (next: QueryState): void => {
    follow(next);
    query.onChange(next);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={bar}
      className={className}
      data-testid="query-bar"
    >
      {sheet ? (
        <CompactBar
          catalog={offered}
          className="contents"
          date={date}
          grouping={grouping}
          layout={layout}
          onFollow={follow}
          page={page}
          query={query}
          sky={sky}
          total={total}
          variant={sheet.variant}
        />
      ) : (
        <>
          <LayoutStrip
            catalog={offered}
            value={query.value}
          />
          <div
            className="contents"
            data-testid="display-strip"
          >
            <DisplayStrip
              catalog={offered}
              className="contents"
              facets={{ after: [query.symbolsFacet] }}
              items={sky.items}
              menus={DISPLAY_MENUS}
              onChange={handleChange}
              onPick={sky.onPick}
              picked={sky.picked}
              value={query.value}
            />
          </div>
          <ViewStrip
            catalog={offered}
            query={query}
          />
          {layout === "table" && page ? (
            <PageStrip
              catalog={offered}
              page={page}
              query={query}
            />
          ) : null}
          <SelectStrip
            catalog={offered}
            layout={layout}
            onChange={query.onChange}
            value={query.value}
          />
          <ArrangementStrips
            catalog={offered}
            date={date}
            grouping={grouping}
            layout={layout}
            onChange={query.onChange}
            value={query.value}
          />
          {layout === "skyfield" ? (
            <SkyfieldStrips className="contents" />
          ) : null}
        </>
      )}
    </div>
  );
}
