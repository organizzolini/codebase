/* cspell:words FULLTEXT */

import { Injectable } from "@nestjs/common";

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
import { SearchMatchSource } from "./search-matching.entities";

import type { EncliticDecompositionResult } from "./search-matching.types";

/**
 * Splits enclitics from words, limits fuzzy matching, and names the tier a match's score came from.
 */
@Injectable()
export class SearchMatchingService {
  // 🏗 Dependency Injection

  public constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
}
