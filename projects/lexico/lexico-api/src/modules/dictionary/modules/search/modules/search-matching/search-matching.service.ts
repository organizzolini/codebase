/* cspell:words FULLTEXT */

import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";
import {
  AdjectivalForm,
  AdverbForm,
  FiniteVerbForm,
  type Form,
  GerundForm,
  InfinitiveForm,
  NominalForm,
  ParticipleForm,
  SupineForm,
} from "@codebase/lexico-db";

import { LexemesService } from "../../../../../lexemes/lexemes.service";
import { ENTITY_ID_PATTERN } from "../../../../../pagination/pagination.constants";
import {
  LexemeSearchResult,
  SearchMatchSource,
} from "../search-results/search-results.entities";

import {
  ENCLITIC_FALSE_POSITIVES,
  ENCLITIC_SUFFIXES,
  ENGLISH_TIER_SOURCES,
  FUZZY_MINIMUM_LENGTH,
  FUZZY_TWO_EDIT_LENGTH,
  LATIN_TIER_SOURCES,
  SCORE_FUZZY,
  SCORE_FUZZY_STEP,
} from "./search-matching.constants";

import type { CursorClaim } from "../../../../../pagination/pagination.types";
import type {
  EncliticDecompositionResult,
  LexemeSearchMatch,
  SearchCursorPayload,
} from "../../search.types";
import type { GraphQLFields } from "@codebase/interface";

/**
 * Decomposes enclitics, scores fuzzy matches and shapes the matches into the search results the API returns.
 */
@Injectable()
export class SearchMatchingService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LexemesService) private readonly lexemesService: LexemesService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Formats nominal, adjectival, and participial declined forms.
   */
  private formatDeclinedForm(form: Form): null | string {
    if (form instanceof NominalForm) {
      return [form.case, form.number].join(" ");
    }
    if (form instanceof AdjectivalForm) {
      return [form.case, form.number, form.gender].join(" ");
    }
    if (form instanceof ParticipleForm) {
      return [form.tense, form.voice, "participle"].join(" ");
    }
    return this.formatNonFiniteForm(form);
  }

  /**
   * Formats non-finite verb and uninflected forms like infinitives, gerunds, supines, and adverbs.
   */
  private formatNonFiniteForm(form: Form): null | string {
    if (form instanceof InfinitiveForm) {
      return [form.tense, form.voice, "infinitive"].join(" ");
    }
    if (form instanceof GerundForm) {
      return [form.case, "gerund"].join(" ");
    }
    if (form instanceof SupineForm) {
      return [form.case, "supine"].join(" ");
    }
    if (form instanceof AdverbForm) {
      return [form.degree, "adverb"].join(" ");
    }
    return null;
  }

  // 🌎 Public Methods

  /**
   * Decomposes possible Latin enclitic suffixes (-que, -ve, -ne) from a query string.
   */
  public decomposeEnclitic(rawQuery: string): EncliticDecompositionResult {
    const normalized = rawQuery.trim().toLowerCase();
    if (ENCLITIC_FALSE_POSITIVES.has(normalized)) {
      return { enclitic: null, host: normalized };
    }

    for (const suffix of ENCLITIC_SUFFIXES) {
      const minimumLength = suffix.length + 1;
      if (normalized.endsWith(suffix) && normalized.length > minimumLength) {
        return {
          enclitic: suffix,
          host: normalized.slice(0, -suffix.length),
        };
      }
    }

    return { enclitic: null, host: normalized };
  }

  /**
   * Formats grammatical and morphological description strings from a lexical Form.
   */
  public formatFormIdentifier(form: Form): null | string {
    if (form instanceof FiniteVerbForm) {
      const parts = [
        `${form.person} person`,
        form.number,
        form.tense,
        form.voice,
        form.mood,
      ];
      return parts.join(" ");
    }

    return this.formatDeclinedForm(form);
  }

  /**
   * Reads the edit distance a fuzzy score was given for, the inverse of how the
   * ranking scores a match by its distance.
   */
  public fuzzyScoreToDistance(score: number): number {
    return Math.round((SCORE_FUZZY - score) / SCORE_FUZZY_STEP);
  }

  /**
   * Maximum edits a fuzzy match may use: none for very short terms, one for short, two for long.
   */
  public maximumFuzzyDistance(term: string): number {
    if (term.length < FUZZY_MINIMUM_LENGTH) {
      return 0;
    }
    return term.length >= FUZZY_TWO_EDIT_LENGTH ? 2 : 1;
  }

  /**
   * Reads the lexeme and score a search cursor claims, keyed by negated score. Null for anything not canonical.
   */
  public readSearchCursor(cursor: string): CursorClaim | null {
    const payload = this.graphqlServerService.fromCursorSafe<null | {
      id?: unknown;
      score?: unknown;
    }>(cursor);
    const id = payload?.id;
    const score = payload?.score;
    return typeof id === "string" &&
      ENTITY_ID_PATTERN.test(id) &&
      typeof score === "number" &&
      this.graphqlServerService.toCursor({
        id,
        score,
      } satisfies SearchCursorPayload) === cursor
      ? { id, key: -score }
      : null;
  }

  /**
   * Names the English tier a lexeme's best translation score came from.
   */
  public toEnglishMatchSource(score: number): SearchMatchSource {
    return (
      ENGLISH_TIER_SOURCES.get(score) ?? SearchMatchSource.TRANSLATION_FULLTEXT
    );
  }

  /**
   * Names the Latin tier a lexeme's best score came from, reading a score no
   * tier gives as the lowest tier, fuzzy matching.
   */
  public toLatinMatchSource(score: number): SearchMatchSource {
    return LATIN_TIER_SOURCES.get(score) ?? SearchMatchSource.FUZZY;
  }

  /**
   * Maps a search match, and the lexeme it matched, to the result the API returns.
   */
  public toLexemeSearchResult(match: LexemeSearchMatch): LexemeSearchResult {
    return Object.assign(new LexemeSearchResult(), {
      distance: match.distance,
      enclitic: match.enclitic,
      identifiers: match.identifiers,
      lexeme: this.lexemesService.toLexemeType(match.lexeme),
      score: match.score,
      source: match.source,
    } satisfies GraphQLFields<LexemeSearchResult>);
  }

  /**
   * Reads a ranked row's score back from the sort key it pages by, which is the
   * score negated so the best score sorts first.
   */
  public toRankedScore(key: unknown): number {
    return -Number(key);
  }
}
