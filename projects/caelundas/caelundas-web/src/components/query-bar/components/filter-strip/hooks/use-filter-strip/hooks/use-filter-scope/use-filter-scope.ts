import { useEffect, useMemo } from "react";

import {
  createDefaultSkyfieldFilter,
  publishSkyfieldFacets,
} from "../../../../../../../skyfield-backdrop/hooks/use-skyfield/skyfield-details.utilities";
import { DEFAULT_VIEW_ID } from "../../../../../view-strip/view-strip.constants";
import {
  EMPTY_EVENT_FILTER,
  TAG_FIELD_PREFIX,
} from "../../../use-filter-query/event-filters.constants";
import { useFilterQuery } from "../../../use-filter-query/use-filter-query";
import { useEventFilterFields } from "../use-event-filter-fields/use-event-filter-fields";

import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { ResolvedView } from "../../../../../view-strip/view-strip.types";
import type { EventFilterQuery } from "../../../use-filter-query/event-filters.types";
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
  const { effectiveFilter, facets, layout, views } = options;
  const isSkyfield = layout === "skyfield";

  // 🪝 Hooks
  const { createEventFilterFields } = useEventFilterFields();
  const skyFacets = useMemo(() => listSkyfieldFacets(facets), [facets]);
  const defaultSkyFilter = useMemo(
    () => createDefaultSkyfieldFilter(skyFacets),
    [skyFacets],
  );
  const { onChange, value: rawQuery } = useFilterQuery({
    effectiveFilter: isSkyfield
      ? defaultSkyFilter
      : (effectiveFilter ?? getDefaultFilter(views)),
  });

  // 🏗 Setup
  const fields = useMemo(
    () =>
      isSkyfield
        ? createEventFilterFields(skyFacets).filter((field) =>
            field.id.startsWith(TAG_FIELD_PREFIX),
          )
        : createEventFilterFields(facets),
    [createEventFilterFields, facets, isSkyfield, skyFacets],
  );
  const query = isSkyfield
    ? scopeSkyfieldFilter(rawQuery, skyFacets, defaultSkyFilter)
    : rawQuery;

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (facets.length > 0) {
      publishSkyfieldFacets(facets);
    }
  }, [facets]);

  // 🎁 Result
  return { fields, onChange, query };
}

// 🔏 Private Functions

/**
 * The filter of the default view, or none when the data has no such view.
 */
function getDefaultFilter(views: readonly ResolvedView[]): EventFilterQuery {
  return (
    views.find((view) => view.id === DEFAULT_VIEW_ID)?.filter ??
    EMPTY_EVENT_FILTER
  );
}

/** Keeps only the real `Sign`, `Body`, and `Aspect` database tag facets for the Skyfield layout. */
function listSkyfieldFacets(
  facets: readonly FacetFieldsFragment[],
): FacetFieldsFragment[] {
  return facets.filter(
    (facet) =>
      facet.name === "Sign" || facet.name === "Body" || facet.name === "Aspect",
  );
}

/** Keeps Skyfield's Sign/Body/Aspect tag rules, falling back to defaults when only calendar rules are present. */
function scopeSkyfieldFilter(
  query: EventFilterQuery,
  skyFacets: readonly FacetFieldsFragment[],
  fallback: EventFilterQuery,
): EventFilterQuery {
  const allowedFields = new Set(
    skyFacets.map((facet) => `${TAG_FIELD_PREFIX}${facet.id}`),
  );
  const skyRules = query.rules.filter(
    (node) =>
      node.type === "rule" &&
      node.path[0] !== undefined &&
      allowedFields.has(node.path[0]),
  );

  if (skyRules.length === 0 && query.rules.length > 0) {
    return fallback;
  }

  return skyRules.length === query.rules.length
    ? query
    : { ...query, rules: skyRules };
}
