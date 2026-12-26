// 🏷️ Types

/** Options the executor accepts — see `schema.json` beside the executor. */
export interface YamlLintExecutorOptions {
  /** Workspace-relative path of the yamllint configuration. */
  readonly configuration: string;
  /** Workspace-relative path of the uv project supplying yamllint. */
  readonly project?: string | undefined;
}
