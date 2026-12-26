// 🏷️ Types

/** Options the executor accepts — see `schema.json` beside the executor. */
export interface SpellCheckExecutorOptions {
  /** Workspace-relative path of the cspell configuration. */
  readonly configuration: string;
}
