import { toError } from "../../query-results.utilities";

import type {
  QueryAttribute,
  QueryCatalogOption,
} from "../../../query-bar/query-bar.types";
import type {
  AttributeOptionsState,
  AttributeOptionsStep,
} from "./use-attribute-options.types";

// 🌎 Public Functions

/** The attributes, nested ones included, with the options that arrived. */
export function fillAttributes(
  attributes: readonly QueryAttribute[],
  loaded: Readonly<Record<string, readonly QueryCatalogOption[]>>,
): QueryAttribute[] {
  const filled: QueryAttribute[] = [];

  for (const attribute of attributes) {
    const { children, discrete, slug } = attribute;
    const options = loaded[slug];

    filled.push({
      ...attribute,
      ...(children && { children: fillAttributes(children, loaded) }),
      ...(discrete && options && { discrete: { options } }),
    });
  }

  return filled;
}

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
