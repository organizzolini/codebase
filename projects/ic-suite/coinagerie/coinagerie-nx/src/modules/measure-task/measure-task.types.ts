// 🏷️ Types

/** Nx's four batch arguments: task graph, options, overrides, context. */
export type MeasureBatchExecutorArguments = [
  taskGraph: MeasureBatchTaskGraph,
  options: Record<string, MeasureExecutorOptions>,
  overrides: MeasureExecutorOptions,
  context: MeasureBatchExecutorContext,
];

/** Nx context fields a batch reads: graph roots, workspace root. */
export interface MeasureBatchExecutorContext {
  readonly projectGraph: {
    readonly nodes: Record<
      string,
      { readonly data: { readonly root: string } }
    >;
  };
  readonly root: string;
}

/** Each task's id and project, from Nx's task graph. */
export interface MeasureBatchTaskGraph {
  readonly tasks: Record<
    string,
    { readonly target: { readonly project: string } }
  >;
}

/** One batch task's result, as Nx reads it back. */
export interface MeasureBatchTaskResult {
  readonly success: boolean;
  readonly terminalOutput: string;
}

/** Project, its root, and workspace root for one run. */
export interface MeasureExecutorContext {
  readonly projectName?: string | undefined;
  readonly projectsConfigurations: {
    readonly projects: Record<string, undefined | { readonly root: string }>;
  };
  readonly root: string;
}

/** Options the measure executor accepts. */
export interface MeasureExecutorOptions {
  /** Required. Each project's configuration, relative to its root. */
  readonly projectConfigurationPath: string;
  /** Rewrite each glossary to hold the code's words instead of judging it. */
  readonly write?: boolean | undefined;
}

/** One task of a group: its id and project folder. */
export interface MeasureTask {
  readonly directory: string;
  readonly id: string;
}

/** Tasks sharing one run: same path and mode. */
export interface MeasureTaskGroup {
  readonly mode: "check" | "write";
  readonly projectConfigurationPath: string;
  readonly tasks: MeasureTask[];
}
