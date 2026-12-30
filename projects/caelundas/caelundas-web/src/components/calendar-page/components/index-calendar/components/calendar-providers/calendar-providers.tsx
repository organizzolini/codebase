import { LayoutGroupsProvider } from "../layout-groups-provider/layout-groups-provider";

import { AttributeIconsProvider } from "./components/attribute-icons-provider/attribute-icons-provider";
import { EventQueryProvider } from "./components/event-query-provider/event-query-provider";
import { useOpenQuery } from "./hooks/use-open-query/use-open-query";

import type {
  AttributeFieldsFragment,
  SortingFacetInput,
} from "../../../../../../graphql/generated/operations";
import type {
  GroupingWrite,
  SortWrite,
  ValuedAttribute,
} from "../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { QueryFilterRule } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Context values and query state provided to the calendar tree.
 */
export interface CalendarProvidersProperties {
  attributes?: readonly AttributeFieldsFragment[];
  children?: ReactNode;
  className?: string;
  fields?: readonly EventGroupField[];
  filter?: readonly QueryFilterRule[] | undefined;
  layout?: LayoutName;
  onFilterChange?: (filter: QueryFilterRule[]) => void;
  onGroupingChange?: GroupingWrite;
  onSortChange?: SortWrite;
  sort?: readonly SortingFacetInput[] | undefined;
  valuedAttributes?: readonly ValuedAttribute[];
}

// 🧩 Component

/**
 * Wraps the calendar in icon, group, and query providers.
 */
export function CalendarProviders(
  properties: Readonly<CalendarProvidersProperties>,
): ReactNode {
  const {
    attributes,
    children,
    className,
    fields,
    filter,
    layout,
    onFilterChange,
    onGroupingChange,
    onSortChange,
    sort,
    valuedAttributes = [],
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
      <AttributeIconsProvider
        className="contents"
        valuedAttributes={valuedAttributes}
      >
        <LayoutGroupsProvider
          className="contents"
          onOpenChange={opening.onChange}
          open={opening.value}
        >
          <EventQueryProvider
            attributes={attributes}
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
      </AttributeIconsProvider>
    </div>
  );
}
