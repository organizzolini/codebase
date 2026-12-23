import { EMPTY_EVENT_FILTER } from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { useGroupQuery } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/use-group-query";
import { EventQueryContext } from "../../../event-menu/event-menu.constants";

import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { EventGroupField } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../../../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Query inputs and handlers shared with event context menus.
 */
export interface EventQueryProviderProperties {
  children?: ReactNode;
  className?: string;
  effectiveFilter?: EventFilterQuery | undefined;
  facets?: readonly FacetFieldsFragment[] | undefined;
  fields?: readonly EventGroupField[] | undefined;
  layout?: LayoutName | undefined;
  onFilterChange?: ((filter: EventFilterQuery) => void) | undefined;
  onSortChange?:
    | ((sort: readonly QuerySortLevel[] | undefined) => void)
    | undefined;
  sort?: readonly QuerySortLevel[] | undefined;
}

// 🧩 Component

/**
 * Resolves the active grouping and provides the shared event query context.
 */
export function EventQueryProvider(
  properties: Readonly<EventQueryProviderProperties>,
): ReactNode {
  const {
    children,
    className,
    effectiveFilter,
    facets = [],
    fields = [],
    layout = "calendar-month",
    onFilterChange = () => {},
    onSortChange = () => {},
    sort,
  } = properties;

  // 🪝 Hooks
  const grouping = useGroupQuery(facets, {
    effectiveFilter,
    layout,
  });

  // 🏗 Setup
  const eventQuery = {
    fields,
    filter: effectiveFilter ?? EMPTY_EVENT_FILTER,
    grouping: grouping.value,
    isDefaultGrouping: grouping.isDefault,
    layout,
    onFilterChange,
    onGroupingChange: grouping.onChange,
    onSortChange,
    sort,
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-query-provider"
    >
      <EventQueryContext value={eventQuery}>{children}</EventQueryContext>
    </div>
  );
}
