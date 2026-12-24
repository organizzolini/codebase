import { useMemo } from "react";

import { EMPTY_EVENT_FILTER } from "../../../use-filter-query/event-filters.constants";
import { useFilterQuery } from "../../../use-filter-query/use-filter-query";
import { useEventFilterFields } from "../use-event-filter-fields/use-event-filter-fields";

import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type {
  UseFilterScopeOptions,
  UseFilterScopeResult,
} from "./use-filter-scope.types";

// 🧩 Hook

/**
 * Gives the data's fields, all of them whatever the table's columns, and the filter being edited.
 */
export function useFilterScope(
  options: Readonly<UseFilterScopeOptions>,
): UseFilterScopeResult {
  const { effectiveFilter, facets, layout } = options;
  const isSkyfield = layout === "skyfield";

  // 🪝 Hooks
  const { createEventFilterFields } = useEventFilterFields();
  const { onChange, value: query } = useFilterQuery({
    effectiveFilter: effectiveFilter ?? EMPTY_EVENT_FILTER,
  });

  // 🏗 Setup
  const visibleFacets = useMemo(
    () => (isSkyfield ? listCelestialFacets(facets) : facets),
    [facets, isSkyfield],
  );
  const fields = useMemo(
    () => createEventFilterFields(visibleFacets),
    [createEventFilterFields, visibleFacets],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { fields, onChange, query };
}

// 🔏 Private Functions

/** Keeps the facets the Skyfield layout can show: all but the Terrestrial ones. */
function listCelestialFacets(
  facets: readonly FacetFieldsFragment[],
): FacetFieldsFragment[] {
  return facets.filter((facet) => facet.section !== "Terrestrial");
}
