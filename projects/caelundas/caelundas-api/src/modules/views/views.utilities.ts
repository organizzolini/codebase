import { TAG_OPERATORS } from "../filtering/modules/predicates/event-filter-fields.constants";

import type { ViewRule } from "./views.types";

// 🌎 Public Functions

/**
 * The listed paths of a root as alternatives, one rule each for an "or" group to join, since the paths of one rule on different branches would all have to hold.
 */
export function anyOf(root: string, paths: readonly string[]): ViewRule[] {
  return paths.map((path): ViewRule => ({
    operator: TAG_OPERATORS.isAnyOf,
    paths: [path],
    root,
  }));
}
