// 🏷️ Types

import type { PLUGIN_CONTEXT_GLOBAL_KEY } from "./plugin.constants";
import type { ConfigurationInputs } from "@codebase/processes";
import type { INestApplicationContext } from "@nestjs/common";

/** Arguments for building the targets of one project. */
export interface BuildTargetsArguments {
  /** The analysis's own cache inputs, shared by every project. */
  readonly cacheInputs: readonly InferredInput[];
  /** The configurations its targets read, and what those import. */
  readonly configurations: ConfigurationInputs;
  /** Whether it holds the workspace configuration. */
  readonly isWorkspace: boolean;
  /** Where a configuration that cannot be read is named. */
  readonly logger: InferenceLogger;
  readonly pluginOptions: CodependixPluginOptions;
  readonly projectRoot: string;
  readonly workspaceRoot: string;
}

/** Options accepted from this plugin's `nx.json` registration. */
export interface CodependixPluginOptions {
  /** Name of the inferred compare target. */
  readonly compareTargetName: string;
  /** Where the codependix configuration lives, workspace-root relative. Required. */
  readonly configurationPath: string;
  /** Name of the inferred measure target. */
  readonly measureTargetName: string;
  /**
   * Where each project's own configuration file sits, relative to its root.
   * Required; must match the workspace configuration's setting of that name.
   */
  readonly projectConfigurationPath: string;
  /**
   * Where each project's TypeScript configuration file sits, relative to its root.
   * Required; must match the workspace configuration's setting of that name.
   */
  readonly projectTsconfigPath: string;
}

/** An `extends` target: a workspace file, a package, or neither. */
export type ExtendedBase =
  | { readonly file: string; readonly kind: "file" }
  | { readonly kind: "outside" }
  | { readonly kind: "package"; readonly name: string }
  | { readonly kind: "undeclared"; readonly name: string }
  | { readonly kind: "unresolved" };

/** Every base a root tsconfig reaches through its `extends` chain. */
export interface ExtendsChain {
  /** Real paths of the workspace files in the chain, the root's own included. */
  readonly files: Set<string>;
  /** Installed packages providing a base, each declared by the root manifest. */
  readonly packages: Set<string>;
}

/** The part of Nx's logger that inference reports through. */
export interface InferenceLogger {
  warn: (message: string) => void;
}

/** Cache input: a file glob, or npm packages versioning it. */
export type InferredInput = string | { externalDependencies: string[] };

/** A target this plugin infers onto a project. */
export interface InferredTarget {
  readonly cache: boolean;
  readonly configurations?: Record<string, Record<string, unknown>>;
  readonly defaultConfiguration?: string;
  readonly executor: string;
  /** Files whose change must invalidate the cached result. */
  readonly inputs?: InferredInput[];
  readonly options: Record<string, unknown>;
  readonly outputs?: string[];
}

/** One project's inferred targets, keyed by target name. */
export type InferredTargets = Record<string, InferredTarget>;

/** Arguments for inferring targets across every project in a workspace. */
export interface InferTargetsArguments {
  /** Where an unresolved package or tsconfig base is named. */
  readonly logger?: InferenceLogger | undefined;
  /** Whatever the `nx.json` registration holds, unvalidated. */
  readonly options: unknown;
  /** Every file Nx matched, workspace-root relative. */
  readonly projectConfigurationFiles: readonly string[];
  /** Explicit cache inputs; resolved from the workspace when omitted. */
  readonly toolInputs?: readonly InferredInput[] | undefined;
  readonly workspaceRoot: string;
}

/** `globalThis`, widened with the slot the plugin caches its context in. */
export type PluginContextGlobal = typeof globalThis & {
  [PLUGIN_CONTEXT_GLOBAL_KEY]?: Promise<INestApplicationContext>;
};

/** Arguments for resolving the plugin options from an untrusted value. */
export interface ResolvePluginOptionsArguments {
  /** Whatever the `nx.json` registration holds, unvalidated. */
  readonly options: unknown;
}

/** Arguments for resolving the analysis's own cache inputs. */
export interface ResolveToolInputsArguments {
  /** Where a package that cannot be resolved is named. */
  readonly logger: InferenceLogger;
  /**
   * Where `@codependix/core` is resolved from, as a path or file URL. Defaults
   * to this plugin's own install.
   */
  readonly resolveFrom?: string | undefined;
  readonly workspaceRoot: string;
}

/** Arguments for resolving the cache inputs of the compiler options. */
export interface ResolveTsconfigInputsArguments {
  /** Where a base that cannot be read or hashed is named. */
  readonly logger: InferenceLogger;
  readonly workspaceRoot: string;
}

/** Workspace packages reached by the analysis, and unresolved names. */
export interface WorkspacePackages {
  /** Real directories, the analysis's own included. */
  readonly directories: Set<string>;
  /** Dependency names that resolved to no installed package, sorted. */
  readonly unresolved: string[];
}
