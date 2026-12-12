// 🏷️ Types

/** A batch task whose project root is known, ready to judge. */
export interface BatchedTask {
  readonly id: string;
  readonly root: string;
}

/** Arguments for building the command line of one markdownlint-cli2 run. */
export interface BuildMarkdownLintArguments {
  readonly configuration: string;
  readonly fix: boolean;
  readonly roots: readonly string[];
}

/** Arguments Nx passes a batch executor, in order. */
export type MarkdownLintBatchExecutorArguments = [
  taskGraph: {
    readonly tasks: Readonly<
      Record<string, { readonly target: { readonly project: string } }>
    >;
  },
  options: Readonly<Record<string, MarkdownLintExecutorOptions>>,
  overrides: MarkdownLintExecutorOptions,
  context: MarkdownLintExecutorContext,
];

/** Nx executor context fields read here, without depending on `@nx/devkit`. */
export interface MarkdownLintExecutorContext {
  readonly projectGraph: {
    readonly nodes: Readonly<
      Record<string, undefined | { readonly data: { readonly root: string } }>
    >;
  };
  readonly projectName?: string | undefined;
  readonly root: string;
}

/** Options the executor accepts — see `schema.json` beside the executor. */
export interface MarkdownLintExecutorOptions {
  /** Workspace-relative path of the markdownlint-cli2 configuration. */
  readonly configuration: string;
  /** Let markdownlint-cli2 fix what it can, which a batch never does. */
  readonly fix?: boolean | undefined;
}

/** What one task of a markdown-lint batch settled on. */
export interface MarkdownLintTaskResult {
  readonly success: boolean;
  readonly terminalOutput: string;
}
