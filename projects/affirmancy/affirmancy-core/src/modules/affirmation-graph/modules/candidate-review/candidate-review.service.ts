import { Injectable } from "@nestjs/common";

import { InferenceService } from "@codebase/inference";

import { validationResultSchema } from "../../../prompt/prompt.constants";
import { PromptService } from "../../../prompt/prompt.service";
import { describeGrammar } from "../../../prompt/prompt.utilities";

import type { PromptGrammar } from "../../../prompt/prompt.types";
import type {
  CandidateReview,
  ValidationCriterion,
  Verdict,
} from "../../affirmation-graph.types";
import type { CandidateReviewRequest } from "./candidate-review.types";

/** Has both validators judge one written affirmation against its grammar and subject. */
@Injectable()
export class CandidateReviewService {
  // 🏗 Dependency Injection

  constructor(
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A rejection as the state keeps it: `[grammar] 'text': reason`. */
  private describeValidationFailure(
    grammar: PromptGrammar,
    text: string,
    reason: null | string | undefined,
  ): string {
    return `[${describeGrammar(grammar).name}] '${text}': ${reason ?? "no reason given"}`;
  }

  /** Asks the validator tier whether one affirmation meets one criterion. */
  private async validate(
    criterion: ValidationCriterion,
    request: CandidateReviewRequest,
  ): Promise<Verdict> {
    const messages =
      criterion === "grammar"
        ? this.prompts.affirmationsValidateAffirmation({
            affirmationText: request.text,
            grammar: request.grammar,
          })
        : this.prompts.affirmationsValidateAffirmationSubject({
            affirmationText: request.text,
            document: request.document,
            subject: request.subject,
          });
    const result = await this.inference.generateStructured(
      "validator",
      validationResultSchema,
      { input: messages, signal: request.signal },
    );

    return {
      call: {
        answer: JSON.stringify(result.output),
        messages,
        stage:
          criterion === "grammar" ? "validate_grammar" : "validate_subject",
        tier: "validator",
        usage: result.usage,
      },
      reason: result.output.reason,
      usage: result.usage,
      valid: result.output.valid,
    };
  }

  // 🌎 Public Methods

  /** Has both validators judge one written affirmation. */
  async reviewCandidate(
    request: CandidateReviewRequest,
  ): Promise<CandidateReview> {
    const grammarVerdict = await this.validate("grammar", request);
    const subjectVerdict = await this.validate("subject", request);
    const verdicts = [grammarVerdict, subjectVerdict];

    return {
      calls: verdicts.map((verdict) => verdict.call),
      failures: verdicts
        .filter((verdict) => !verdict.valid)
        .map((verdict) =>
          this.describeValidationFailure(
            request.grammar,
            request.text,
            verdict.reason,
          ),
        ),
      review: {
        attempt: request.attempt,
        grammar: {
          reason: grammarVerdict.reason ?? null,
          valid: grammarVerdict.valid,
        },
        grammarId: request.grammar.id,
        passed: grammarVerdict.valid && subjectVerdict.valid,
        subject: {
          reason: subjectVerdict.reason ?? null,
          valid: subjectVerdict.valid,
        },
        text: request.text,
      },
      usages: verdicts.map((verdict) => verdict.usage),
    };
  }
}
