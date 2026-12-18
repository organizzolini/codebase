import { DailyQuotaExhaustedError } from "@codebase/inference";

import { NO_USAGE } from "../../src/modules/model/model.constants";
import { DeterministicModelService } from "../../src/modules/model/modules/deterministic-model/deterministic-model.service";

import type { ModelResult } from "../../src/modules/model/model.types";
import type { InferenceTier } from "@codebase/inference";
import type { z } from "zod";

/** The candidate headings in a prompt: its number and its form. */
export const CANDIDATE_TAG = /<candidate n="(\d+)">\n(.*)\n/gu;

/**
 * A writer that answers from the prompt it is sent, one definition per
 * candidate it finds. These replies are synthetic, written for the test:
 * none was captured from a hosted model.
 */
export class DraftingModel extends DeterministicModelService {
  /** Forms the reply leaves out. */
  omitted = new Set<string>();

  /** The prompts it was sent, in order. */
  prompts: string[] = [];

  /** Requests it answers before the daily quota is spent, or none. */
  quotaAfter: number | undefined;

  /** Raw replies by form, in place of the usual definition. */
  raw: Record<string, unknown> = {};

  /** Answers each candidate in the prompt, or throws the quota error once spent. */
  override async generateStructured<Output extends Record<string, unknown>>(
    _tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    // A real call is asynchronous, so the replay yields before it answers.
    await Promise.resolve();

    if (
      this.quotaAfter !== undefined &&
      this.prompts.length >= this.quotaAfter
    ) {
      throw new DailyQuotaExhaustedError(1000);
    }

    this.prompts.push(prompt);

    const definitions = [...prompt.matchAll(CANDIDATE_TAG)]
      .map((tag) => ({ form: tag[2] ?? "", number: Number(tag[1]) }))
      .filter(({ form }) => !this.omitted.has(form))
      .map(({ form, number }) => ({
        candidate: number,
        definition: this.raw[form] ?? `Describes what ${form} would be.`,
      }));

    return {
      output: schema.parse({ definitions }),
      usage: NO_USAGE,
    };
  }
}
