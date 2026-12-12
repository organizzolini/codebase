// 🏷️ Types

/** The parsed `render-dictionary` options. */
export interface RenderDictionaryCommandOptions {
  /** The file the dictionary is written to. */
  readonly output?: string;

  /** Replace the output file if it already exists. */
  readonly overwrite?: boolean;
}
