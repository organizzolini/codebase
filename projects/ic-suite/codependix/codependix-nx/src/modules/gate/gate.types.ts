// 🏷️ Types

import type { TRANSPILER_GLOBAL_KEY } from "./gate.constants";
import type { BoundaryCheckOutcome } from "@codependix/output";

/** Arguments for building the run options one gate hands the codependix run. */
export interface BuildRunOptionsArguments extends GateSelection {
  readonly configurationPath: string;
  readonly dependencies: boolean;
  readonly workspaceRoot: string;
  /** Publish the exports in place of judging the boundaries. */
  readonly write: boolean;
}

/** Arguments for describing what a boundary pass found, judged for some projects. */
export interface DescribeFindingsArguments {
  readonly judgedProjects: readonly string[];
  readonly outcome: BoundaryCheckOutcome;
}

/** Options the measure executor accepts. */
export interface GateOptions {
  /** Workspace-relative configuration path; the registration's when omitted. */
  readonly configuration?: string | undefined;
  /** Build over the named projects' dependency closure. Defaults to true. */
  readonly dependencies?: boolean | undefined;
  /** Nx project names to judge, replacing the target's own project. */
  readonly projects?: string[] | undefined;
  /** Nx project tags to judge, selecting a project carrying any of them. */
  readonly tags?: string[] | undefined;
  /** Write every project's graphs and the workspace's, unless some are named. */
  readonly workspace?: boolean | undefined;
  /** Write the graph files, in place of judging the boundaries. */
  readonly write?: boolean | undefined;
}

/** The projects one gate judges. */
export interface GateSelection {
  readonly projects: string[];
  readonly tags: string[];
}

/** One gate's outcome: whether it passed, and what to print for it. */
export interface GateVerdict {
  readonly success: boolean;
  readonly terminalOutput: string;
}

/** The part of `node:module` that registers an ESM loader. */
export interface ModuleRegistry {
  readonly register: (specifier: string, parentUrl: string) => void;
}

/** Arguments for one gate run. */
export interface RunGateArguments {
  /** Whether Nx caches the target this gate runs as. */
  readonly cached: boolean;
  readonly options: GateOptions;
  /** The project the target belongs to, absent when run against none. */
  readonly projectName: string | undefined;
  readonly workspaceRoot: string;
}

/** A run's boundary findings, or why it gave none. */
export type RunReview =
  | { readonly outcome: BoundaryCheckOutcome }
  | { readonly problem: string };

/** `globalThis`, widened with the slot the transpiler state lives in. */
export type TranspilerGlobal = typeof globalThis & {
  [TRANSPILER_GLOBAL_KEY]?: TranspilerState;
};

/** What `@swc-node/register/register` hands back: a hook that registers, and undoes itself. */
export interface TranspilerHooks {
  readonly register: () => () => void;
}

/** The ESM loader and CommonJS hooks this process has registered. */
export interface TranspilerState {
  esmRegistered: boolean;
  openRuns: number;
  unregisterCommonJs: (() => void) | undefined;
}
