import { toError } from "../../query-results.utilities";

import type {
  AttributeOptionsState,
  AttributeOptionsStep,
} from "./use-attribute-options.types";

// 🌎 Public Functions

/** Keeps an attribute's options or failure; asking again forgets the failure. */
export function reduceAttributeOptions(
  state: AttributeOptionsState,
  step: AttributeOptionsStep,
): AttributeOptionsState {
  const { attribute, options, thrown } = step;
  const { [attribute]: _cleared, ...failures } = state.failures;

  if (options !== undefined) {
    return { failures, loaded: { ...state.loaded, [attribute]: options } };
  }

  return {
    failures:
      thrown === undefined
        ? failures
        : { ...failures, [attribute]: toError(thrown) },
    loaded: state.loaded,
  };
}

// 🔏 Private Functions
