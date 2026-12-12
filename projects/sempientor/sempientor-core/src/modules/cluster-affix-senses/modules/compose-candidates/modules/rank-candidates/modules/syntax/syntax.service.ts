import { Injectable } from "@nestjs/common";
import { ZodError } from "zod";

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
  selectShown,
  toCandidates,
  verdictNotes,
} from "./syntax.utilities";

import type { MorphemeMatches } from "../../../../../../../similar-senses/modules/match-morphemes/match-morphemes.types";
import type {
  CommentedCandidates,
  RankedCandidate,
} from "../../rank-candidates.types";
import type {
  SyntaxComposition,
  SyntaxInput,
  SyntaxRequest,
  SyntaxResult,
} from "./syntax.types";

/**
 * Answers what to call a meaning: matches morphemes to a description, composes
 * and screens candidate words, ranks them and has a model comment on the best.
 * A model failing mid-way costs that step, never the answer. It records nothing.
 */
@Injectable()
export class SyntaxService {
  // 🏗 Dependency Injection

  constructor(
    private readonly composer: ComposeCandidatesFromMatchesService,
    private readonly matcher: MatchMorphemesService,
    private readonly ranker: RankCandidatesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Ranks the composed candidates, drops the blocked and, if asked, the existing, shows the best with commentary. */
  private async answer(
    request: SyntaxRequest,
    { composed, notes, quotaExhausted }: SyntaxComposition,
  ): Promise<SyntaxResult> {
    const { blocked, eligible, shown } = selectShown(
      this.ranker.rank(composed.candidates),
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
    shown: readonly RankedCandidate[],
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
    const input = {
      affixes: matches.affixes,
      language,
      roots: matches.roots,
    };

    try {
      return {
        composed: await this.composer.compose(
          { ...input, maximumMeaningChecks: JUDGE_CEILING },
          this.ranker.meaningJudge(),
        ),
        notes: [],
        quotaExhausted: false,
      };
    } catch (error) {
      if (error instanceof RankingConfigurationError) {
        throw new SyntaxConfigurationError(error.cause);
      }

      if (!(error instanceof RankingModelError || hasQuotaCause(error))) {
        throw error;
      }

      return {
        composed: await this.composer.compose({
          ...input,
          maximumMeaningChecks: 0,
        }),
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

  // 🌎 Public Methods

  /** Answers with ranked, commented candidate coinages, or why there are none; a model failing costs that step, not the answer. */
  async syntax(input: SyntaxInput): Promise<SyntaxResult> {
    const parsed = syntaxInputSchema.safeParse(input);

    if (!parsed.success) throw new SyntaxInputError(parsed.error);

    const request: SyntaxRequest = parsed.data;
    const matches = await this.match(request.description, request.language);

    if (matches === undefined) {
      return emptyResult(request, "quota-exhausted", { quotaExhausted: true });
    }

    if (matches.reason !== null) return emptyResult(request, matches.reason);

    const composed = await this.compose(matches, request.language);
    const composition = {
      ...composed,
      notes: [
        ...matchNotes(matches, composed.composed.affixesSkipped),
        ...composed.notes,
      ],
    };
    const { reason } = composition.composed;

    return reason === null
      ? this.answer(request, composition)
      : emptyResult(request, reason, {
          notes: composition.notes,
          quotaExhausted: composition.quotaExhausted,
        });
  }
}
