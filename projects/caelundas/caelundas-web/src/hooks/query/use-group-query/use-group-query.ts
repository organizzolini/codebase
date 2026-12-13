import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { createEventGroupFields } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";

import { useGroupRules } from "./hooks/use-group-rules/use-group-rules";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { QueryParameters } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.types";
import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type { UseGroupRulesResult } from "./hooks/use-group-rules/use-group-rules.types";
import type {
  UseGroupQueryOptions,
  UseGroupQueryResult,
} from "./use-group-query.types";

// 🧩 Hook

/**
 * Reads the link's grouping and writes its changes, mirroring the tags a level picks as filter rules in the same entry.
 */
export function useGroupQuery(
  facets: readonly FacetFieldsFragment[] = [],
  options: Readonly<UseGroupQueryOptions> = {},
): UseGroupQueryResult {
  const { effectiveFilter = EMPTY_EVENT_FILTER } = options;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { applyGroupRules } = useGroupRules();
  const group = useSearch({
    from: "/",
    select: (search) => search.group,
    structuralSharing: true,
  });
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup

  // 💪 Handlers
  const onChange: UseGroupQueryResult["onChange"] = (next) => {
    void navigate({
      replace: false,
      search: (previous) => ({
        ...toGroupSearch(previous, next, {
          applyGroupRules,
          effectiveFilter,
          fields,
        }),
        page: undefined,
      }),
    });
  };
  const onReset = (): void => {
    onChange([]);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isDefault: group === undefined,
    onChange,
    onReset,
    value: group ?? [],
  };
}

// 🔏 Private Functions

/**
 * The link after a grouping change: the grouping, none being the default, and the filter with the rules its tags own.
 */
function toGroupSearch(
  previous: Readonly<QueryParameters>,
  group: readonly EventGroupLevelInput[],
  context: Readonly<{
    applyGroupRules: UseGroupRulesResult["applyGroupRules"];
    effectiveFilter: EventFilterQuery;
    fields: readonly EventGroupField[];
  }>,
): QueryParameters {
  const base = previous.filter ?? context.effectiveFilter;
  const filter = context.applyGroupRules(base, group, context.fields);

  return {
    ...previous,
    group: group.length === 0 ? undefined : group,
    ...(filter === base ? {} : { filter }),
  };
}
