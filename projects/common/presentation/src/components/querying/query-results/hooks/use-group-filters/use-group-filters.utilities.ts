import { toError } from "../../query-results.utilities";

import type {
  GroupFiltersState,
  GroupFiltersStep,
} from "./use-group-filters.types";

// 🌎 Public Functions

/** Keeps a group's options or failure; asking again forgets the failure. */
export function reduceGroupFilters(
  state: GroupFiltersState,
  step: GroupFiltersStep,
): GroupFiltersState {
  const { group, options, thrown } = step;
  const { [group]: _cleared, ...failures } = state.failures;

  if (options !== undefined) {
    return { failures, filters: { ...state.filters, [group]: options } };
  }

  return {
    failures:
      thrown === undefined
        ? failures
        : { ...failures, [group]: toError(thrown) },
    filters: state.filters,
  };
}

// 🔏 Private Functions
