import { OPTIONAL_INPUT_KEY } from "./input.constants";

import type { ConformetryGeneratorInputDefinition } from "../configuration/configuration.types";

// 🌎 Public Functions

/**
 * Splits a generator's inputs into the names hosts require, the names they
 * leave optional, and the plain JSON Schema fragments with the marker removed.
 */
export function describeInputs(
  inputs: Record<string, ConformetryGeneratorInputDefinition>,
): {
  optionalNames: string[];
  properties: Record<string, ConformetryGeneratorInputDefinition>;
  requiredNames: string[];
} {
  const optionalNames: string[] = [];
  const requiredNames: string[] = [];
  const properties: Record<string, ConformetryGeneratorInputDefinition> = {};

  for (const [name, definition] of Object.entries(inputs)) {
    const { [OPTIONAL_INPUT_KEY]: marker, ...fragment } = definition;

    properties[name] = fragment;
    (marker === true ? optionalNames : requiredNames).push(name);
  }

  return { optionalNames, properties, requiredNames };
}

// 🔏 Private Functions
