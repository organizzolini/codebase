// 🏷️ Types

/** Options the executor accepts — see `schema.json` beside the executor. */
export interface DependencyCruiserExecutorOptions {
  /** Workspace-relative path of the dependency-cruiser configuration. */
  readonly configuration: string;
}
