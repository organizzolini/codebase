import { TAG_OPERATORS } from "../filtering/modules/query-building/event-filter-fields.constants";

import type { PresetRule } from "./presets.types";

// 🌎 Public Functions

/**
 * The listed paths of a root as alternatives, one rule each for an "or" group to join, since the paths of one rule on different branches would all have to hold.
 */
export function anyOf(root: string, paths: readonly string[]): PresetRule[] {
  return paths.map((path): PresetRule => ({
    operator: TAG_OPERATORS.isAnyOf,
    paths: [path],
    root,
  }));
}

// 🔏 Private Functions
