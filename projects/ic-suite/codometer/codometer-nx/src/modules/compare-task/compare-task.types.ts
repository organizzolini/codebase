// 🏷️ Types

/** What the executor reads of the workspace Nx runs it in. */
export interface CompareExecutorContext {
  readonly nxJsonConfiguration: { readonly defaultBase?: string | undefined };
  readonly root: string;
}

/** Options `schema.json` describes; Nx makes numbers of digits. */
export interface CompareExecutorOptions {
  /** Compare with the point where the branch left this ref. */
  readonly base?: number | string | undefined;
  /** Directory of saved reports to compare bundle sizes with. */
  readonly baseline?: string | undefined;
  /** Run URL the baseline came from. */
  readonly baselineUrl?: string | undefined;
  /** The configuration declaring `changes`, workspace-root relative. */
  readonly config: string;
  /** Compare this ref instead of the working tree. */
  readonly head?: number | string | undefined;
  /** Markdown document to splice the report into. */
  readonly markdown?: string | undefined;
  /** Most characters the section may hold. */
  readonly maximumCharacters?: number | string | undefined;
  /** File to write the report to. */
  readonly output?: string | undefined;
  /** The one project to report, set by the plugin. */
  readonly projectDirectory?: string | undefined;
  /** Link every name to its file in this pull request. */
  readonly pullRequestUrl?: string | undefined;
}

/** One invocation of the compare executor. */
export interface CompareTaskArguments {
  readonly context: CompareExecutorContext;
  readonly options: CompareExecutorOptions;
}
