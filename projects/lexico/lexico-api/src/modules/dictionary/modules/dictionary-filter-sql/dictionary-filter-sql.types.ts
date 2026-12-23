// 🏷️ Types

/** A filter as SQL selecting `lexeme_id, score`, and its bound values. */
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

/** The tables a filter reads, schema included. */
export interface FilterTables {
  inflections: string;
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

/** Where a text attribute's words are stored. */
export type TextSource = "forms" | "lemma" | "translation";
