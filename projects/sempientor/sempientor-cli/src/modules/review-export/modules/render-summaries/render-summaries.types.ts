// 🏷️ Types

/** The parsed `render-summaries` options. */
export interface RenderSummariesCommandOptions {
  /** The folder the summaries are written to. */
  readonly outputDirectory?: string;

  /** Replace summary files that already exist. */
  readonly overwrite?: boolean;
}
