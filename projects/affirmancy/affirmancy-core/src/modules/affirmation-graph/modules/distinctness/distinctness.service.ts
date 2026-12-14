import { Injectable } from "@nestjs/common";

import { InferenceService } from "@codebase/inference";

import { distinctnessVerdictSchema } from "../../../prompt/prompt.constants";
import { PromptService } from "../../../prompt/prompt.service";
import { NO_TOKEN_USAGE } from "../../../research-graph/research-graph.constants";
import { AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS } from "../../affirmation-graph.constants";

import {
  describeJudgeFailure,
  findNearDuplicateGroups,
  idOfLabel,
  mergeClashGroups,
  sortInGrammarOrder,
} from "./distinctness.utilities";

import type { ModelCall } from "../../../research-graph/research-graph-call.types";
import type {
  AffirmationGraphState,
  AffirmationGraphUpdate,
} from "../../affirmation-graph-node.types";
import type { StoredAffirmation } from "../../affirmation-graph.types";
import type { ClashGroup } from "./distinctness.types";
import type { TokenUsage } from "@codebase/inference";

/** Checks the stored lines for ones that clash: a duplicate check, then a model judge. */
@Injectable()
export class DistinctnessService {
  // 🏗 Dependency Injection

  constructor(
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Asks the judge which numbered lines clash and maps its numbers back to ids, dropping unknown ones. */
  private async judgeDistinctness(
    state: AffirmationGraphState,
    lines: readonly StoredAffirmation[],
    signal: AbortSignal | undefined,
  ): Promise<{ call: ModelCall; groups: ClashGroup[]; usage: TokenUsage }> {
    const messages = this.prompts.affirmationsJudgeDistinctness({
      lines,
      subject: state.subject,
    });
    const result = await this.inference.generateStructured(
      "analytical",
      distinctnessVerdictSchema,
      { input: messages, signal },
    );

    return {
      call: {
        answer: JSON.stringify(result.output),
        messages,
        stage: "check_distinctness",
        tier: "analytical",
        usage: result.usage,
      },
      groups: result.output.groups.map(
        ({ affirmationLabels, keeperLabel, reason }) => ({
          keeperId: idOfLabel(lines, keeperLabel) ?? "",
          memberIds: affirmationLabels.flatMap(
            (label) => idOfLabel(lines, label) ?? [],
          ),
          reason,
        }),
      ),
      usage: result.usage,
    };
  }

  /** The judge's verdict, nothing for no lines, or its failure line when the call fails; an aborted run rethrows. */
  private async tryJudgeDistinctness(
    state: AffirmationGraphState,
    lines: readonly StoredAffirmation[],
    signal: AbortSignal | undefined,
  ): Promise<{
    failure: string | undefined;
    judgment:
      | Awaited<ReturnType<DistinctnessService["judgeDistinctness"]>>
      | undefined;
  }> {
    if (lines.length === 0) {
      return { failure: undefined, judgment: undefined };
    }

    try {
      return {
        failure: undefined,
        judgment: await this.judgeDistinctness(state, lines, signal),
      };
    } catch (error) {
      if (signal?.aborted) {
        throw error;
      }

      return { failure: describeJudgeFailure(error), judgment: undefined };
    }
  }

  // 🌎 Public Methods

  /** The distinctness check: groups clashing lines by a duplicate check, then the judge, and records the groups without rewriting them. */
  async checkDistinctness(
    state: AffirmationGraphState,
    signal?: AbortSignal,
  ): Promise<AffirmationGraphUpdate> {
    const lines = sortInGrammarOrder(state.storedAffirmations, state.grammars);
    const deterministic = findNearDuplicateGroups(lines);
    const { failure, judgment } = await this.tryJudgeDistinctness(
      state,
      lines,
      signal,
    );
    const clashGroups = mergeClashGroups(
      deterministic,
      judgment?.groups ?? [],
      lines,
    );
    // A check past the last rewrite ends the loop, so whatever it still finds stays as known repeats.
    const endsLoop =
      state.distinctnessRounds + 1 > AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS;

    return {
      clashGroups,
      distinctnessRounds: state.distinctnessRounds + 1,
      knownRepeats: endsLoop ? clashGroups : [],
      modelCalls: judgment === undefined ? [] : [judgment.call],
      tokenUsage: judgment?.usage ?? NO_TOKEN_USAGE,
      validationFailures: failure === undefined ? [] : [failure],
    };
  }
}
