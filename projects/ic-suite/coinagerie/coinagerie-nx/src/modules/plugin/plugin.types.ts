// 🏷️ Types

import type {
  CoinageriePluginOptions,
  PluginInput,
} from "../options/options.types";
import type { PLUGIN_CONTEXT_GLOBAL_KEY } from "./plugin.constants";
import type { INestApplicationContext } from "@nestjs/common";

/** Arguments for building the targets of one project. */
export interface BuildProjectTargetsArguments {
  /** What its configuration imports from outside it, as Nx inputs. */
  readonly imported: readonly string[];
  /** Whether Nx can hash every glossary and configuration it reads. */
  readonly isCached: boolean;
  /** Whether the project stands for the workspace. */
  readonly isWorkspace: boolean;
  /** The project's glossaries, as Nx outputs. */
  readonly outputs: string[];
  readonly pluginOptions: CoinageriePluginOptions;
  readonly projectRoot: string;
}

/** Arguments for building the targets of every project. */
export interface BuildTargetsArguments {
  readonly pluginOptions: CoinageriePluginOptions;
  readonly projectRoots: readonly string[];
  /** The project standing for the workspace, if one does. */
  readonly workspaceProject: string | undefined;
  readonly workspaceRoot: string;
}

/** A target this plugin infers onto a project. */
export interface InferredTarget {
  readonly cache: boolean;
  readonly configurations?: Record<string, Record<string, unknown>>;
  readonly defaultConfiguration?: string;
  readonly executor: string;
  /** Files whose change must invalidate the cached result. */
  readonly inputs?: PluginInput[];
  readonly options: Record<string, unknown>;
  readonly outputs?: string[];
}

/** One project's inferred targets, keyed by target name. */
export type InferredTargets = Record<string, InferredTarget>;

/** Arguments for inferring targets from every project manifest Nx matched. */
export interface InferTargetsArguments {
  readonly options: unknown;
  /** Every project manifest Nx matched, workspace-root relative. */
  readonly projectFiles: readonly string[];
  readonly workspaceRoot: string;
}

/** `globalThis`, widened with the slot the plugin caches its context in. */
export type PluginContextGlobal = typeof globalThis & {
  [PLUGIN_CONTEXT_GLOBAL_KEY]?: Promise<INestApplicationContext>;
};
