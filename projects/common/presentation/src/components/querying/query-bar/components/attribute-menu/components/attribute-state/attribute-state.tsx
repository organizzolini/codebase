import {
  QUERY_MENU_CUT_REASON,
  QUERY_MENU_LOADING_REASON,
} from "../../../../../query-menu-tree/query-menu-tree.constants";
import { useAttributePicks } from "../../hooks/use-attribute-picks/use-attribute-picks";
import { useFacetToggle } from "../../hooks/use-facet-toggle/use-facet-toggle";

import { useAttributeMatches } from "./hooks/use-attribute-matches/use-attribute-matches";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalogLimits } from "../../../../query-bar.types";
import type {
  AttributeIndex,
  AttributeRowModel,
  AttributeStrip,
  AttributeView,
} from "../../attribute-menu.types";
import type { UseAttributeMatchesResult } from "./hooks/use-attribute-matches/use-attribute-matches.types";
import type { ReactNode } from "react";

// 🔖 Type

/** What every row is worked out from, and what draws them. */
export interface AttributeStateProperties {
  /** Draws with the view, the search's matches and their ids, and the tick. */
  children: (state: AttributeStateValue) => ReactNode;
  either?: string | undefined;
  failedAttributes?: readonly string[] | undefined;
  /** Starts each match's id. */
  idPrefix: string;
  index: AttributeIndex;
  /** Whether the rest of the attributes are on their way. */
  isLoading?: boolean | undefined;
  limits?: QueryCatalogLimits | undefined;
  loadingAttributes?: readonly string[] | undefined;
  onChange: (query: QueryState) => void;
  query: QueryState;
  search: string;
  strip: AttributeStrip;
}

/** What a menu draws from. */
export interface AttributeStateValue {
  found: ReturnType<UseAttributeMatchesResult["listMatches"]>;
  ids: readonly string[];
  onTick: (row: AttributeRowModel) => void;
  /** Why not every row is listed, or empty. */
  reason: string;
  view: AttributeView;
}

// 🧩 Component

/**
 * Works out once, for a menu or a sheet, what its rows are drawn from and what a tick writes.
 */
export function AttributeState(
  properties: Readonly<AttributeStateProperties>,
): ReactNode {
  const { either, idPrefix, index, isLoading, onChange, query, strip } =
    properties;

  // 🪝 Hooks
  const { listMatches } = useAttributeMatches();
  const { pickedSlugs, toFacets, toggleFilter, toPlaces } = useAttributePicks();
  const { toggleFacet } = useFacetToggle();

  // 🏗 Setup
  const view: AttributeView = {
    either,
    failed: new Set(properties.failedAttributes),
    index,
    isLoading,
    limits: properties.limits,
    loading: new Set(properties.loadingAttributes),
    picked: pickedSlugs(index, query, { either, strip }),
    places: toPlaces(index, query, strip),
    query,
    strip,
  };
  const found = listMatches(view, properties.search);
  const ids = found.paths.map(({ path }) => `${idPrefix}-${path.join("-")}`);

  const unread = isLoading === true ? QUERY_MENU_LOADING_REASON : "";
  const reason = found.isCut ? QUERY_MENU_CUT_REASON : unread;

  // 💪 Handlers
  const onTick = ({ path }: AttributeRowModel): void => {
    const next =
      strip === "filter"
        ? toggleFilter(index, query, { either, path })
        : toggleFacet(index, query, { path, strip, toFacets });

    if (next !== query) onChange(next);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return properties.children({ found, ids, onTick, reason, view });
}
