import type { Form } from "@codebase/lexico-db";

// 🏷️ Types

/** One kind of form, and where a parsed inflection table holds its words. */
export interface FormLayout {
  createForm: () => Form;
  path: readonly FormStep[];
}

/** One level of a table: a fixed key, or keys naming an attribute's values. */
export type FormStep =
  | string
  | { attribute: string; values: readonly string[] };

/** The words of one table cell and the attributes its place gives them. */
export interface PlacedWords {
  attributes: Record<string, string>;
  words: string[];
}
