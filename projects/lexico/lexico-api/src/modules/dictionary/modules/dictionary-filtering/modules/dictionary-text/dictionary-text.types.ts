import type { ConditionOperator } from "@codebase/interface";

// 🏷️ Types

/** The Postgres tables text is matched in, schema included. */
export interface FilterTables {
  lexemes: string;
  translations: string;
  wordLexemes: string;
  words: string;
}

/** Writes one statement: its tables, and the values it binds. */
export interface FilterWriter {
  /** The placeholder of a newly bound value, cast to text or text[]. */
  bind: (value: string | string[]) => string;
  tables: FilterTables;
}

/** A Postgres statement and its values. */
export interface PostgresStatement {
  parameters: unknown[];
  sql: string;
}

/** How a text condition compares, and whether its matches are scored. */
export interface TextComparison {
  isScored: boolean;
  operator: ConditionOperator;
  values: readonly string[];
}

/** A text condition's matches, comma joined, maybe without scores. */
export interface TextMatches {
  condition: number;
  ids: string;
  latin_scores: null | string;
  scores: null | string;
}

/** One condition's comparison, and where it looks. */
export interface TextSearch extends TextComparison {
  sources: readonly TextSource[];
}

/** One text condition's Postgres select of the lexemes it matches. */
export interface TextSelect {
  isScored: boolean;
  sql: string;
}

/** Where a text attribute's words are stored. */
export type TextSource = "forms" | "lemma" | "translation";
