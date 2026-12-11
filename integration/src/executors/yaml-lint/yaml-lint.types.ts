// 🏷️ Types

/** A batch task whose project root is known, ready to judge. */
export interface BatchedTask {
  readonly id: string;
  readonly root: string;
}

/** Arguments for building the command line of one yamllint run. */
export interface BuildYamlLintArguments {
  readonly configuration: string;
  /** `parsable` for batch attribution, `standard` for yamllint's human report. */
  readonly format: "parsable" | "standard";
  readonly project: string;
  readonly roots: readonly string[];
}

/** Arguments Nx passes a batch executor, in order. */
export type YamlLintBatchExecutorArguments = [
  taskGraph: {
    readonly tasks: Readonly<
      Record<string, { readonly target: { readonly project: string } }>
    >;
  },
  options: Readonly<Record<string, YamlLintExecutorOptions>>,
  overrides: YamlLintExecutorOptions,
  context: YamlLintExecutorContext,
];

/** Nx executor context fields read here, without depending on `@nx/devkit`. */
export interface YamlLintExecutorContext {
  readonly projectGraph: {
    readonly nodes: Readonly<
      Record<string, undefined | { readonly data: { readonly root: string } }>
    >;
  };
  readonly projectName?: string | undefined;
  readonly root: string;
}

/** Options the executor accepts — see `schema.json` beside the executor. */
export interface YamlLintExecutorOptions {
  /** Workspace-relative path of the yamllint configuration. */
  readonly configuration: string;
  /** Workspace-relative path of the uv project supplying yamllint. */
  readonly project?: string | undefined;
}

/** What one task of a yaml-lint batch settled on. */
export interface YamlLintTaskResult {
  readonly success: boolean;
  readonly terminalOutput: string;
}
