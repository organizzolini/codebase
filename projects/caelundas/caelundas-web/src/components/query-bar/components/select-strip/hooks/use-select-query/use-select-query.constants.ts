import type { FacetFieldsFragment } from "../../../../../../graphql/generated/operations";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * No facets, held once so a default does not rebuild a memo.
 */
export const NO_FACETS: readonly FacetFieldsFragment[] = [];

/**
 * No columns or metrics named.
 */
export const NO_SELECTION: readonly string[] = [];
