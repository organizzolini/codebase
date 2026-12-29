import type { LibrarySourceRange } from "../../../library/modules/library-sources/library-sources.types";
import type { LibraryTextKey } from "../../../library/modules/library-texts/library-texts.types";
import type {
  CommandOptionChoice,
  CommandOptionValue,
} from "../../lexico-ingestion.types";
import type { Author, Text, TextCollection } from "@codebase/lexico-db";
import type { PhrasingContent } from "mdast";

// 🏷️ Types

/** Typed author columns read from author metadata, in entity property names. */
export interface AuthorAttributes {
  endYear?: number | undefined;
  fullName?: string | undefined;
  startYear?: number | undefined;
}

/** The years an author lived or flourished, negative for BCE. */
export interface AuthorYears {
  endYear: number;
  startYear: number;
}

/**
 * Inputs required to ingest one stored text into the literature entity graph.
 */
export interface IngestTextArguments {
  author: Author;
  key: LibraryTextKey;
  parentText: Text | undefined;
  textSlugName: string;
  title: string;
}

/**
 * One stored library text, without its content.
 */
export interface LibraryEntry {
  authorSlug: string;
  /** Where the text is stored under its author. */
  path: string;
  pathParts: string[];
  provider: string;
  textSlug: string;
  title: string;
}

/** Optional literature filters and position bounds; `true` for a bare filter. */
export interface LiteratureCommandOptions extends LibrarySourceRange {
  /** Take a filter left out as "All" rather than ask for it. */
  all?: boolean;
  author?: CommandOptionValue;
  provider?: CommandOptionValue;
  relink?: boolean;
  text?: CommandOptionValue;
}

/**
 * Inputs for resolving one literature filter from its flag or a prompt.
 */
export interface LiteratureFilterArguments {
  all: boolean | undefined;
  label: string;
  listChoices: () => CommandOptionChoice[];
  message: string;
  value: CommandOptionValue;
}

/**
 * Parsed line label and associated inline markdown nodes.
 */
export interface ParsedLabelResult {
  label: string;
  lineNodes: PhrasingContent[];
}

/** What a relink did: word types unlinked, and how many it linked. */
export interface RelinkSummary {
  linkedTypes: number;
  unlinkedTypes: number;
}

/** Typed text columns read from frontmatter, in entity property names. */
export interface TextAttributes {
  collection?: TextCollection | undefined;
  edition?: string | undefined;
  editors?: string | undefined;
  endYear?: number | undefined;
  findSpot?: string | undefined;
  inscriptionType?: string | undefined;
  material?: string | undefined;
  printYear?: number | undefined;
  province?: string | undefined;
  publisher?: string | undefined;
  startYear?: number | undefined;
  workIdentifier?: string | undefined;
}

/** A date or date precision a Wikidata row can carry. */
export type WikidataField =
  | "birth"
  | "birthPrecision"
  | "death"
  | "deathPrecision"
  | "floruit"
  | "floruitPrecision";
