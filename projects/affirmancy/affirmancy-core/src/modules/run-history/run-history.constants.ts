import { z } from "zod";

import {
  RUN_APPLICATION,
  RUN_KINDS,
} from "../research-graph/research-graph.constants";

// ♟️ Constants

/** The state channel that holds each model call, whose growth shows what each step asked. */
export const MODEL_CALLS_CHANNEL = "modelCalls";

/** What the metadata of an affirmancy run holds. */
export const runMetadataSchema = z.object({
  application: z.literal(RUN_APPLICATION),
  categorySlug: z.string(),
  kind: z.enum(RUN_KINDS),
  subjectId: z.string(),
  subjectSlug: z.string(),
});

const tokenUsageSchema = z.object({
  inputTokens: z.number(),
  outputTokens: z.number(),
  totalTokens: z.number(),
});

const verdictSchema = z.object({
  reason: z.string().nullable(),
  valid: z.boolean(),
});

const axisValueSchema = z
  .object({ description: z.string(), name: z.string() })
  .nullish();

/** One model call as the graph state keeps it. */
export const modelCallSchema = z.object({
  answer: z.string(),
  messages: z.array(
    z.object({ content: z.string(), role: z.enum(["system", "user"]) }),
  ),
  stage: z.string(),
  tier: z.string(),
  usage: tokenUsageSchema,
});

/** The parts of a run's final state a viewer shows; each is absent until its step ran. */
export const runStateSchema = z.object({
  combinations: z
    .array(
      z.object({
        aspect: axisValueSchema,
        deixis: axisValueSchema,
        description: z.string(),
        emoji: z.string(),
        examples: z.array(z.string()),
        form: axisValueSchema,
        id: z.string(),
        mood: axisValueSchema,
        number: axisValueSchema,
        person: axisValueSchema,
        polarity: axisValueSchema,
        tense: axisValueSchema,
        voice: axisValueSchema,
      }),
    )
    .optional(),
  document: z.string().optional(),
  documentAnalysis: z.string().optional(),
  outcomes: z
    .array(
      z.object({
        attempts: z.number(),
        combinationId: z.string(),
        exhausted: z.boolean(),
        keptCount: z.number(),
        rejectedCount: z.number(),
      }),
    )
    .optional(),
  reviews: z
    .array(
      z.object({
        attempt: z.number(),
        combinationId: z.string(),
        grammar: verdictSchema,
        passed: z.boolean(),
        subject: verdictSchema,
        text: z.string(),
      }),
    )
    .optional(),
  sourceAnalysis: z.string().optional(),
  sources: z.string().optional(),
  tokenUsage: tokenUsageSchema.optional(),
  validationFailures: z.array(z.string()).optional(),
});

/** No affirmancy run has the thread id asked for. */
export class RunNotFoundError extends Error {
  constructor(threadId: string) {
    super(`No run has the thread id ${threadId}`);
    this.name = "RunNotFoundError";
  }
}
