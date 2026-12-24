/* cspell:words FULLTEXT */

import { GraphQLError } from "graphql";

import { ConditionOperator } from "@codebase/interface";
import {
  type DataSource,
  Lexeme,
  Translation,
  Word,
  WordLexeme,
} from "@codebase/lexico-db";

import { COMBINING_DIACRITICS_PATTERN } from "../search/modules/macrons/macrons.constants";
import {
  SCORE_ENCLITIC,
  SCORE_FUZZY,
  SCORE_FUZZY_STEP,
  SCORE_LEMMA_EXACT,
  SCORE_PREFIX,
  SCORE_TRANSLATION_EXACT,
  SCORE_TRANSLATION_FULLTEXT,
  SCORE_TRANSLATION_PREFIX,
  SCORE_WORD_EXACT,
} from "../search/modules/search-matching/search-matching.constants";

import { NO_SCORES } from "./dictionary-filter-sql.constants";

import type {
  DictionaryExpression,
  FilterTables,
  FilterWriter,
  TextMatches,
  TextSource,
} from "./dictionary-filter-sql.types";

// 🌎 Public Functions

/** Comma-free values as one DuckDB list. */
export function analyticalList(
  parameters: unknown[],
  values: readonly string[],
): string {
  return `string_to_array(${analyticalValue(parameters, values.join(","))}, ',')`;
}

/** A placeholder cast to text, as a bare value reaches DuckDB untyped. */
export function analyticalValue(parameters: unknown[], value: string): string {
  return `$${String(parameters.push(value))}::text`;
}

/** The host's enclitic, as the lemma `-que`, when the host is a word. */
export function encliticTier(
  writer: FilterWriter,
  enclitic: string,
  host: string,
): string {
  const { lexemes, words } = writer.tables;
  const term = writer.bind(host);

  return tier(writer, {
    condition: (column) =>
      `${column} = ${writer.bind(`-${enclitic}`)} and (exists (select 1 from ${lexemes} as hosts where lower(hosts.lemma) = ${term} and hosts.deleted_at is null) or exists (select 1 from ${words} as hosts where lower(hosts.data) = ${term} and hosts.deleted_at is null))`,
    score: String(SCORE_ENCLITIC),
    source: "lemma",
  });
}

/** The schema-qualified tables, as the entities name them. */
export function filterTables(dataSource: DataSource): FilterTables {
  const path = (entity: Parameters<DataSource["getMetadata"]>[0]): string =>
    dataSource.getMetadata(entity).tablePath;

  return {
    lexemes: path(Lexeme),
    translations: path(Translation),
    wordLexemes: path(WordLexeme),
    words: path(Word),
  };
}

/** A column only some inflections have; empty for the rest. */
export function inflectionValue(
  column: string,
  ...types: readonly string[]
): DictionaryExpression {
  const list = types.map((type) => `'${type}'`).join(", ");

  return {
    join: "inflections",
    value: `coalesce(case when inflections.type in (${list}) then inflections.${column} end, '')`,
  };
}

/** A score column of the matches as one comma-joined string. */
export function joinedScores(column: "latin_score" | "score"): string {
  return `string_agg(coalesce(matched.${column}::text, ''), ',')`;
}

/** Text compared as written by `is`, `starts with` or `contains`; with no score. */
export function literalTier(
  writer: FilterWriter,
  source: TextSource,
  {
    operator,
    values,
  }: { operator: ConditionOperator; values: readonly string[] },
): string {
  const isExact = operator === ConditionOperator.IS;
  const opening = operator === ConditionOperator.CONTAINS ? "%" : "";
  const patterns = isExact
    ? [...values]
    : values.map((value) => `${opening}${escapePattern(value)}%`);

  return tier(writer, {
    condition: (column) =>
      `${column} ${isExact ? "=" : "like"} any (${writer.bind(patterns)})`,
    score: "null::numeric",
    source,
  });
}

/** What Postgres found for one text condition, as a DuckDB relation. */
export function matchedRelation(
  parameters: unknown[],
  matches: TextMatches | undefined,
): string {
  if (!matches) {
    return `select cast(null as uuid) as lexeme_id, ${NO_SCORES} where false`;
  }

  const column = (values: string): string =>
    `unnest(string_to_array(${analyticalValue(parameters, values)}, ','))`;
  const score = (values: null | string): string =>
    values === null
      ? "cast(null as double precision)"
      : `cast(nullif(${column(values)}, '') as double precision)`;
  const lexemeId = `cast(${column(matches.ids)} as uuid) as lexeme_id`;

  return `select ${lexemeId}, ${score(matches.scores)} as score, ${score(matches.latin_scores)} as latin_score`;
}

