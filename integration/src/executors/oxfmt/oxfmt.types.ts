// 🏷️ Types

/** A batch task whose project root is resolved. */
export interface BatchedTask {
  readonly id: string;
  readonly root: string;
}

/** Arguments for building one oxfmt command line. */
export interface BuildOxfmtArguments {
  readonly configuration: string;
  readonly ignorePath: string;
  readonly mode: "check" | "list-different" | "write";
  readonly roots: readonly string[];
}

/** Arguments Nx passes an oxfmt batch executor. */
export type OxfmtBatchExecutorArguments = [
  taskGraph: {
    readonly tasks: Readonly<
      Record<string, { readonly target: { readonly project: string } }>
    >;
  },
  options: Readonly<Record<string, OxfmtExecutorOptions>>,
  overrides: OxfmtExecutorOptions,
  context: OxfmtExecutorContext,
];

/** Nx executor context fields read here. */
export interface OxfmtExecutorContext {
  readonly projectGraph: {
    readonly nodes: Readonly<
      Record<string, undefined | { readonly data: { readonly root: string } }>
    >;
  };
  readonly projectName?: string | undefined;
  readonly root: string;
}

/** Options accepted by the oxfmt executor. */
export interface OxfmtExecutorOptions {
  readonly configuration: string;
  readonly ignorePath?: string | undefined;
  readonly write?: boolean | undefined;
}

/** Result returned for one oxfmt batch task. */
export interface OxfmtTaskResult {
  readonly success: boolean;
  readonly terminalOutput: string;
}
