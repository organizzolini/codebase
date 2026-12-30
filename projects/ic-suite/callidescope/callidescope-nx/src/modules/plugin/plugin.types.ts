// 🏷️ Types

import type { PluginInput } from "../options/options.types";
import type { PLUGIN_CONTEXT_GLOBAL_KEY } from "./plugin.constants";
import type { OwnedFindings } from "@callidescope/output";
import type { INestApplicationContext } from "@nestjs/common";

/** The scoping options every executor in this plugin accepts. */
export interface ExecutorScopeOptions {
  readonly projects?: string[] | undefined;
  readonly tags?: string[] | undefined;
  readonly withDependencies?: boolean | undefined;
}

/** A project this plugin infers targets onto. */
export interface InferredProject {
  /** Whether its check reads every project a run traces, as no project's own check would. */
  readonly checksWorkspace: boolean;
  readonly holdsProgram: boolean;
  /** Whether the workspace configuration traces it. */
  readonly isCovered: boolean;
  /** Whether it holds the workspace configuration. */
  readonly isWorkspace: boolean;
  readonly root: string;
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

/** Arguments for inferring targets across every project in a workspace. */
export interface InferTargetsArguments {
  readonly options: unknown;
  /** Every `project.json` Nx matched, workspace-root relative. */
  readonly projectConfigurationFiles: readonly string[];
  readonly workspaceRoot: string;
}

/** `globalThis`, widened with the slot the plugin caches its context in. */
export type PluginContextGlobal = typeof globalThis & {
  [PLUGIN_CONTEXT_GLOBAL_KEY]?: Promise<INestApplicationContext>;
};

/** A project's report files, each under the executor option that declares it. */
export type ReportFiles = Partial<
  Record<"markdownReport" | "mermaidReport", string>
>;

/** What a selection of Nx projects resolved to before a trace runs. */
export interface ResolvedTraceScope {
  /** Workspace-relative directories to hand `callidescope measure --directories`. */
  readonly directories: string[];
  /** Every project name the workspace has, for naming an unknown one back. */
  readonly knownNames: string[];
  /** Every tag the workspace carries, for naming an unmatched one back. */
  readonly knownTags: string[];
  /** Every project the selection reached, including pulled-in dependencies. */
  readonly projectNames: string[];
  /** Directories of the projects the selection named, before dependency widening. What a verdict covers, not what a trace reads. */
  readonly selectedDirectories: string[];
  /** Names the workspace does not have. */
  readonly unknownNames: string[];
  /** Tags no project in the workspace carries. */
  readonly unmatchedTags: string[];
}

/** Arguments for resolving what one executor invocation should trace. */
export interface ResolveTraceScopeArguments {
  /** Names from the executor's `projects` option. Empty selects nothing. */
  readonly projectNames: readonly string[];
  /** Tags from the executor's `tags` option. Empty selects nothing. */
  readonly tags: readonly string[];
  /** Whether the selection widens along the Nx dependency graph. */
  readonly withDependencies: boolean;
}

/** Arguments for checking one resolved selection. */
export interface RunCheckArguments {
  /** The workspace configuration file, as this plugin's registration names it. */
  readonly configurationPath: string;
  /** Workspace-relative directories to trace. Every project when empty. */
  readonly directories: readonly string[];
  /** Projects whose findings decide the verdict, named by callidescope's own project roots, not Nx names. Every one traced when undefined. */
  readonly judgedProjectNames: readonly string[] | undefined;
  readonly workspaceRoot: string;
}

/** Arguments for checking several tasks from one trace. */
export interface RunCheckBatchArguments {
  /** The workspace configuration file, as this plugin's registration names it. */
  readonly configurationPath: string;
  readonly tasks: readonly RunCheckBatchTask[];
  readonly workspaceRoot: string;
}

/** Check batch task: projects read, and projects answered for. */
export interface RunCheckBatchTask {
  /** Workspace-relative directories the task's trace reads. Every project when empty. */
  readonly directories: readonly string[];
  /** Nx's id for the task, which the result is keyed by. */
  readonly id: string;
  /** What the task judges, a subset of its `directories`. Every project traced when undefined. */
  readonly judgedProjectNames: readonly string[] | undefined;
}

/** The outcome of tracing one selection. */
export interface RunTraceResult {
  readonly hasUnresolvedRender?: boolean;
  readonly ok: boolean;
  readonly report: string;
}

/** One predicate's decision. `reason` explains what findings cannot. */
export interface RunVerdict {
  readonly findings: OwnedFindings;
  /** Whether every rule both targets share was cleared. */
  readonly ok: boolean;
  readonly reason: string | undefined;
  /** Judged projects none of whose own files were read. A `check` fails on this and a `write` prints it and passes. */
  readonly unreadProjectNames: readonly string[];
}
