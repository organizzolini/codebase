// 🏷️ Types

import type { ProjectScope } from "../instances/instances.types";
import type { InferredInput } from "./modules/cache-inputs/cache-inputs.types";
import type { MatchedProjects } from "./modules/projects/projects.types";
import type { PLUGIN_CONTEXT_GLOBAL_KEY } from "./plugin.constants";
import type { Instance } from "@conformetry/core";
import type { ConformetryConfiguration } from "@conformetry/interface";
import type { INestApplicationContext } from "@nestjs/common";
import type { Tree } from "@nx/devkit";

/** A target this plugin infers onto a project. */
export interface InferredTarget {
  readonly cache: boolean;
  readonly executor: string;
  /** What must invalidate the cached result. */
  readonly inputs?: InferredInput[];
  readonly options: Record<string, unknown>;
}

/** One project's inferred targets, keyed by target name. */
export type InferredTargets = Record<string, InferredTarget>;

/** Arguments for inferring targets across every project in a workspace. */
export interface InferTargetsArguments {
  readonly options: unknown;
  /** Every `project.json` Nx matched, workspace-root relative. */
  readonly projectConfigurationFiles: readonly string[];
  readonly workspaceRoot: string;
}

/** Arguments for listing what each project's validation reads. */
export interface ListInputsArguments {
  readonly configuration: ConformetryConfiguration;
  /** Absolute path of the file `configuration` was loaded from. */
  readonly configurationPath: string;
  /** By the folder of the project they belong to. */
  readonly instances: ReadonlyMap<string, readonly Instance[]>;
  readonly matched: MatchedProjects;
  readonly workspaceRoot: string;
}

/** `globalThis`, widened with the slot the plugin caches its context in. */
export type PluginContextGlobal = typeof globalThis & {
  [PLUGIN_CONTEXT_GLOBAL_KEY]?: Promise<INestApplicationContext>;
};

/** Arguments for running one generator against an Nx tree. */
export interface RunGeneratorArguments {
  readonly generatorName: string;
  readonly options: Record<string, unknown>;
  readonly tree: Tree;
  readonly workspaceRoot: string;
}

/** Arguments for validating one project. */
export interface RunValidationArguments {
  readonly languageNames?: string[];
  readonly options: unknown;
  readonly project: ProjectScope;
  /** Run-level conformance floor, the weakest of the three; text from a command line. */
  readonly threshold?: number | string;
  readonly workspaceRoot: string;
}

/** The outcome of validating one project. */
export interface RunValidationResult {
  readonly ok: boolean;
  readonly report: string;
}
