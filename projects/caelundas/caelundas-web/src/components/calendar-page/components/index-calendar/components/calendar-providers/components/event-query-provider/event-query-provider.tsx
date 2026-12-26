import { useGroupQuery } from "../../../../../../../query-bar/hooks/use-group-query/use-group-query";
import { EventQueryContext } from "../../../event-menu/event-menu.constants";

import type { SortLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { LevelsGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { QueryFilterRule } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Query inputs and handlers shared with event context menus.
 */
export interface EventQueryProviderProperties {
  children?: ReactNode;
  className?: string;
  fields?: readonly EventGroupField[] | undefined;
  filter?: readonly QueryFilterRule[] | undefined;
  layout?: LayoutName | undefined;
  onFilterChange?: ((filter: QueryFilterRule[]) => void) | undefined;
  onGroupingChange?: ((grouping: LevelsGrouping) => void) | undefined;
  onSortChange?:
    | ((sort: readonly SortLevelInput[] | undefined) => void)
    | undefined;
  sort?: readonly SortLevelInput[] | undefined;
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
    fields = [],
    filter = [],
    layout = "calendar-month",
    onFilterChange = () => {},
    onGroupingChange = () => {},
    onSortChange = () => {},
    sort,
  } = properties;

  // 🪝 Hooks
  const grouping = useGroupQuery();

  // 🏗 Setup
  const eventQuery = {
    fields,
    filter,
    grouping: grouping.value,
    isDefaultGrouping: grouping.isDefault,
    layout,
    onFilterChange,
    onGroupingChange,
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
