import type { CommandOptionValue } from "../lexico-ingestion/lexico-ingestion.types";
import type { LibrarySourceRange } from "./modules/library-sources/library-sources.types";

// 🏷️ Types

/** Optional provider filters and position bounds; `true` for a bare filter. */
export interface LibraryCommandOptions extends LibrarySourceRange {
  author?: CommandOptionValue;
  provider?: CommandOptionValue;
  text?: CommandOptionValue;
}

/**
 * Provider contract for loading one source's texts.
 */
export interface LibrarySourceProvider {
  ingest: (
    library: LoadedLibrary,
    options?: { author?: string; text?: string },
  ) => Promise<unknown>;
  name: string;
}

/** What a provider loaded from its source. */
export interface LoadedLibrary {
  /** Cleared by any input that could not be read into its texts. */
  isWhole: boolean;
  /** Markdown by `<author>/<path>`, without the `.md`. */
  texts: Map<string, string>;
}
