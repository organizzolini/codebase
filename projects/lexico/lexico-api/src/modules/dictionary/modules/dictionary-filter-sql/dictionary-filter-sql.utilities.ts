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

import {
  ATTRIBUTE_ROWS,
  DICTIONARY_ATTRIBUTES,
  OTHER_HEADING,
} from "../attributes/attributes.constants";
import { COMBINING_DIACRITICS_PATTERN } from "../macrons/macrons.constants";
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
} from "../search-matching/search-matching.constants";

import { LITERAL_SCORES, NO_SCORES } from "./dictionary-filter-sql.constants";

import type { DictionaryOptionDefinition } from "../attributes/attributes.types";
import type {
  DictionaryExpression,
  FilterTables,
  FilterWriter,
  TextComparison,
  TextMatches,
  TextSelect,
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

/** An error that blames the query. */
export function badInput(message: string): GraphQLError {
  return new GraphQLError(message, { extensions: { code: "BAD_USER_INPUT" } });
}

/** `and` keeps lemmas every child has, `or` any; the best score wins. */
export function combine(
  children: readonly string[],
  isEvery: boolean,
): string | undefined {
  if (children.length <= 1) return children[0];

  const union = children.map((child) => `(${child})`).join(" union all ");
  const having = isEvery ? ` having count(*) = ${String(children.length)}` : "";

  return `select lexeme_id, max(score) as score, max(latin_score) as latin_score from (${union}) as children group by lexeme_id${having}`;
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

/** The options a heading of an attribute may name, `other` last. */
export function headingOptionsOf(
  attribute: string,
): readonly DictionaryOptionDefinition[] {
  const options = DICTIONARY_ATTRIBUTES.find(
    ({ slug }) => slug === attribute,
  )?.options;

  return options ? [...options, OTHER_HEADING] : [];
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

/** Text compared as written by `is`, `starts with` or `contains`; scored only to rank it against alternatives. */
export function literalTier(
  writer: FilterWriter,
  source: TextSource,
  { isScored, operator, values }: TextComparison,
): string {
  const isExact = operator === ConditionOperator.IS;
  const opening = operator === ConditionOperator.CONTAINS ? "%" : "";
  const patterns = isExact
    ? [...values]
    : values.map((value) => `${opening}${escapePattern(value)}%`);

  return tier(writer, {
    condition: (column) =>
      `${column} ${isExact ? "=" : "like"} any (${writer.bind(patterns)})`,
    score: isScored ? literalScore(writer, source, values) : "null::numeric",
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

/** One row of a text condition's live lemmas, comma joined with any scores. */
export function matchesSelect(
  { isScored, sql }: TextSelect,
  index: number,
  lexemes: string,
): string {
  const live = "lexemes.deleted_at is null";
  const condition = `select ${String(index)} as condition, string_agg(lexemes.id::text, ',') as ids`;

  // Without scores a semi-join dedupes the ids, and is cheaper.
  return isScored
    ? `${condition}, ${joinedScores("score")} as scores, ${joinedScores("latin_score")} as latin_scores from (${sql}) as matched inner join ${lexemes} as lexemes on lexemes.id = matched.lexeme_id and ${live} having count(*) > 0`
    : `${condition}, null::text as scores, null::text as latin_scores from ${lexemes} as lexemes where ${live} and lexemes.id in (${sql}) having count(*) > 0`;
}

/** A lemma or word that is the term, or for a lemma not to be `whole`, starts with it. */
export function matchTier(
  writer: FilterWriter,
  source: "forms" | "lemma",
  { isWhole, term }: { isWhole: boolean; term: string },
): string {
  const exact = writer.bind(term);

  if (isWhole || source === "forms") {
    return tier(writer, {
      condition: (column) => `${column} = ${exact}`,
      score: String(source === "forms" ? SCORE_WORD_EXACT : SCORE_LEMMA_EXACT),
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

/** A NOT_FOUND error naming what nothing is called. */
export function notFound(kind: string, name: string): GraphQLError {
  return new GraphQLError(`No ${kind} is named ${name}.`, {
    extensions: { code: "NOT_FOUND" },
  });
}

/** A known slug used wrongly is bad input; an unknown one is `missing`. */
export function refusalOf(
  slug: string,
  misuse: string,
  missing: GraphQLError,
): GraphQLError {
  const isKnown =
    slug === OTHER_HEADING.slug ||
    ATTRIBUTE_ROWS.some((row) => row.slug === slug);

  return isKnown ? badInput(misuse) : missing;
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

/** A translation holding another form of the query's words, as "love" for "loved". */
export function stemTier(writer: FilterWriter, query: string): string {
  return tier(writer, {
    condition: () => sharesStem(writer.bind(query)),
    score: String(SCORE_TRANSLATION_FULLTEXT),
    source: "translation",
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
    condition: () => `(strpos(${column}, ${text}) > 0 or ${sharesStem(words)})`,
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

/** A score column of the matches as one comma-joined string. */
function joinedScores(column: "latin_score" | "score"): string {
  return `string_agg(coalesce(matched.${column}::text, ''), ',')`;
}

/** The best of a text's exact, prefix and substring scores for any value. */
function literalScore(
  writer: FilterWriter,
  source: TextSource,
  values: readonly string[],
): string {
  const column = columnOf(source);
  const exact = writer.bind([...values]);
  const prefixes = writer.bind(
    values.map((value) => `${escapePattern(value)}%`),
  );
  const [whole, start, within] = LITERAL_SCORES[source];

  return `case when ${column} = any (${exact}) then ${String(whole)} when ${column} like any (${prefixes}) then ${String(start)} else ${String(within)} end`;
}

/** Whether a translation holds the stems of a bound text's words. */
function sharesStem(words: string): string {
  return `translations.translation_full_text_search @@ plainto_tsquery('english', ${words})`;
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
