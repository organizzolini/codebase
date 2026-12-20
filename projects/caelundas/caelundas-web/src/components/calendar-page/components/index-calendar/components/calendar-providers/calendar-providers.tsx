import { LayoutGroupsProvider } from "../layout-groups-provider/layout-groups-provider";

import { EventQueryProvider } from "./components/event-query-provider/event-query-provider";
import { MetricCatalogProvider } from "./components/metric-catalog-provider/metric-catalog-provider";
import { TagIconsProvider } from "./components/tag-icons-provider/tag-icons-provider";
import { useOpenQuery } from "./hooks/use-open-query/use-open-query";

import type { FacetFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { EventGroupField } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Context values and query state provided to the calendar tree.
 */
export interface CalendarProvidersProperties {
  children?: ReactNode;
  className?: string;
  effectiveFilter?: EventFilterQuery | undefined;
  facets?: readonly FacetFieldsFragment[];
  fields?: readonly EventGroupField[];
  layout?: LayoutName;
  onFilterChange?: (filter: EventFilterQuery) => void;
  onSortChange?: (sort: readonly QuerySortLevel[] | undefined) => void;
  sort?: readonly QuerySortLevel[] | undefined;
}

// 🧩 Component

/**
 * Wraps the calendar in metric, icon, group, and query providers.
 */
export function CalendarProviders(
  properties: Readonly<CalendarProvidersProperties>,
): ReactNode {
  const {
    children,
    className,
    effectiveFilter,
    facets = [],
    fields,
    layout,
    onFilterChange,
    onSortChange,
    sort,
  } = properties;

  // 🪝 Hooks
  const opening = useOpenQuery();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-providers"
    >
      <MetricCatalogProvider className="contents">
        <TagIconsProvider
          className="contents"
          facets={facets}
        >
          <LayoutGroupsProvider
            className="contents"
            onOpenChange={opening.onChange}
            open={opening.value}
          >
            <EventQueryProvider
              className="contents"
              effectiveFilter={effectiveFilter}
              facets={facets}
              fields={fields}
              layout={layout}
              onFilterChange={onFilterChange}
              onSortChange={onSortChange}
              sort={sort}
            >
              {children}
            </EventQueryProvider>
          </LayoutGroupsProvider>
        </TagIconsProvider>
      </MetricCatalogProvider>
    </div>
  );
}
