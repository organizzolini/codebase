import { Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { DataSource } from "@codebase/sempientor-db";

import { GraphRunsService } from "../../../../../../../graph-runs/graph-runs.service";
import { MatchMorphemesService } from "../../../../../../../similar-senses/modules/match-morphemes/match-morphemes.service";
import { ComposeCandidatesFromMatchesService } from "../../../compose-candidates-from-matches/compose-candidates-from-matches.service";
import { isConfigurationFailure } from "../../../semant/semant.utilities";
import {
  JUDGE_CEILING,
  RankingConfigurationError,
  RankingModelError,
} from "../../rank-candidates.constants";
import { RankCandidatesService } from "../../rank-candidates.service";

import {
  MORPHEME_FORMS_SQL,
  READINGS_SQL,
  SYNTAX_MATCHES_ASKED,
  SYNTAX_NOTES,
  SyntaxConfigurationError,
  SyntaxInputError,
  syntaxInputSchema,
} from "./syntax.constants";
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
} from "./syntax.utilities";

import type { MorphemeMatches } from "../../../../../../../similar-senses/modules/match-morphemes/match-morphemes.types";
import type { ComposedCandidate } from "../../../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type { CommentedCandidates } from "../../rank-candidates.types";
import type {
  SyntaxComposition,
  SyntaxInput,
  SyntaxMorphemeForm,
  SyntaxRanked,
  SyntaxReading,
  SyntaxRequest,
  SyntaxResult,
  SyntaxStoredReading,
} from "./syntax.types";

/**
 * Answers what to call a meaning: matches morphemes to a description, composes
 * and screens candidate words, ranks them by fit times the score of the stored
 * reading each matches, keeps them varied and has a model comment on the best.
 * A model failing mid-way costs that step, never the answer. Each query is
 * answered in a graph thread of its own, never resumed, and writes nothing else.
 */
@Injectable()
export class SyntaxService {
  // 🏗 Dependency Injection

