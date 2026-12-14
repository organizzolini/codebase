// 🏷️ Types

import type { conformetryConfigurationSchema } from "./configuration.constants";
import type { GeneratorHooks } from "@conformetry/core";
import type { z } from "zod";

/** The loaded config: one entry per generator, as an array. */
export type ConformetryConfiguration = ConformetryGeneratorDefinition[];

/** One generator, with the template it renders and the instances it governs. */
export interface ConformetryGeneratorDefinition {
  description?: string;
  /**
   * Functions run around generation: `preGenerate` before writing, `postGenerate`
   * after rendering. Left off when a generator declares none.
   */
  hooks?: GeneratorHooks;
  /** Values substituted into the template, each a JSON Schema fragment. */
  inputs: Record<string, ConformetryGeneratorInputDefinition>;
  /**
   * Where this generator's output already lives. Validation expands these to
   * find what to check; generation reads them to place new instances.
   */
  instances: ConformetryInstanceGroup[];
  name: string;
  /** The template folder, relative to the workspace root. */
  templatePath: string;
  /**
   * Lowest passing conformance score, 0 to 1. Unset rather than defaulted, so a
   * run-level `--threshold` can still apply.
   */
  threshold?: number;
}

/** One configurable input, expressed as a JSON Schema fragment. */
export type ConformetryGeneratorInputDefinition = Record<string, unknown>;

/** Instance globs, and the substitutions their template renders with. */
export interface ConformetryInstanceGroup {
  /**
   * Workspace-relative globs naming paths that are never instances, such as
   * vendored shadcn components. Applies whether or not the group has tags.
   */
  exclude?: string[] | undefined;
  /**
   * Globs locating this group's instances, workspace-relative unless a host
   * resolves `tags` against each selected host. A group with only `tags` selects
   * without locating.
   */
  patterns?: string[] | undefined;
  /**
   * Values for every placeholder the template uses. A missing one renders as
   * empty rather than failing, so it is a silent hole.
   */
  substitutions?: Record<string, string> | undefined;
  /**
   * Labels selecting the hosts this group applies to, carried uninterpreted
   * here; `conformetry-nx` reads them as Nx project tags. No tags means everywhere.
   */
  tags?: string[] | undefined;
  /**
   * Lowest passing score for this group's instances, overriding the generator's
   * threshold. It lets one directory migrate at a lower bar.
   */
  threshold?: number | undefined;
}

/** JSON Schema fragment for generator inputs: `properties` and `required` only. */
export interface JsonSchemaDefinition {
  [key: string]: unknown;
  properties?: Record<string, unknown>;
}

/** One generator entry exactly as Zod parsed it, before defaults are applied. */
export type ParsedGeneratorEntry = z.infer<
  typeof conformetryConfigurationSchema
>[number];

/** Arguments for resolving generator inputs from raw CLI arguments. */
export interface ResolveGeneratorInputsArguments {
  rawArguments: string[];
  schema: JsonSchemaDefinition;
}

/** One schema-backed input being resolved. */
export interface SchemaInput {
  readonly inputName: string;
  readonly isRequired: boolean;
  readonly propertySchema: unknown;
}

/** One template: a directory of mustache files under the templates root. */
export interface TemplateDefinition {
  /** Absolute path to the template's own directory. */
  readonly directoryPath: string;
  /** Absolute paths of every file in the template, sorted. */
  readonly filePaths: string[];
  /** The template's directory name, used to identify it. */
  readonly name: string;
  /**
   * Every placeholder the template's files and paths interpolate. Read once
   * here, so validation knows which nothing supplied. Absent means none.
   */
  readonly placeholderNames?: string[];
  /**
   * Lowest conformance score an instance of this template may have, from the
   * generator that owns it. Undefined when the generator sets none.
   */
  readonly threshold?: number;
}
