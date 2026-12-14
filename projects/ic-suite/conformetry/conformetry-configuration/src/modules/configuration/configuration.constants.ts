import path from "node:path";

import { z } from "zod";

import type { GeneratorHook } from "@conformetry/core";

// 🔐 Private Constants

/** Any JSON value, used to accept arbitrary JSON Schema input fragments. */
const jsonSchemaDefinitionSchema: z.ZodType = z.lazy(() => {
  return z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonSchemaDefinitionSchema),
    z.record(z.string(), jsonSchemaDefinitionSchema),
  ]);
});

/** A function hook; Zod can only check it is callable. */
const generatorHookSchema = (hookName: string): z.ZodType<GeneratorHook> => {
  return z.custom<GeneratorHook>((value) => typeof value === "function", {
    error: `The ${hookName} hook must be a function`,
  });
};

/** Reports every key more than one generator claims. */
const findDuplicates = <Definition extends { name: string }>(args: {
  definitions: Definition[];
  describe: (key: string, owners: string[]) => string;
  keysOf: (definition: Definition) => string[];
}): { message: string; path: (number | string)[] }[] => {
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
};

/**
 * Reports a name that would shadow the all-templates sentinel.
 *
 * `validate --templates all` already means every template, so the word cannot name one.
 */
const findReservedNames = (
  definitions: {
    readonly name: string;
  }[],
): { message: string; path: (number | string)[] }[] => {
  return definitions
    .map((definition, index) => ({ index, name: definition.name }))
    .filter(({ name }) => name === ALL_TEMPLATES_SELECTION)
    .map(({ index, name }) => ({
      message: `Generator "${name}" is named after a selection that is reserved: \`validate --templates all\` already means every template.`,
      path: [index],
    }));
};

/** Reports names that could not be addressed or emitted. */
const findUnusableNames = (
  definitions: {
    readonly name: string;
  }[],
): { message: string; path: (number | string)[] }[] => {
  return definitions
    .map((definition, index) => ({ index, name: definition.name }))
    .filter(({ name }) => name === "" || name !== path.basename(name))
    .map(({ index, name }) => ({
      message: `Generator "${name}" is addressed by its name and emitted to a file named after it, so that name cannot contain a path separator.`,
      path: [index],
    }));
};

// 🔑 Public Constants

/**
 * Raised when a run names no configuration file.
 *
 * There is no default file and no filename search, since a guessed file would be silently wrong.
 */
export class ConfigurationPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `A conformetry configuration path is required, but ${surface} is missing or blank. No default file is assumed and none is searched for.`,
    );
    this.name = "ConfigurationPathRequiredError";
    this.surface = surface;
  }

  public readonly surface: string;
}

/** Raised when the configuration path points to an unsupported file type. */
export class UnknownConfigurationFileTypeError extends Error {
  constructor(filePath: string) {
    super(`Unsupported configuration file type: ${filePath}`);
    this.name = "UnknownConfigurationFileTypeError";
  }
}

/** Extensions the config loader can read. */
export const SUPPORTED_CONFIGURATION_EXTENSIONS = new Set([
  ".cjs",
  ".cts",
  ".js",
  ".json",
  ".jsonc",
  ".mjs",
  ".mts",
  ".ts",
]);

/**
 * Fails when two generators would answer to the same thing.
 *
 * A host resolves the first matching name, so a collision silently shadows.
 */
export const assertNoCollisions = (
  definitions: {
    readonly name: string;
    readonly templatePath: string;
  }[],
  context: z.RefinementCtx,
): void => {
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
};

/** Generator list from a config file; undeclared keys are reported. */
export const conformetryConfigurationSchema = z
  .array(
    z.strictObject({
      description: z.string().optional(),
      // Strict for the same reason the generator is: a misspelt hook name
      // would otherwise be stripped and the hook silently never run.
      hooks: z
        .strictObject({
          postGenerate: generatorHookSchema("postGenerate").optional(),
          preGenerate: generatorHookSchema("preGenerate").optional(),
        })
        .optional(),
      // Each input is a JSON Schema fragment, so it must be an object; its own
      // fields may hold any JSON value.
      inputs: z
        .record(z.string(), z.record(z.string(), jsonSchemaDefinitionSchema))
        .optional(),
      instances: z
        .array(
          z.object({
            exclude: z.array(z.string()).optional(),
            // Optional because a group naming only `tags` is meaningful to a
            // host that resolves them: it names where a generator may be run
            // without claiming anything there is an instance yet.
            patterns: z.array(z.string()).optional(),
            substitutions: z.record(z.string(), z.string()).optional(),
            tags: z.array(z.string()).optional(),
            threshold: z.number().min(0).max(1).optional(),
          }),
        )
        .optional(),
      name: z.string(),
      templatePath: z.string(),
      threshold: z.number().min(0).max(1).optional(),
    }),
  )
  .superRefine(assertNoCollisions);

/** `validate --templates` value for every template; none may use it. */
export const ALL_TEMPLATES_SELECTION = "all";

/**
 * Thrown when a command line cannot become a run.
 *
 * One class for every cause: each means nothing was generated, and the fix is
 * to retype the flags. Only the wording varies, via the factory below.
 */
export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputError";
  }
}

/** Input needing a terminal; piped stdin would hang the prompt. */
export const missingInputError = (inputName: string): InputError =>
  new InputError(
    `${inputName} is required, and stdin is not a terminal so it cannot be asked for. Pass --${inputName}.`,
  );

/** Refuses a run with no output directory, for both hosts. */
export const missingDirectoryError = (args: {
  generatorName: string | undefined;
  hint?: string;
}): InputError => {
  const subject =
    args.generatorName === undefined
      ? "This generator"
      : `Generator ${args.generatorName}`;

  return new InputError(
    `${subject} cannot tell where to write its output. Pass --directory=<parent folder> (the folder the output is created inside).${args.hint === undefined ? "" : ` ${args.hint}`}`,
  );
};
