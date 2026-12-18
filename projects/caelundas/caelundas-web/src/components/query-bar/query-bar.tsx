import { useMemo } from "react";

import { DisplayStrip } from "./components/display-strip/display-strip";
import { FilterStrip } from "./components/filter-strip/filter-strip";
import { GroupStrip } from "./components/group-strip/group-strip";
import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { PageStrip } from "./components/page-strip/page-strip";
import { SelectStrip } from "./components/select-strip/select-strip";
import { SkyfieldStrips } from "./components/skyfield-strips/skyfield-strips";
import { SortStrip } from "./components/sort-strip/sort-strip";
import { ViewStrip } from "./components/view-strip/view-strip";
import { useFoldQuery } from "./hooks/use-fold-query/use-fold-query";
import { useQueryStrip } from "./hooks/use-query-strip/use-query-strip";

import type { FacetFieldsFragment } from "../../graphql/generated/operations";
import type { PageData } from "../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { FilterDateRange } from "./components/filter-strip/filter-strip.types";
import type { EventFilterQuery } from "./components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { LayoutName } from "./components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { ResolvedView } from "./components/view-strip/view-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The data and layout the strips ask about. */
export interface QueryBarProperties {
  className?: string;
  /** The days the layout shows, drawn as the Filter strip's date range. */
  date?: FilterDateRange | undefined;
  /** The filter the calendar opens on, which a link naming none stands for. */
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
  layout: LayoutName;
  /** Where the table's page sits; no Page strip without it. */
  page?: null | PageData | undefined;
  views: readonly ResolvedView[];
}

// 🧩 Component

/** Renders what asks the calendar a question, in a row: layout, look, view, paging, selecting, grouping, sorting, then filter. */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const { className, date, effectiveFilter, facets, layout, page, views } =
    properties;

  // 🪝 Hooks
  const { onChange, value } = useFoldQuery();
  const { createStripFolds } = useQueryStrip();
  const folds = useMemo(
    () => createStripFolds(value, onChange),
    [createStripFolds, onChange, value],
  );

  // 🏗 Setup
  const filterStrip = (
    <FilterStrip
      className="contents"
      date={date}
      effectiveFilter={effectiveFilter}
      facets={facets}
      fold={folds.filter}
      layout={layout}
      views={views}
    />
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
        className="contents"
        layout={layout}
      />
      <DisplayStrip
        className="contents"
        layout={layout}
      />
      {layout === "skyfield" ? (
        <>
          {filterStrip}
          <SkyfieldStrips className="contents" />
        </>
      ) : (
        <>
          <ViewStrip
            className="contents"
            effectiveFilter={effectiveFilter}
            facets={facets}
          />
          <PageStrip
            className="contents"
            layout={layout}
            page={page}
          />
          <SelectStrip
            className="contents"
            facets={facets}
            fold={folds.select}
            layout={layout}
          />
          <GroupStrip
            className="contents"
            effectiveFilter={effectiveFilter}
            facets={facets}
            fold={folds.group}
            layout={layout}
          />
          <SortStrip
            className="contents"
            facets={facets}
            fold={folds.sort}
            layout={layout}
          />
          {filterStrip}
        </>
      )}
    </div>
  );
}
