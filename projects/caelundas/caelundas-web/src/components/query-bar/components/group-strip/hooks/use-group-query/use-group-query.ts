import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import { EMPTY_EVENT_FILTER } from "../../../filter-strip/hooks/use-filter-query/event-filters.constants";
import { createEventGroupFields } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import {
  mergeDormantGroups,
  pickOfferedGroups,
} from "./event-group-layouts.utilities";
import { useGroupRules } from "./hooks/use-group-rules/use-group-rules";

import type { FacetFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { EventGroupLevelInput } from "../../../../../calendar-frame/events-api.types";
import type { EventFilterQuery } from "../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { QueryParameters } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { EventGroupField } from "./event-groups.types";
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
  const { effectiveFilter = EMPTY_EVENT_FILTER, layout } = options;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { applyGroupRules } = useGroupRules();
  const group = useSearch({
    from: "/",
    select: (search) => search.group,
    structuralSharing: true,
  });
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const levels = useMemo(
    () =>
      layout === undefined
        ? (group ?? [])
        : pickOfferedGroups(group ?? [], layout),
    [group, layout],
  );

  // 🏗 Setup

  // 💪 Handlers
  const onChange: UseGroupQueryResult["onChange"] = (next) => {
    void navigate({
      replace: false,
      search: (previous): QueryParameters => ({
        ...toGroupSearch(
          previous,
          layout === undefined
            ? next
            : mergeDormantGroups(next, previous.group ?? [], layout),
          {
            applyGroupRules,
            effectiveFilter,
            fields,
          },
        ),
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
    isDefault: levels.length === 0,
    onChange,
    onReset,
    value: levels,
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
