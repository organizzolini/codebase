// 🏷️ Types

/** Options the knip executor accepts — see `schema.json` beside the executor. */
export interface KnipExecutorOptions {
  /** Workspace-relative path of the knip configuration. */
  readonly configuration: string;
  /** Let knip fix what it can, which a batch never does. */
  readonly fix?: boolean | undefined;
}
