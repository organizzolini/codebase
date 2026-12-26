// 🏷️ Types

/** Options the executor accepts — see `schema.json` beside the executor. */
export interface MarkdownLintExecutorOptions {
  /** Workspace-relative path of the markdownlint-cli2 configuration. */
  readonly configuration: string;
  /** Let markdownlint-cli2 fix what it can, which a batch never does. */
  readonly fix?: boolean | undefined;
}
