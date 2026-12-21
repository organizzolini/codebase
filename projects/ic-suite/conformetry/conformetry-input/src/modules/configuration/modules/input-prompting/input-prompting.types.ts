// 🏷️ Types

import type { PromptObject } from "prompts";

/** Signature used to invoke interactive prompts, injectable for testing. */
export type PromptRunner = <PromptName extends string>(
  promptRequest: PromptObject<PromptName> | PromptObject<PromptName>[],
) => Promise<Record<PromptName, unknown>>;

/** A template a picker offers: its name and description only. */
export interface TemplateChoice {
  readonly description?: string | undefined;
  readonly name: string;
}
