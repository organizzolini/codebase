// 🏷️ Types

/** The facets drawn last: their names, keys and keys used. */
export interface FacetKeys {
  ids: readonly string[];
  keys: readonly string[];
  used: number;
}

/** A key for each facet, in order. */
export interface UseFacetKeysResult {
  keys: readonly string[];
}
