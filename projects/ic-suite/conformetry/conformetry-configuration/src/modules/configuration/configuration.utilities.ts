import path from "node:path";

import {
  ALL_TEMPLATES_SELECTION,
  OPTIONAL_INPUT_KEY,
} from "../input/input.constants";

import type { ConformetryGeneratorInputDefinition } from "./configuration.types";
import type { z } from "zod";

// 🌎 Public Functions

/**
 * Fails when two generators would answer to the same thing.
 *
 * A host resolves the first matching name, so a collision silently shadows.
 */
export function assertNoCollisions(
  definitions: {
    readonly name: string;
    readonly templatePath: string;
  }[],
  context: z.RefinementCtx,
): void {
  const issues = [
    ...findDuplicates({
      definitions,
      describe: (key, owners) =>
        `"${key}" is the name of more than one generator: ${owners.join(", ")}. A host resolves the first match, leaving the others unreachable.`,
      keysOf: (definition) => [definition.name],
    }),
    ...findDuplicates({
      definitions,
      describe: (key, owners) =>
        `${key} is the template of more than one generator: ${owners.join(", ")}. Validation cannot tell which one a matching instance belongs to.`,
      keysOf: (definition) => [definition.templatePath],
    }),
    ...findUnusableNames(definitions),
    ...findReservedNames(definitions),
  ];

  for (const issue of issues) {
    context.addIssue({
      code: "custom",
      message: issue.message,
      path: issue.path,
    });
  }
}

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

/** Reports every key more than one generator claims. */
function findDuplicates<Definition extends { name: string }>(args: {
  definitions: Definition[];
  describe: (key: string, owners: string[]) => string;
  keysOf: (definition: Definition) => string[];
}): { message: string; path: (number | string)[] }[] {
  const ownersByKey = new Map<string, { lastIndex: number; names: string[] }>();

  for (const [index, definition] of args.definitions.entries()) {
    for (const key of args.keysOf(definition)) {
      const owner = ownersByKey.get(key);

      ownersByKey.set(key, {
        // The later entry is the one to change: the first is what a host will
        // have resolved to all along.
        lastIndex: index,
        names: [...(owner?.names ?? []), definition.name],
      });
    }
  }

  return [...ownersByKey.entries()]
    .filter(([, owner]) => owner.names.length > 1)
    .map(([key, owner]) => ({
      message: args.describe(key, owner.names),
      path: [owner.lastIndex],
    }));
}

/**
 * Reports a name that would shadow the all-templates sentinel.
 *
 * `validate --templates all` already means every template, so the word cannot name one.
 */
function findReservedNames(
  definitions: {
    readonly name: string;
  }[],
): { message: string; path: (number | string)[] }[] {
  return definitions
    .map((definition, index) => ({ index, name: definition.name }))
    .filter(({ name }) => name === ALL_TEMPLATES_SELECTION)
    .map(({ index, name }) => ({
      message: `Generator "${name}" is named after a selection that is reserved: \`validate --templates all\` already means every template.`,
      path: [index],
    }));
}

/** Reports names that could not be addressed or emitted. */
function findUnusableNames(
  definitions: {
    readonly name: string;
  }[],
): { message: string; path: (number | string)[] }[] {
  return definitions
    .map((definition, index) => ({ index, name: definition.name }))
    .filter(({ name }) => name === "" || name !== path.basename(name))
    .map(({ index, name }) => ({
      message: `Generator "${name}" is addressed by its name and emitted to a file named after it, so that name cannot contain a path separator.`,
      path: [index],
    }));
}
