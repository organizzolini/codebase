// 🏷️ Types

/** Error violation counts in a dependency-cruiser report, by project root. */
export interface AttributedViolations {
  readonly byRoot: ReadonlyMap<string, number>;
  /** Error violations in a file that sits in none of the project roots asked about. */
  readonly unattributed: number;
}

/** A batch task whose project root is known, ready to judge. */
export interface BatchedTask {
  readonly id: string;
  readonly root: string;
}

/** Arguments for building the command line of one dependency-cruiser run. */
export interface BuildDependencyCruiserArguments {
  readonly configuration: string;
  /** `json` for the machine-readable report, `native` for depcruise's own. */
  readonly format: "json" | "native";
  readonly roots: readonly string[];
}

/** Arguments Nx passes a batch executor, in order. */
export type DependencyCruiserBatchExecutorArguments = [
  taskGraph: {
    readonly tasks: Readonly<
      Record<string, { readonly target: { readonly project: string } }>
    >;
  },
  options: Readonly<Record<string, DependencyCruiserExecutorOptions>>,
  overrides: DependencyCruiserExecutorOptions,
  context: DependencyCruiserExecutorContext,
];

/** Nx executor context fields read here, without depending on `@nx/devkit`. */
export interface DependencyCruiserExecutorContext {
  readonly projectGraph: {
    readonly nodes: Readonly<
      Record<string, undefined | { readonly data: { readonly root: string } }>
    >;
  };
  readonly projectName?: string | undefined;
  readonly root: string;
}

/** Options the executor accepts — see `schema.json` beside the executor. */
export interface DependencyCruiserExecutorOptions {
  /** Workspace-relative path of the dependency-cruiser configuration. */
  readonly configuration: string;
}

/** What one task of a dependency-cruiser batch settled on. */
export interface DependencyCruiserTaskResult {
  readonly success: boolean;
  readonly terminalOutput: string;
}
