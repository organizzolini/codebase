import { useState } from "react";

import { useFilterChecks } from "../use-filter-checks/use-filter-checks";
import { useFilterReading } from "../use-filter-reading/use-filter-reading";
import { useRequiredRules } from "../use-required-rules/use-required-rules";

import { useFilterWriting } from "./hooks/use-filter-writing/use-filter-writing";

import type { FilterField } from "../../../../../filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterQuery,
} from "../../../../../filter-query/filter-query.types";
import type { UseFilterQueryResult } from "./use-filter-query.types";

// 🧩 Hook

/**
 * Holds the Filters tree the link stands for, and writes the link once an edit changes it.
 */
export function useFilterQuery(
  link: FilterLink,
  fields: readonly FilterField[],
  onLinkChange: (link: FilterLink) => void,
): UseFilterQueryResult {
  // 🪝 Hooks
  const { toFilterQuery } = useFilterWriting();

  const { isSameFilterLink } = useFilterChecks();

  const { fromFilterQuery } = useFilterReading();

  const { ensureRequiredRules } = useRequiredRules();

  const [query, setQuery] = useState(() => toFilterQuery(link, fields));
  const [seenLink, setSeenLink] = useState(link);

  // 🏗 Setup
  if (!isSameFilterLink(link, seenLink)) {
    setSeenLink(link);

    if (!isSameFilterLink(link, fromFilterQuery(query, fields))) {
      setQuery(toFilterQuery(link, fields));
    }
  }

  // 💪 Handlers
  const handleQueryChange = (next: GalleryFilterQuery): void => {
    // A clear in the builder leaves neither required rule; they come back.
    const settled = ensureRequiredRules(next);
    const nextLink = fromFilterQuery(settled, fields);

    setQuery(settled);

    if (!isSameFilterLink(nextLink, fromFilterQuery(query, fields))) {
      onLinkChange(nextLink);
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { handleQueryChange, query };
}
