import type { ConditionOperator } from "@codebase/interface";

// 🏷️ Types

/** A filter as SQL selecting `lexeme_id, score, latin_score`, and its values. */
export interface CompiledFilter {
  parameters: unknown[];
  sql: string;
}

/** An attribute's value as SQL over `lexemes`, and what it joins. */
export interface DictionaryExpression {
  join?: DictionaryJoin;
  value: string;
}

/** A join an expression reads beyond `lexemes`. */
export type DictionaryJoin = "inflections" | "ranks";

/** One filter's compiling: its DuckDB values, and its text for Postgres. */
export interface FilterCompilation {
  analytical: unknown[];
  /** The wordings searched by meaning, numbered by place. */
  meanings: string[];
  postgres: FilterWriter;
  /** One Postgres select for each text condition. */
  texts: TextSelect[];
}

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

/** One text condition's Postgres select of the lexemes it matches. */
export interface TextSelect {
  isScored: boolean;
  /** The condition it reads, to find an equal one once. */
  key: string;
  sql: string;
}

/** Where a text attribute's words are stored. */
export type TextSource = "forms" | "lemma" | "translation";