  constructor(
    private readonly composer: ComposeCandidatesFromMatchesService,
    private readonly dataSource: DataSource,
    private readonly graphRuns: GraphRunsService,
    private readonly matcher: MatchMorphemesService,
    private readonly ranker: RankCandidatesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Ranks the composed candidates by fit times the stored reading's score, drops the blocked and the hidden, shows the best varied ones with commentary. */
  private async answer(
    request: SyntaxRequest,
    { composed, notes, quotaExhausted }: SyntaxComposition,
  ): Promise<SyntaxResult> {
    const fitted = this.ranker.rank(composed.candidates);
    const readings = await this.readings(
      fitted.map(({ candidate }) => candidate),
      request.language,
    );
    const { blocked, eligible, shown } = selectShown(
      rankByReading(fitted, readings),
      request,
    );
    const details = {
      blocked,
      composed: composed.counts.composed,
      eligible: eligible.length,
      meaningJudged: composed.candidates.some(
        ({ flags }) => flags.blockedByMeaning !== null,
      ),
      notes: [...notes, ...verdictNotes(composed.candidates)],
      quotaExhausted,
      truncated: eligible.length > shown.length,
    };

    if (shown.length === 0) return emptyResult(request, "none-left", details);

    const written = await this.comment(shown, request.description);

    return {
      ...details,
      candidates: toCandidates(shown, written.commentary),
      description: request.description,
      includeDictionary: request.includeDictionary,
      language: request.language,
      model: written.commentary?.model ?? null,
      notes: [...details.notes, ...written.notes],
      quotaExhausted: quotaExhausted || written.quotaExhausted,
      reason: null,
      version: written.commentary?.version ?? null,
    };
  }

  /** Commentary for the candidates shown; none, with a note, when the model fails, and an unset model is typed. */
  private async comment(
    shown: readonly SyntaxRanked[],
    description: string,
  ): Promise<{
    commentary: CommentedCandidates | undefined;
    notes: string[];
    quotaExhausted: boolean;
  }> {
    try {
      const commentary = await this.ranker.comment({
        candidates: shown,
        description,
        limit: shown.length,
      });

      return { commentary, notes: [], quotaExhausted: false };
    } catch (error) {
      if (error instanceof RankingConfigurationError) {
        throw new SyntaxConfigurationError(error.cause);
      }

      if (!(error instanceof RankingModelError)) throw error;

      return {
        commentary: undefined,
        notes: [
          failureNote(
            {
              failed: SYNTAX_NOTES.commentaryFailed,
              quota: SYNTAX_NOTES.commentaryQuota,
            },
            error,
          ),
        ],
        quotaExhausted: hasQuotaCause(error),
      };
    }
  }

  /** Composes with the model judge over the best fitting candidates; if a model step fails, once more with no meaning check, saying so. */
  private async compose(
    matches: MorphemeMatches,
    language: string,
  ): Promise<SyntaxComposition> {
    const matched = {
      affixes: matches.affixes,
      language,
      roots: matches.roots,
    };

    try {
      const composed = await this.composer.compose(
        { ...matched, maximumMeaningChecks: JUDGE_CEILING },
        this.ranker.meaningJudge(),
      );

      return {
        composed,
        notes: matchNotes(matches, composed.affixesSkipped),
        quotaExhausted: false,
      };
    } catch (error) {
      const lost = this.meaningLost(error);
      const composed = await this.composer.compose({
        ...matched,
        maximumMeaningChecks: 0,
      });

      return {
        composed,
        notes: [...matchNotes(matches, composed.affixesSkipped), ...lost.notes],
        quotaExhausted: lost.quotaExhausted,
      };
    }
  }

  /** The morphemes near the description; undefined when a spent quota stopped the embedding. An unset model is typed. */
  private async match(
    description: string,
    language: string,
  ): Promise<MorphemeMatches | undefined> {
    try {
      return await this.matcher.matchMorphemes({
        affixCount: SYNTAX_MATCHES_ASKED,
        description,
        language,
        rootCount: SYNTAX_MATCHES_ASKED,
      });
    } catch (error) {
      // The input was parsed before, so a `ZodError` here is the unset embedding model.
      if (error instanceof ZodError || isConfigurationFailure(error)) {
        throw new SyntaxConfigurationError(error);
      }

      if (hasQuotaCause(error)) return undefined;

      throw error;
    }
  }

  /** The note, and whether the quota is spent, for a model step that failed while composing; a failure that is not the model's is thrown, an unset model typed. */
  private meaningLost(error: unknown): Omit<SyntaxComposition, "composed"> {
    if (error instanceof RankingConfigurationError) {
      throw new SyntaxConfigurationError(error.cause);
    }

    if (!(error instanceof RankingModelError || hasQuotaCause(error))) {
      throw error;
    }

    return {
      notes: [
        failureNote(
          {
            failed: SYNTAX_NOTES.meaningFailed,
            quota: SYNTAX_NOTES.meaningQuota,
          },
          error,
        ),
      ],
      quotaExhausted: hasQuotaCause(error),
    };
  }

  /** The stored reading each candidate matches, by its form and parts, the best scoring of any survey; unread defaults for one that matches none. */
  private async readings(
    candidates: readonly ComposedCandidate[],
    language: string,
  ): Promise<SyntaxReading[]> {
    if (candidates.length === 0) return [];

    const forms = await this.dataSource.query<SyntaxMorphemeForm[]>(
      MORPHEME_FORMS_SQL,
      [
        language,
        [
          ...new Set(
            candidates.flatMap(({ parts }) => parts.map(({ form }) => form)),
          ),
        ],
      ],
    );
    const keys = candidates.map(({ parts }) => partsKeyOf(parts, forms));
    const wanted = candidates
      .map(({ form }, index) => ({ form, key: keys[index] }))
      .filter(({ key }) => key !== undefined);
    const stored = await this.dataSource.query<SyntaxStoredReading[]>(
      READINGS_SQL,
      [wanted.map(({ form }) => form), wanted.map(({ key }) => key)],
    );

    return readingsOf(candidates, keys, stored);
  }

  // 🌎 Public Methods

  /** Answers with ranked, varied, commented candidate coinages, or why there are none; a model failing costs that step, not the answer. The query runs in a new thread. */
  async syntax(input: SyntaxInput): Promise<SyntaxResult> {
    const parsed = syntaxInputSchema.safeParse(input);

    if (!parsed.success) throw new SyntaxInputError(parsed.error);

    const request: SyntaxRequest = parsed.data;

    const matches = await this.match(request.description, request.language);
    let result: SyntaxResult;

    if (matches === undefined) {
      result = emptyResult(request, "quota-exhausted", {
        quotaExhausted: true,
      });
    } else if (matches.reason === null) {
      const composition = await this.compose(matches, request.language);
      const { reason } = composition.composed;

      result =
        reason === null
          ? await this.answer(request, composition)
          : emptyResult(request, reason, {
              notes: composition.notes,
              quotaExhausted: composition.quotaExhausted,
            });
    } else {
      result = emptyResult(request, matches.reason);
    }

    await this.graphRuns.recordOnce(
      {
        arguments: {
          description: request.description,
          language: request.language,
          limit: request.limit,
        },
        command: "syntax",
      },
      result,
    );

    return result;
  }
}
