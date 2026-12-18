import { Injectable } from "@nestjs/common";

import {
  emptyResult,
  failureNote,
  hasQuotaCause,
  matchNotes,
  partsKeyOf,
  rankByReading,
  readingsOf,
  selectShown,
  toCandidates,
  verdictNotes,
} from "./select-shown.utilities";

import type { MorphemeMatches } from "../../../../../similar-senses/modules/match-morphemes/match-morphemes.types";
import type {
  SyntaxCandidate,
  SyntaxCoinage,
  SyntaxMorpheme,
  SyntaxRanked,
  SyntaxReason,
  SyntaxRequest,
  SyntaxResult,
  SyntaxStoredCoinage,
} from "../../syntax.types";
import type {
  CandidatePart,
  ComposedCandidate,
} from "../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type {
  CommentedCandidates,
  RankedCandidate,
} from "../rank-candidates/rank-candidates.types";

/**
 * Ranks composed candidates by stored reading scores, selects diverse candidates
 * to display, and prepares empty results and diagnostic notes.
 */
@Injectable()
export class SelectShownService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Builds an empty syntax answer with the given reason and optional counts. */
  emptyResult(
    request: SyntaxRequest,
    reason: SyntaxReason,
    details: Partial<
      Pick<
        SyntaxResult,
        | "blocked"
        | "composed"
        | "eligible"
        | "meaningJudged"
        | "notes"
        | "quotaExhausted"
        | "truncated"
      >
    > = {},
  ): SyntaxResult {
    return emptyResult(request, reason, details);
  }

  /** Formats the diagnostic note for a failed model step, distinguishing quota exhaustion. */
  failureNote(
    note: { readonly failed: string; readonly quota: string },
    error: unknown,
  ): string {
    return failureNote(note, error);
  }

  /** Reports whether an error or its cause chain includes a spent daily quota. */
  hasQuotaCause(error: unknown): boolean {
    return hasQuotaCause(error);
  }

  /** Builds notes for root or affix counts below the requested count or skipped affixes. */
  matchNotes(
    matches: Pick<MorphemeMatches, "affixes" | "roots">,
    affixesSkipped: number,
  ): string[] {
    return matchNotes(matches, affixesSkipped);
  }

  /** Joins ordered `morpheme_id:sense_id` parts for a candidate, or undefined when missing. */
  partsKeyOf(
    parts: readonly CandidatePart[],
    forms: readonly SyntaxMorpheme[],
  ): string | undefined {
    return partsKeyOf(parts, forms);
  }

  /** Ranks fitted candidates by semantic fit times reading score and selects varied candidates. */
  rankAndSelect(
    fitted: readonly RankedCandidate[],
    readings: readonly SyntaxCoinage[],
    request: Pick<SyntaxRequest, "includeDictionary" | "limit">,
  ): ReturnType<typeof selectShown> {
    return selectShown(rankByReading(fitted, readings), request);
  }

  /** Matches each candidate to its best-scoring stored reading or unread defaults. */
  readingsOf(
    candidates: readonly ComposedCandidate[],
    partsKeys: readonly (string | undefined)[],
    stored: readonly SyntaxStoredCoinage[],
  ): SyntaxCoinage[] {
    return readingsOf(candidates, partsKeys, stored);
  }

  /** Formats shown ranked candidates with optional model commentary. */
  toCandidates(
    shown: readonly SyntaxRanked[],
    commentary: CommentedCandidates | undefined,
  ): SyntaxCandidate[] {
    return toCandidates(shown, commentary);
  }

  /** Builds a note when candidates with neighbors received no meaning verdict. */
  verdictNotes(
    candidates: readonly Pick<ComposedCandidate, "flags" | "meaning">[],
  ): string[] {
    return verdictNotes(candidates);
  }
}
