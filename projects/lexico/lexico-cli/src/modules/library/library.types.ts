import type { CommandOptionValue } from "../lexico-ingestion/lexico-ingestion.types";
import type { LibrarySourceRange } from "./modules/library-sources/library-sources.types";

// 🏷️ Types

/** Optional provider filters and position bounds; `true` for a bare filter. */
export interface LibraryCommandOptions extends LibrarySourceRange {
  /** Take a filter left out as "All" rather than ask for it. */
  all?: boolean;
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
  /** Keys read but unusable: never removed, nor what nests under them. */
  kept: Set<string>;
  /** Markdown by `<author>/<path>`, without the `.md`. */
  texts: Map<string, string>;
  /** Inputs whose keys are unknown; any turns removal off. */
  unreadable: Set<string>;
}
