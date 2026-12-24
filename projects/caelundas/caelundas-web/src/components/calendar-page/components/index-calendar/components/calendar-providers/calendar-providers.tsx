import { LayoutGroupsProvider } from "../layout-groups-provider/layout-groups-provider";

import { EventQueryProvider } from "./components/event-query-provider/event-query-provider";
import { MetricCatalogProvider } from "./components/metric-catalog-provider/metric-catalog-provider";
import { TagIconsProvider } from "./components/tag-icons-provider/tag-icons-provider";
import { useOpenQuery } from "./hooks/use-open-query/use-open-query";

import type {
  FacetFieldsFragment,
  SortLevelInput,
} from "../../../../../../graphql/generated/operations";
import type {
  EventGrouping,
  FilterRule,
} from "../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Context values and query state provided to the calendar tree.
 */
export interface CalendarProvidersProperties {
  children?: ReactNode;
  className?: string;
  facets?: readonly FacetFieldsFragment[];
  fields?: readonly EventGroupField[];
  filter?: readonly FilterRule[] | undefined;
  layout?: LayoutName;
  onFilterChange?: (filter: FilterRule[]) => void;
  onGroupingChange?: (grouping: EventGrouping) => void;
  onSortChange?: (sort: readonly SortLevelInput[] | undefined) => void;
  sort?: readonly SortLevelInput[] | undefined;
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
    facets = [],
    fields,
    filter,
    layout,
    onFilterChange,
    onGroupingChange,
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
              fields={fields}
              filter={filter}
              layout={layout}
              onFilterChange={onFilterChange}
              onGroupingChange={onGroupingChange}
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
