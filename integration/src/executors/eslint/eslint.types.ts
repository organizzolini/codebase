// 🏷️ Types

/** A batch task whose project root and options are resolved. */
export interface BatchedEslintTask {
  readonly boundaries: string;
  readonly cache: boolean;
  readonly cacheLocation: string;
  readonly configuration: string;
  readonly id: string;
  readonly project: string;
  readonly root: string;
}

/** Arguments Nx passes an ESLint batch executor, in order. */
export type EslintBatchExecutorArguments = [
  taskGraph: {
    readonly tasks: Readonly<
      Record<string, { readonly target: { readonly project: string } }>
    >;
  },
  options: Readonly<Record<string, EslintExecutorOptions>>,
  overrides: EslintExecutorOptions,
  context: EslintExecutorContext,
];

/** Nx executor context fields read here, without depending on `@nx/devkit`. */
export interface EslintExecutorContext {
  readonly projectGraph: EslintProjectGraph;
  readonly projectName?: string | undefined;
  readonly root: string;
}

/** Options the ESLint executor accepts — see `schema.json` beside the executor. */
export interface EslintExecutorOptions {
  /** Reuse the results of files that lint the same as before. */
  readonly cache?: boolean | undefined;
  /** Workspace-relative directory holding each project's lint results. */
  readonly cacheLocation?: string | undefined;
  /** Path of the ESLint configuration, relative to the project root. */
  readonly configuration?: string | undefined;
  /** Let ESLint fix what it can, which a batch never does. */
  readonly fix?: boolean | undefined;
}

/** The parts of Nx's project graph that module boundary rules judge. */
export interface EslintProjectGraph {
  readonly dependencies: Readonly<
    Record<
      string,
      readonly { readonly target: string; readonly type: string }[] | undefined
    >
  >;
  readonly nodes: Readonly<
    Record<
      string,
      | undefined
      | {
          readonly data: {
            readonly root: string;
            readonly tags?: readonly string[] | undefined;
          };
        }
    >
  >;
}

/** Result returned for one task by a persistent ESLint worker. */
export interface EslintTaskResult {
  readonly success: boolean;
  readonly terminalOutput: string;
}

/** JSON request sent to a persistent ESLint worker over stdin. */
export interface EslintWorkerRequest {
  readonly boundaries: string;
  readonly cache: boolean;
  readonly cacheLocation: string;
  readonly configuration: string;
  readonly id: string;
  readonly project: string;
  readonly projectRoot: string;
  readonly workspaceRoot: string;
}

/** JSON response emitted by a persistent ESLint worker over stdout. */
export interface EslintWorkerResponse {
  readonly id: string;
  readonly success: boolean;
  readonly terminalOutput: string;
}

/** Arguments for a standalone ESLint run that fixes one project. */
export interface FixEslintArguments {
  readonly configuration: string;
  readonly projectRoot: string;
  readonly workspaceRoot: string;
}

/** The parts of ESLint's result for one file that are read here. */
export interface LintResult {
  readonly errorCount: number;
  readonly fatalErrorCount: number;
  readonly filePath: string;
  readonly messages: readonly unknown[];
  readonly output?: string | undefined;
  readonly source?: string | undefined;
  readonly suppressedMessages?: readonly unknown[] | undefined;
  readonly usedDeprecatedRules?: readonly unknown[] | undefined;
}
