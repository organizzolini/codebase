// 🏷️ Types

/** A batch task whose project root and options are resolved. */
export interface BatchedEslintTask {
  readonly cache: boolean;
  readonly cacheLocation: string;
  readonly configuration: string;
  readonly id: string;
  readonly root: string;
}

/** Arguments for building a standalone ESLint CLI command line. */
export interface BuildEslintArguments {
  readonly cache: boolean;
  readonly cacheLocation: string;
  readonly configuration: string;
  readonly fix: boolean;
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
  readonly projectGraph: {
    readonly nodes: Readonly<
      Record<string, undefined | { readonly data: { readonly root: string } }>
    >;
  };
  readonly projectName?: string | undefined;
  readonly root: string;
}

/** Options the ESLint executor accepts — see `schema.json` beside the executor. */
export interface EslintExecutorOptions {
  /** Read and update the ESLint content cache during checks. */
  readonly cache?: boolean | undefined;
  /** Workspace-relative directory holding ESLint's cache files. */
  readonly cacheLocation?: string | undefined;
  /** Path of the ESLint configuration, relative to the project root. */
  readonly configuration?: string | undefined;
  /** Let ESLint fix what it can, which a batch never does. */
  readonly fix?: boolean | undefined;
}

/** Result returned for one task by a persistent ESLint worker. */
export interface EslintTaskResult {
  readonly success: boolean;
  readonly terminalOutput: string;
}

/** JSON request sent to a persistent ESLint worker over stdin. */
export interface EslintWorkerRequest {
  readonly cache: boolean;
  readonly cacheLocation: string;
  readonly configuration: string;
  readonly id: string;
  readonly projectRoot: string;
  readonly workspaceRoot: string;
}

/** JSON response emitted by a persistent ESLint worker over stdout. */
export interface EslintWorkerResponse {
  readonly id: string;
  readonly success: boolean;
  readonly terminalOutput: string;
}
