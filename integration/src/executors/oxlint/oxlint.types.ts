// 🏷️ Types

/** Error diagnostic counts per project root. */
export interface AttributedDiagnostics {
  readonly byRoot: ReadonlyMap<string, number>;
  readonly unattributed: number;
}

/** A batch task whose project root is resolved. */
export interface BatchedTask {
  readonly id: string;
  readonly root: string;
}

/** Arguments for building one oxlint command line. */
export interface BuildOxlintArguments {
  readonly configuration: string;
  readonly fix: boolean;
  readonly format: "default" | "json";
  readonly ignorePath: string;
  readonly roots: readonly string[];
  readonly workspaceRoot: string;
}

/** Arguments Nx passes an oxlint batch executor. */
export type OxlintBatchExecutorArguments = [
  taskGraph: {
    readonly tasks: Readonly<
      Record<string, { readonly target: { readonly project: string } }>
    >;
  },
  options: Readonly<Record<string, OxlintExecutorOptions>>,
  overrides: OxlintExecutorOptions,
  context: OxlintExecutorContext,
];

/** Nx executor context fields read here. */
export interface OxlintExecutorContext {
  readonly projectGraph: {
    readonly nodes: Readonly<
      Record<string, undefined | { readonly data: { readonly root: string } }>
    >;
  };
  readonly projectName?: string | undefined;
  readonly root: string;
}

/** Options accepted by the oxlint executor. */
export interface OxlintExecutorOptions {
  readonly configuration: string;
  readonly fix?: boolean | undefined;
  readonly ignorePath?: string | undefined;
}

/** Result returned for one oxlint batch task. */
export interface OxlintTaskResult {
  readonly success: boolean;
  readonly terminalOutput: string;
}
