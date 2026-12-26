// 🏷️ Types

import type {
  Command,
  ExecutionResult,
} from "../../../execution/execution.types";

/** Batched tasks that one command serves. */
export interface NxBatchGroup<Options> {
  readonly fixes: boolean;
  readonly options: Options;
  readonly tasks: readonly NxBatchTask[];
  readonly tool: NxTool<Options>;
  readonly workspaceRoot: string;
}

/** Arguments Nx passes a batch executor, in order. */
export type NxBatchParameters<Options> = [
  taskGraph: {
    readonly tasks: Readonly<
      Record<string, { readonly target: { readonly project: string } }>
    >;
  },
  options: Readonly<Record<string, Options>>,
  overrides: Options,
  context: NxExecutorContext,
];

/** What a batch settled on, by task id. */
export type NxBatchResults = Record<string, NxTaskResult>;

/** A batch task whose project root is known, ready to judge. */
export interface NxBatchTask {
  readonly id: string;
  readonly root: string;
}

/** Nx executor context fields read here, without depending on `@nx/devkit`. */
export interface NxExecutorContext {
  readonly projectGraph: {
    readonly nodes: Readonly<
      Record<string, undefined | { readonly data: { readonly root: string } }>
    >;
  };
  readonly projectName?: string | undefined;
  readonly root: string;
}

/** One run of a tool over some project roots. */
export interface NxExecutorRun<Options> {
  readonly options: Options;
  /** A `judge` run is read by code, a `report` by a person. */
  readonly purpose: "fix" | "judge" | "report";
  readonly roots: readonly string[];
  readonly workspaceRoot: string;
}

/** Projects owning some files, and how many files none owns. */
export interface NxOwnedFiles {
  readonly owners: ReadonlySet<string>;
  readonly strays: number;
}

/** What one task of a batch settled on. */
export interface NxTaskResult {
  readonly success: boolean;
  readonly terminalOutput: string;
}

/** A command-line tool an Nx executor runs. */
export interface NxTool<Options> {
  /** The command line of one run, over its roots. */
  readonly buildCommand: (run: NxExecutorRun<Options>) => Command;
  /** The roots a run's findings belong to, or `undefined` when unreadable. */
  readonly chargedRoots: (
    result: Pick<ExecutionResult, "stderr" | "stdout">,
    roots: readonly string[],
  ) => ReadonlySet<string> | undefined;
  /** Whether these options ask it to rewrite files. Omitted when it never does. */
  readonly fixes?: (options: Options) => boolean;
  /** Whether one run may fix every batched project. */
  readonly fixesTogether?: boolean;
  /** Whether a clean exit can still carry findings. */
  readonly judgesCleanExit?: boolean;
  /** Its name, as messages give it. */
  readonly name: string;
}
