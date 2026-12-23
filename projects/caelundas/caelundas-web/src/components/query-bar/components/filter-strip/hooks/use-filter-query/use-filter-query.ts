import { useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";

import { useEventFilterTree } from "../use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree";

import { EMPTY_EVENT_FILTER } from "./event-filters.constants";

import type { QueryParameters } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { EventFilterQuery } from "./event-filters.types";
import type {
  UseFilterQueryOptions,
  UseFilterQueryResult,
} from "./use-filter-query.types";

// 🧩 Hook

/**
 * Reads the link's filter and writes its finished rules in place; rules still being built stay here.
 */
export function useFilterQuery(
  options: Readonly<UseFilterQueryOptions> = {},
): UseFilterQueryResult {
  const { effectiveFilter = EMPTY_EVENT_FILTER } = options;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { isSameEventFilter, omitDraftRules } = useEventFilterTree();
  const filter = useSearch({
    from: "/",
    select: (search) => search.filter,
    structuralSharing: true,
  });
  // The tree being edited, drafts included, until the link moves elsewhere.
  const [edited, setEdited] = useState<EventFilterQuery | undefined>();
  const [seen, setSeen] = useState(filter);

  // 🏗 Setup
  if (!isSameEventFilter(filter, seen)) {
    setSeen(filter);

    if (
      edited !== undefined &&
      !isSameEventFilter(filter, omitDraftRules(edited))
    ) {
      setEdited(undefined);
    }
  }

  const value = edited ?? filter ?? effectiveFilter;

  // 💪 Handlers
  const onChange = (edit: EventFilterQuery): void => {
    const next = omitDraftRules(edit);

    setEdited(edit);

    if (isSameEventFilter(next, omitDraftRules(value))) {
      return;
    }

    void navigate({
      replace: true,
      search: (previous): QueryParameters => ({
        ...previous,
        filter: next,
        page: undefined,
      }),
    });
  };
  const onReset = (): void => {
    setEdited(undefined);
    void navigate({
      replace: true,
      search: (previous): QueryParameters => ({
        ...previous,
        filter: undefined,
        page: undefined,
      }),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isDefault: filter === undefined,
    onChange,
    onReset,
    value,
  };
}
