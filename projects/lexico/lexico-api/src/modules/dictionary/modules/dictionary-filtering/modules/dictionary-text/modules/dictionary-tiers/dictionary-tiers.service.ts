/* cspell:words FULLTEXT */
import { Injectable } from "@nestjs/common";

import { ConditionOperator } from "@codebase/interface";
import {
  type DataSource,
  Lexeme,
  Translation,
  Word,
  WordLexeme,
} from "@codebase/lexico-db";

import { COMBINING_DIACRITICS_PATTERN } from "../../../../../macrons/macrons.constants";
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
} from "../../../../../search-matching/search-matching.constants";
import { LITERAL_SCORES } from "../../dictionary-text.constants";

import type {
  FilterTables,
  FilterWriter,
  TextComparison,
  TextSelect,
  TextSource,
} from "../../dictionary-text.types";

/**
 * Writes the scored tiers a text condition is matched by.
 */
@Injectable()
export class DictionaryTiersService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The indexed expression a source is compared on. */
  private columnOf(source: TextSource): string {
    if (source === "lemma") return "lower(lexemes.lemma)";

    if (source === "forms") return "lower(words.data)";

    // Translations keep their macrons, so strip the letters `MacronsService` does.
    return `regexp_replace(pg_catalog.normalize(lower(translations.data), 'NFD'), '${COMBINING_DIACRITICS_PATTERN.source}', '', 'g')`;
  }

  /** Text with `like`'s wildcards made plain. */
  private escapePattern(text: string): string {
    return text.replaceAll(/[%\\_]/g, String.raw`\$&`);
  }

  /** A score column of the matches as one comma-joined string. */
  private joinedScores(column: "latin_score" | "score"): string {
    return `string_agg(coalesce(matched.${column}::text, ''), ',')`;
  }

  /** The best of a text's exact, prefix and substring scores for any value. */
  private literalScore(
    writer: FilterWriter,
    source: TextSource,
    values: readonly string[],
  ): string {
    const column = this.columnOf(source);
    const exact = writer.bind([...values]);
    const prefixes = writer.bind(
      values.map((value) => `${this.escapePattern(value)}%`),
    );
    const [whole, start, within] = LITERAL_SCORES[source];

    return `case when ${column} = any (${exact}) then ${String(whole)} when ${column} like any (${prefixes}) then ${String(start)} else ${String(within)} end`;
  }

  /** Whether a translation holds the stems of a bound text's words. */
  private sharesStem(words: string): string {
    return `translations.translation_full_text_search @@ plainto_tsquery('english', ${words})`;
  }

  /** One `lexeme_id, score, latin_score` select over the live rows a condition holds for. */
  private tier(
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
    const where = condition(this.columnOf(source));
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

  // 🌎 Public Methods

  /** The host's enclitic, as the lemma `-que`, when the host is a word. */
  public encliticTier(
    writer: FilterWriter,
    enclitic: string,
    host: string,
  ): string {
    const { lexemes, words } = writer.tables;
    const term = writer.bind(host);

    return this.tier(writer, {
      condition: (column) =>
        `${column} = ${writer.bind(`-${enclitic}`)} and (exists (select 1 from ${lexemes} as hosts where lower(hosts.lemma) = ${term} and hosts.deleted_at is null) or exists (select 1 from ${words} as hosts where lower(hosts.data) = ${term} and hosts.deleted_at is null))`,
      score: String(SCORE_ENCLITIC),
      source: "lemma",
    });
  }

  /** The schema-qualified tables, as the entities name them. */
  public filterTables(dataSource: DataSource): FilterTables {
    const path = (entity: Parameters<DataSource["getMetadata"]>[0]): string =>
      dataSource.getMetadata(entity).tablePath;

    return {
      lexemes: path(Lexeme),
      translations: path(Translation),
      wordLexemes: path(WordLexeme),
      words: path(Word),
    };
  }

  /** Text compared as written by `is`, `starts with` or `contains`; scored only to rank it against alternatives. */
  public literalTier(
    writer: FilterWriter,
    source: TextSource,
    { isScored, operator, values }: TextComparison,
  ): string {
    const isExact = operator === ConditionOperator.IS;
    const opening = operator === ConditionOperator.CONTAINS ? "%" : "";
    const patterns = isExact
      ? [...values]
      : values.map((value) => `${opening}${this.escapePattern(value)}%`);

    return this.tier(writer, {
      condition: (column) =>
        `${column} ${isExact ? "=" : "like"} any (${writer.bind(patterns)})`,
      score: isScored
        ? this.literalScore(writer, source, values)
        : "null::numeric",
      source,
    });
  }

  /** One row of a text condition's live lemmas, comma joined with any scores. */
  public matchesSelect(
    { isScored, sql }: TextSelect,
    index: number,
    lexemes: string,
  ): string {
    const live = "lexemes.deleted_at is null";
    const condition = `select ${String(index)} as condition, string_agg(lexemes.id::text, ',') as ids`;

    // Without scores a semi-join dedupes the ids, and is cheaper.
    return isScored
      ? `${condition}, ${this.joinedScores("score")} as scores, ${this.joinedScores("latin_score")} as latin_scores from (${sql}) as matched inner join ${lexemes} as lexemes on lexemes.id = matched.lexeme_id and ${live} having count(*) > 0`
      : `${condition}, null::text as scores, null::text as latin_scores from ${lexemes} as lexemes where ${live} and lexemes.id in (${sql}) having count(*) > 0`;
  }

  /** A lemma or word that is the term, or for a lemma not to be `whole`, starts with it. */
  public matchTier(
    writer: FilterWriter,
    source: "forms" | "lemma",
    { isWhole, term }: { isWhole: boolean; term: string },
  ): string {
    const exact = writer.bind(term);

    if (isWhole || source === "forms") {
      return this.tier(writer, {
        condition: (column) => `${column} = ${exact}`,
        score: String(
          source === "forms" ? SCORE_WORD_EXACT : SCORE_LEMMA_EXACT,
        ),
        source,
      });
    }

    return this.tier(writer, {
      condition: (column) =>
        `${column} like ${writer.bind(`${this.escapePattern(term)}%`)}`,
      score: `case when lower(lexemes.lemma) = ${exact} then ${String(SCORE_LEMMA_EXACT)} else ${String(SCORE_PREFIX)} end`,
      source,
    });
  }

  /** A lemma, word or translation within `edits` of the term, closer first. */
  public similarTier(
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
    return this.tier(writer, {
      condition: (column) =>
        source === "translation"
          ? `case when length(${column}) between length(${text}) - ${allowed} and length(${text}) + ${allowed} then ${within(column)} else false end`
          : `${column} % ${text} and ${within(column)}`,
      score: score(this.columnOf(source)),
      source,
    });
  }

  /** A translation holding another form of the query's words, as "love" for "loved". */
  public stemTier(writer: FilterWriter, query: string): string {
    return this.tier(writer, {
      condition: () => this.sharesStem(writer.bind(query)),
      score: String(SCORE_TRANSLATION_FULLTEXT),
      source: "translation",
    });
  }

  /** A translation that is the query, starts with it, holds it or its stem. */
  public translationTier(
    writer: FilterWriter,
    { query, term }: { query: string; term: string },
  ): string {
    const text = writer.bind(term);
    // The stored vector reads the reader's own text.
    const words = writer.bind(query);
    const column = this.columnOf("translation");

    return this.tier(writer, {
      condition: () =>
        `(strpos(${column}, ${text}) > 0 or ${this.sharesStem(words)})`,
      score: `case when ${column} = ${text} then ${String(SCORE_TRANSLATION_EXACT)} when starts_with(${column}, ${text}) then ${String(SCORE_TRANSLATION_PREFIX)} else ${String(SCORE_TRANSLATION_FULLTEXT)} end`,
      source: "translation",
    });
  }
}
