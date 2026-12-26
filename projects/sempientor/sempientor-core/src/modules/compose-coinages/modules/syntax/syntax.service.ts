import { Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { ModelFailuresService } from "../../../model/modules/model-failures/model-failures.service";
import { MatchMorphemesService } from "../../../similar-senses/modules/match-morphemes/match-morphemes.service";

import { ComposeCandidatesFromMatchesService } from "./modules/compose-candidates-from-matches/compose-candidates-from-matches.service";
import {
  JUDGE_CEILING,
  RankingConfigurationError,
  RankingModelError,
} from "./modules/rank-candidates/rank-candidates.constants";
import { RankCandidatesService } from "./modules/rank-candidates/rank-candidates.service";
import { SelectShownService } from "./modules/select-shown/select-shown.service";
import {
  MORPHEME_FORMS_SQL,
  SYNTAX_MATCHES_ASKED,
  SYNTAX_NOTES,
  SYNTAX_READINGS_SQL,
  SyntaxConfigurationError,
  SyntaxInputError,
  syntaxInputSchema,
} from "./syntax.constants";

import type { MorphemeMatches } from "../../../similar-senses/modules/match-morphemes/match-morphemes.types";
import type {
  CommentedCandidates,
  RankedCandidate,
} from "./modules/rank-candidates/rank-candidates.types";
import type {
  SyntaxCoinage,
  SyntaxComposition,
  SyntaxInput,
  SyntaxMorpheme,
  SyntaxRanked,
  SyntaxRequest,
  SyntaxResult,
  SyntaxStoredCoinage,
} from "./syntax.types";

/**
 * Answers what to call a meaning: matches morphemes to a description, composes
 * and ranks candidate words, and has the model comment on the best.
 *
 * A failing model costs that step, never the answer. Each query runs in its own
 * graph thread and writes nothing.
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
    private readonly selection: SelectShownService,
    private readonly modelFailuresService: ModelFailuresService,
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
    const readings = await this.readings(fitted, request.language);
    const selected = this.selection.rankAndSelect(fitted, readings, request);
    const { shown } = selected;
    const details = this.detailsOf(
      { composed, notes, quotaExhausted },
      selected,
    );

    if (shown.length === 0) {
      return this.selection.emptyResult(request, "none-left", details);
    }

    const written = await this.comment(shown, request.description);

    return {
      ...details,
      candidates: this.selection.toCandidates(shown, written.commentary),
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
          this.selection.failureNote(
            {
              failed: SYNTAX_NOTES.commentaryFailed,
              quota: SYNTAX_NOTES.commentaryQuota,
            },
            error,
          ),
        ],
        quotaExhausted: this.selection.hasQuotaCause(error),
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
        notes: this.selection.matchNotes(matches, composed.affixesSkipped),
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
        notes: [
          ...this.selection.matchNotes(matches, composed.affixesSkipped),
          ...lost.notes,
        ],
        quotaExhausted: lost.quotaExhausted,
      };
    }
  }

  /** What a result reports about the composing and selecting, whether or not anything is shown. */
  private detailsOf(
    { composed, notes, quotaExhausted }: SyntaxComposition,
    {
      blocked,
      eligible,
      shown,
    }: ReturnType<SelectShownService["rankAndSelect"]>,
  ): Required<NonNullable<Parameters<SelectShownService["emptyResult"]>[2]>> {
    return {
      blocked,
      composed: composed.counts.composed,
      eligible: eligible.length,
      meaningJudged: composed.candidates.some(
        ({ flags }) => flags.blockedByMeaning !== null,
      ),
      notes: [...notes, ...this.selection.verdictNotes(composed.candidates)],
      quotaExhausted,
      truncated: eligible.length > shown.length,
    };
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
      if (
        error instanceof ZodError ||
        this.modelFailuresService.isConfigurationFailure(error)
      ) {
        throw new SyntaxConfigurationError(error);
      }

      if (this.selection.hasQuotaCause(error)) return undefined;

      throw error;
    }
  }

  /**
   * A failed model step's note and quota flag; other failures throw,
   * configuration errors typed.
   */
  private meaningLost(error: unknown): Omit<SyntaxComposition, "composed"> {
    if (error instanceof RankingConfigurationError) {
      throw new SyntaxConfigurationError(error.cause);
    }

    if (!(
      error instanceof RankingModelError || this.selection.hasQuotaCause(error)
    )) {
      throw error;
    }

    return {
      notes: [
        this.selection.failureNote(
          {
            failed: SYNTAX_NOTES.meaningFailed,
            quota: SYNTAX_NOTES.meaningQuota,
          },
          error,
        ),
      ],
      quotaExhausted: this.selection.hasQuotaCause(error),
    };
  }

  /** The stored reading each candidate matches, by its form and parts, the best scoring of any survey; unread defaults for one that matches none. */
  private async readings(
    fitted: readonly RankedCandidate[],
    language: string,
  ): Promise<SyntaxCoinage[]> {
    const candidates = fitted.map(({ candidate }) => candidate);

    if (candidates.length === 0) return [];

    const forms = await this.dataSource.query<SyntaxMorpheme[]>(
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
    const keys = candidates.map(({ parts }) =>
      this.selection.partsKeyOf(parts, forms),
    );
    const wanted = candidates
      .map(({ form }, index) => ({ form, key: keys[index] }))
      .filter(({ key }) => key !== undefined);
    const stored = await this.dataSource.query<SyntaxStoredCoinage[]>(
      SYNTAX_READINGS_SQL,
      [wanted.map(({ form }) => form), wanted.map(({ key }) => key)],
    );

    return this.selection.readingsOf(candidates, keys, stored);
  }

  // 🌎 Public Methods

  /**
   * Answers with ranked, commented candidates, or why there are none; a failing
   * model costs only its step.
   */
  async syntax(input: SyntaxInput): Promise<SyntaxResult> {
    const parsed = syntaxInputSchema.safeParse(input);

    if (!parsed.success) throw new SyntaxInputError(parsed.error);

    const request: SyntaxRequest = parsed.data;

    const matches = await this.match(request.description, request.language);
    let result: SyntaxResult;

    if (matches === undefined) {
      result = this.selection.emptyResult(request, "quota-exhausted", {
        quotaExhausted: true,
      });
    } else if (matches.reason === null) {
      const composition = await this.compose(matches, request.language);
      const { reason } = composition.composed;

      result =
        reason === null
          ? await this.answer(request, composition)
          : this.selection.emptyResult(request, reason, {
              notes: composition.notes,
              quotaExhausted: composition.quotaExhausted,
            });
    } else {
      result = this.selection.emptyResult(request, matches.reason);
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
