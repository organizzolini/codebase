import type { LoadedLibrary } from "../../library.types";
import type { TextCollection } from "@codebase/lexico-db";
import type { CheerioAPI } from "cheerio";

// 🏷️ Types

/** A corpus of TEI files in a GitHub repository. */
export interface TeiCorpus {
  collection: TextCollection;
  /** What to call an author or title a file leaves out; without it, the file is skipped. */
  defaultNames?: { author: string; title: string };
  /** Whether a path of the repository is one of the corpus's texts. */
  isText: (path: string) => boolean;
  /** The repository's `<owner>/<name>`. */
  repository: string;
  /** What `library_sources` names the corpus. */
  source: string;
}

/** One stored TEI file, parsed. */
export interface TeiFile {
  $: CheerioAPI;
  authorSlug: string;
  path: string;
  title: string;
  titleSlug: string;
}

/** How to load a corpus: what differs from one to another, and where to. */
export interface TeiLoad {
  corpus: TeiCorpus;
  library: LoadedLibrary;
  options?: undefined | { author?: string; text?: string };
  /** The attributes only this corpus gives. */
  readAttributes: (file: TeiFile) => {
    edition?: string | undefined;
    workIdentifier?: string | undefined;
  };
  /** The texts of a file, none when it has no usable one. */
  readTexts: (file: TeiFile) => TeiText[];
}

/** One text of a file, at a path under its author. */
export interface TeiText {
  content: string;
  path: string;
  title: string;
}
