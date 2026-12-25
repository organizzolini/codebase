import type { TextSearch } from "./modules/dictionary-text/dictionary-text.types";
import type { ConditionOperator } from "@codebase/interface";
import type {
  QuerySqlCondition,
  QuerySqlMap,
  QuerySqlNode,
} from "@codebase/persistence";

// 🏷️ Types

/** One condition as GraphQL gives it. */
export interface DictionaryCondition {
  field: string;
  operator: ConditionOperator;
  values: readonly string[];
}

/** A filter ready for the shared builder to compile. */
export interface DictionaryFilter {
  /** The tree without its blanks, undefined when nothing is left. */
  filter: QuerySqlNode | undefined;
  /** The `latin_score` term over a lemma. */
  latinScore: string;
  /** Live lemmas and their attributes, scored matches joined. */
  map: QuerySqlMap;
  /** The `score` term over a lemma. */
  score: string;
}

/** A tree checked and rid of blanks, before any database. */
export interface DictionaryReading {
  /** Every attribute a condition reads. */
  fields: Set<string>;
  filter: QuerySqlNode | undefined;
  /** Each meaning condition's wordings. */
  meanings: Map<QuerySqlCondition, readonly string[]>;
  /** Each text condition's search. */
  searches: Map<QuerySqlCondition, TextSearch>;
  /** Every wording searched by meaning, counted against the most allowed. */
  wordings: Set<string>;
}
