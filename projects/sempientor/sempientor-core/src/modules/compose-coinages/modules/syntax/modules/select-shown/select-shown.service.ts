import { Injectable } from "@nestjs/common";

import { DailyQuotaExhaustedError } from "@codebase/inference";

import { BREAKS_SPELLING } from "../../../../compose-coinages.constants";
import {
  DIVERSITY_CAP,
  SYNTAX_MATCHES_ASKED,
  SYNTAX_NOTES,
  UNREAD_SCORE,
} from "../../syntax.constants";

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

  /** Byte order of two spellings, which for the lowercase letters of a form is code unit order. */
  private compareText(a: string, b: string): number {
    if (a === b) return 0;

    return a < b ? -1 : 1;
  }

  /** What a part is counted by when varying results: a root by itself, an affix by the sense applied. */
  private diversityKey({
    appliedSenseId,
    kind,
    morphemeId,
  }: CandidatePart): string {
    return kind === "root"
      ? `base:${morphemeId}`
      : `sense:${appliedSenseId ?? morphemeId}`;
  }

  /**
   * Whether a result is dropped: it breaks spelling, or it is an existing word,
   * no new sense, and no dictionary request.
   */
  private isHidden(
    { reading }: SyntaxRanked,
    includeDictionary: boolean,
  ): boolean {
    return (
      reading.breaksSpelling ||
      (!includeDictionary && this.isPlainExistingWord(reading))
    );
  }

  /** The message of an error, or of its cause when it only wraps one. */
  private messageOf(error: unknown): string {
    if (error instanceof Error && error.cause instanceof Error) {
      return error.cause.message;
    }

    return error instanceof Error ? error.message : String(error);
  }

  /** The key of the stored morpheme a part is spelled as, if it is stored. */
  private morphemeKey({
    form,
    kind,
  }: Pick<SyntaxMorpheme, "form" | "kind">): string {
    return `${kind}:${form}`;
  }

  /** The reading of a candidate no stored reading matches: the unjudged score, the spelling checked, an existing word by its occupant. */
  private unreadReading(candidate: ComposedCandidate): SyntaxCoinage {
    return {
      breaksSpelling: BREAKS_SPELLING.test(candidate.form),
      newSense: false,
      partOfSpeechMatches: null,
      score: UNREAD_SCORE,
      wordId: candidate.occupants[0]?.wordId ?? null,
    };
  }

  // 🌎 Public Methods

  /** Up to `limit` items, best first, skipping one whose key already appears `DIVERSITY_CAP` times, then filling from the skipped in order. */
  diversify<Item>(
    items: readonly Item[],
    limit: number,
    keysOf: (item: Item) => readonly string[],
  ): Item[] {
    const counts = new Map<string, number>();
    const taken: Item[] = [];
    const skipped: Item[] = [];

    for (const item of items) {
      const keys = keysOf(item);

      if (keys.some((key) => (counts.get(key) ?? 0) >= DIVERSITY_CAP)) {
        skipped.push(item);
      } else if (taken.length < limit) {
        taken.push(item);

        for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }

    return [...taken, ...skipped].slice(0, limit);
  }

  /** An answer with nothing to show and the reason why; the details default to none. */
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
    return {
      blocked: [],
      candidates: [],
      composed: 0,
      description: request.description,
      eligible: 0,
      includeDictionary: request.includeDictionary,
      language: request.language,
      meaningJudged: false,
      model: null,
      notes: [],
      quotaExhausted: false,
      truncated: false,
      version: null,
      ...details,
      reason,
    };
  }

  /** The note for a model step that failed: the quota's when a spent quota caused it, else the step's own with the cause's message. */
  failureNote(
    note: { readonly failed: string; readonly quota: string },
    error: unknown,
  ): string {
    return this.hasQuotaCause(error)
      ? note.quota
      : `${note.failed}: ${this.messageOf(error)}`;
  }

  /** Whether a spent daily quota is the error or anywhere in its chain of causes. */
  hasQuotaCause(error: unknown): boolean {
    if (error instanceof DailyQuotaExhaustedError) return true;

    return error instanceof Error && error.cause !== undefined
      ? this.hasQuotaCause(error.cause)
      : false;
  }

  /** Whether a reading is a plain existing word: spelled as a word, with no new sense of it. */
  isPlainExistingWord(reading: {
    readonly newSense: boolean;
    readonly wordId: null | string;
  }): boolean {
    return reading.wordId !== null && !reading.newSense;
  }

  /** Plain lines saying when fewer roots or affixes were found than asked, or matched affixes were left out. */
  matchNotes(
    matches: Pick<MorphemeMatches, "affixes" | "roots">,
    affixesSkipped: number,
  ): string[] {
    const asked = String(SYNTAX_MATCHES_ASKED);
    const short = (singular: string, plural: string, found: number): string[] =>
      found < SYNTAX_MATCHES_ASKED
        ? [
            `Only ${String(found)} ${found === 1 ? `${singular} was` : `${plural} were`} found near the description, fewer than the ${asked} asked for`,
          ]
        : [];

    return [
      ...short("root", "roots", matches.roots.length),
      ...short("affix", "affixes", matches.affixes.length),
      ...(affixesSkipped > 0
        ? [
            `${String(affixesSkipped)} matched ${affixesSkipped === 1 ? "affix had" : "affixes had"} no sense to apply and ${affixesSkipped === 1 ? "was" : "were"} left out`,
          ]
        : []),
    ];
  }

  /** The ordered `morpheme_id:sense_id` list of a candidate's parts joined by `|`, or undefined when a part's morpheme is not stored. */
  partsKeyOf(
    parts: readonly CandidatePart[],
    forms: readonly SyntaxMorpheme[],
  ): string | undefined {
    const ids = new Map(
      forms.map((stored) => [this.morphemeKey(stored), stored.id]),
    );
    const keys = parts
      .toSorted((a, b) => a.position - b.position)
      .map(({ appliedSenseId, form, kind }) => {
        const id = ids.get(this.morphemeKey({ form, kind }));

        return id === undefined ? undefined : `${id}:${appliedSenseId ?? ""}`;
      });

    return keys.every((key) => key !== undefined) ? keys.join("|") : undefined;
  }

  /** Ranks fitted candidates by semantic fit times reading score and selects varied candidates. */
  rankAndSelect(
    fitted: readonly RankedCandidate[],
    readings: readonly SyntaxCoinage[],
    request: Pick<SyntaxRequest, "includeDictionary" | "limit">,
  ): {
    blocked: string[];
    eligible: SyntaxRanked[];
    shown: SyntaxRanked[];
  } {
    return this.selectShown(this.rankByReading(fitted, readings), request);
  }

  /** The candidates ranked by fit times the score of their reading, best first, ties by spelling then fewer parts. */
  rankByReading(
    ranked: readonly RankedCandidate[],
    readings: readonly SyntaxCoinage[],
  ): SyntaxRanked[] {
    return ranked
      .map((item, index) => {
        const reading = readings[index] ?? this.unreadReading(item.candidate);

        return {
          ...item,
          reading,
          score: item.components.semantic * reading.score,
        };
      })
      .toSorted(
        (a, b) =>
          b.score - a.score ||
          this.compareText(a.candidate.form, b.candidate.form) ||
          a.candidate.parts.length - b.candidate.parts.length,
      )
      .map((item, index) => ({ ...item, rank: index + 1 }));
  }

  /** The reading each candidate matches, in the order given: the best scoring stored one, else the unread defaults. */
  readingsOf(
    candidates: readonly ComposedCandidate[],
    partsKeys: readonly (string | undefined)[],
    stored: readonly SyntaxStoredCoinage[],
  ): SyntaxCoinage[] {
    return candidates.map((candidate, index) => {
      const best = stored
        .filter(
          ({ form, partsKey }) =>
            form === candidate.form && partsKey === partsKeys[index],
        )
        .toSorted((a, b) => b.score - a.score)[0];

      if (best === undefined) return this.unreadReading(candidate);

      const { breaksSpelling, newSense, partOfSpeechMatches, score, wordId } =
        best;

      return { breaksSpelling, newSense, partOfSpeechMatches, score, wordId };
    });
  }

  /**
   * Splits ranked candidates into blocked, eligible, and the varied first `limit`
   * of the eligible.
   */
  selectShown(
    ranked: readonly SyntaxRanked[],
    request: Pick<SyntaxRequest, "includeDictionary" | "limit">,
  ): {
    blocked: string[];
    eligible: SyntaxRanked[];
    shown: SyntaxRanked[];
  } {
    const isBlocked = ({ candidate }: SyntaxRanked): boolean =>
      candidate.flags.blockedByMeaning === true;
    const eligible = ranked.filter(
      (entry) =>
        !isBlocked(entry) && !this.isHidden(entry, request.includeDictionary),
    );

    return {
      blocked: ranked
        .filter((entry) => isBlocked(entry))
        .map(({ candidate }) => candidate.form),
      eligible,
      shown: this.diversify(eligible, request.limit, ({ candidate }) =>
        candidate.parts.map((part) => this.diversityKey(part)),
      ),
    };
  }

  /** The ranked candidates as shown, renumbered from 1, each with the commentary written for its index, or the reason it has none. */
  toCandidates(
    shown: readonly SyntaxRanked[],
    commentary: CommentedCandidates | undefined,
  ): SyntaxCandidate[] {
    return shown.map(({ candidate, components, reading, score }, index) => {
      const written = commentary?.commented.find(
        (entry) => entry.candidate === index,
      );
      const failed = commentary?.failed.find(
        (entry) => entry.candidate === index,
      );

      return {
        attested: candidate.flags.attested,
        commentary: written?.commentary ?? null,
        commentaryFailure: failed?.reason ?? null,
        corpusOccurrences: candidate.corpusOccurrences,
        flags: {
          blockedByMeaning: candidate.flags.blockedByMeaning,
          breaksSpelling: reading.breaksSpelling,
          newSense: reading.newSense,
          partOfSpeechMatches: reading.partOfSpeechMatches,
        },
        form: candidate.form,
        occupants: candidate.occupants,
        parts: candidate.parts.map(
          ({ definition, form, gloss, kind, memberCount, similarity }) => ({
            definition,
            form,
            gloss,
            kind,
            memberCount,
            similarity,
          }),
        ),
        rank: index + 1,
        rationale: written?.rationale ?? null,
        scores: {
          combined: score,
          fit: components.semantic,
          score: reading.score,
        },
        wordId: reading.wordId,
      };
    });
  }

  /** A note when the judge was sent candidates with neighbors yet gave a verdict for none; otherwise none. */
  verdictNotes(
    candidates: readonly Pick<ComposedCandidate, "flags" | "meaning">[],
  ): string[] {
    const sent = candidates.some(
      ({ meaning }) => (meaning?.neighbors.length ?? 0) > 0,
    );
    const judged = candidates.some(
      ({ flags }) => flags.blockedByMeaning !== null,
    );

    return sent && !judged ? [SYNTAX_NOTES.meaningNoVerdict] : [];
  }
}
