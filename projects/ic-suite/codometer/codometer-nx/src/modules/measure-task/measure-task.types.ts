// 🏷️ Types

/** A batch task whose project is known, ready to measure. */
export interface BatchedTask {
  readonly id: string;
  /** What the tasks before it write, from the workspace root. */
  readonly outputs: readonly string[];
  readonly root: string;
}

/** Nx's four batch arguments: task graph, options, overrides, context. */
export type MeasureBatchExecutorArguments = [
  taskGraph: MeasureBatchTaskGraph,
  options: Readonly<Record<string, MeasureExecutorOptions>>,
  overrides: MeasureExecutorOptions,
  context: MeasureBatchExecutorContext,
];

/** Nx context fields a batch reads: graph roots, workspace root. */
export interface MeasureBatchExecutorContext {
  readonly projectGraph: {
    readonly nodes: Readonly<
      Record<string, undefined | { readonly data: { readonly root: string } }>
    >;
  };
  readonly root: string;
  /** Every task of the run, batched here or not. */
  readonly taskGraph?: TaskGraph | undefined;
}

/** Each task's id and project, from Nx's task graph. */
export interface MeasureBatchTaskGraph {
  readonly tasks: Readonly<
    Record<string, { readonly target: { readonly project: string } }>
  >;
}

/** One batch task's result, as Nx reads it back. */
export interface MeasureBatchTaskResult {
  readonly success: boolean;
  readonly terminalOutput: string;
}

/** Project and workspace root for one run. */
export interface MeasureExecutorContext {
  readonly projectName?: string | undefined;
  readonly projectsConfigurations: {
    readonly projects: Record<string, undefined | { readonly root: string }>;
  };
  readonly root: string;
  readonly targetName?: string | undefined;
  readonly taskGraph?: TaskGraph | undefined;
}

/** Options the measure executor accepts, as `schema.json` describes them. */
export interface MeasureExecutorOptions {
  /** What to fail the task on, as `--check` takes it: `limits`, `weigh` or both. */
  readonly check?: string | undefined;
  /** The configuration file, relative to the project root. */
  readonly config: string;
  /** Write the JSON report where the configuration says. */
  readonly outputJson?: boolean | undefined;
  /** Write the markdown badge block where the configuration says. */
  readonly outputMarkdown?: boolean | undefined;
  /** Weigh whatever is there, though no target before this one writes it. */
  readonly skipBuildCheck?: boolean | undefined;
}

/** The tasks of a batch that ask for the same measurement. */
export interface MeasurementGroup {
  readonly options: MeasureExecutorOptions;
  readonly tasks: readonly BatchedTask[];
}

/** What Nx's task graph says ran before a task. */
export interface TaskGraph {
  /** The tasks each waits for, which an older Nx names alone. */
  readonly dependencies: Readonly<
    Record<string, readonly (string | { readonly id: string })[]>
  >;
  readonly tasks: Readonly<
    Record<
      string,
      {
        /** From the workspace root. */
        readonly outputs: readonly string[];
        readonly target: { readonly project: string; readonly target: string };
      }
    >
  >;
}