/** A lemma or word that is the term, or for a lemma starts with it. */
export function matchTier(
  writer: FilterWriter,
  source: "forms" | "lemma",
  term: string,
): string {
  const exact = writer.bind(term);

  if (source === "forms") {
    return tier(writer, {
      condition: (column) => `${column} = ${exact}`,
      score: String(SCORE_WORD_EXACT),
      source,
    });
  }

  return tier(writer, {
    condition: (column) =>
      `${column} like ${writer.bind(`${escapePattern(term)}%`)}`,
    score: `case when lower(lexemes.lemma) = ${exact} then ${String(SCORE_LEMMA_EXACT)} else ${String(SCORE_PREFIX)} end`,
    source,
  });
}

/** A NOT_FOUND error naming what no catalog entry is called. */
export function notFound(kind: string, name: string): GraphQLError {
  return new GraphQLError(`No ${kind} is named ${name}.`, {
    extensions: { code: "NOT_FOUND" },
  });
}

/** A lemma, word or translation within `edits` of the term, closer first. */
export function similarTier(
  writer: FilterWriter,
  source: TextSource,
  { edits, term }: { edits: number; term: string },
): string {
  const text = writer.bind(term);
  const allowed = String(edits);
  const score = (column: string): string =>
    `${String(SCORE_FUZZY)} - ${String(SCORE_FUZZY_STEP)} * levenshtein(${column}, ${text})`;
  const within = (column: string): string =>
    `levenshtein_less_equal(${column}, ${text}, ${allowed}) <= ${allowed}`;

  // Translations have no trigram index; the length bound also keeps them short.
  return tier(writer, {
    condition: (column) =>
      source === "translation"
        ? `case when length(${column}) between length(${text}) - ${allowed} and length(${text}) + ${allowed} then ${within(column)} else false end`
        : `${column} % ${text} and ${within(column)}`,
    score: score(columnOf(source)),
    source,
  });
}

/** The relation of one text condition's matches. */
export function textRelation(index: number): string {
  return `select lexeme_id, score, latin_score from text_${String(index)}`;
}

/** A translation that is the query, starts with it, holds it or its stem. */
export function translationTier(
  writer: FilterWriter,
  { query, term }: { query: string; term: string },
): string {
  const text = writer.bind(term);
  // The stored vector reads the reader's own text.
  const words = writer.bind(query);
  const column = columnOf("translation");

  return tier(writer, {
    condition: () =>
      `(strpos(${column}, ${text}) > 0 or translations.translation_full_text_search @@ plainto_tsquery('english', ${words}))`,
    score: `case when ${column} = ${text} then ${String(SCORE_TRANSLATION_EXACT)} when starts_with(${column}, ${text}) then ${String(SCORE_TRANSLATION_PREFIX)} else ${String(SCORE_TRANSLATION_FULLTEXT)} end`,
    source: "translation",
  });
}

/** The indexed expression a source is compared on. */
function columnOf(source: TextSource): string {
  if (source === "lemma") return "lower(lexemes.lemma)";

  if (source === "forms") return "lower(words.data)";

  // Translations keep their macrons, so strip the letters `MacronsService` does.
  return `regexp_replace(pg_catalog.normalize(lower(translations.data), 'NFD'), '${COMBINING_DIACRITICS_PATTERN.source}', '', 'g')`;
}

// 🔏 Private Functions

/** Text with `like`'s wildcards made plain. */
function escapePattern(text: string): string {
  return text.replaceAll(/[%\\_]/g, String.raw`\$&`);
}

/** One `lexeme_id, score, latin_score` select over the live rows a condition holds for. */
function tier(
  { tables }: FilterWriter,
  {
    condition,
    score,
    source,
  }: {
    condition: (column: string) => string;
    score: string;
    source: TextSource;
  },
): string {
  const where = condition(columnOf(source));
  // A second score names Latin sources, as English tiers share some scores.
  const latin = source === "translation" ? "null::numeric" : score;
  const scores = `${score} as score, ${latin} as latin_score`;

  if (source === "lemma") {
    return `select lexemes.id as lexeme_id, ${scores} from ${tables.lexemes} as lexemes where lexemes.deleted_at is null and ${where}`;
  }
  if (source === "forms") {
    return `select links.lexeme_id, ${scores} from ${tables.words} as words inner join ${tables.wordLexemes} as links on links.word_id = words.id and links.deleted_at is null where words.deleted_at is null and ${where}`;
  }

  return `select translations.lexeme_id, ${scores} from ${tables.translations} as translations where translations.deleted_at is null and ${where}`;
}
