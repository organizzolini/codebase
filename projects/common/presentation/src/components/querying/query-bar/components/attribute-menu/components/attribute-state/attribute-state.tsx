import { useAttributePicks } from "../../hooks/use-attribute-picks/use-attribute-picks";
import { useFilterToggle } from "../../hooks/use-filter-toggle/use-filter-toggle";
import { useLevelToggle } from "../../hooks/use-level-toggle/use-level-toggle";

import { useAttributeMatches } from "./hooks/use-attribute-matches/use-attribute-matches";

import type {
  QueryCatalogLimits,
  QueryState,
} from "../../../../query-bar.types";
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
  view: AttributeView;
}

// 🧩 Component

/**
 * Works out once, for a menu or a sheet, what its rows are drawn from and what a tick writes.
 */
export function AttributeState(
  properties: Readonly<AttributeStateProperties>,
): ReactNode {
  const { either, idPrefix, index, onChange, query, strip } = properties;

  // 🪝 Hooks
  const { listMatches } = useAttributeMatches();
  const { pickedSlugs, toPlaces } = useAttributePicks();
  const { toggleFilter } = useFilterToggle();
  const { toggleLevel } = useLevelToggle();

  // 🏗 Setup
  const view: AttributeView = {
    either,
    failed: new Set(properties.failedAttributes),
    index,
    limits: properties.limits,
    loading: new Set(properties.loadingAttributes),
    picked: pickedSlugs(index, query, { either, strip }),
    places: toPlaces(index, query, strip),
    query,
    strip,
  };
  const found = listMatches(view, properties.search);
  const ids = found.paths.map(({ path }) => `${idPrefix}-${path.join("-")}`);

  // 💪 Handlers
  const onTick = ({ path }: AttributeRowModel): void => {
    const next =
      strip === "filter"
        ? toggleFilter(index, query, { either, path })
        : toggleLevel(index, query, { path, strip });

    if (next !== query) onChange(next);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return properties.children({ found, ids, onTick, view });
}
