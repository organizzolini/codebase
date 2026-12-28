import { z } from "zod";

import {
  THREAD_APPLICATION,
  THREAD_KIND,
} from "../research-graph/research-graph.constants";

// 🔐 Private Constants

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
  .object({ name: z.string(), note: z.string() })
  .nullish();

// 🔑 Public Constants

/** State channel holding each model call. */
export const MODEL_CALLS_CHANNEL = "modelCalls";

/** What the metadata of an affirmancy thread holds. */
export const threadMetadataSchema = z.object({
  application: z.literal(THREAD_APPLICATION),
  kind: z.literal(THREAD_KIND),
  subjectId: z.string(),
  subjectSlug: z.string(),
  subjectType: z.string(),
});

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

/** The parts of a thread's final state a viewer shows. */
export const threadStateSchema = z.object({
  document: z.string().optional(),
  documentAnalysis: z.string().optional(),
  grammars: z
    .array(
      z.object({
        aspect: axisValueSchema,
        deixis: axisValueSchema,
        emoji: z.string(),
        examples: z.array(z.string()),
        form: axisValueSchema,
        id: z.string(),
        mood: axisValueSchema,
        name: z.string(),
        note: z.string(),
        number: axisValueSchema,
        person: axisValueSchema,
        polarity: axisValueSchema,
        tense: axisValueSchema,
        voice: axisValueSchema,
      }),
    )
    .optional(),
  outcomes: z
    .array(
      z.object({
        attempts: z.number(),
        exhausted: z.boolean(),
        grammarId: z.string(),
        keptCount: z.number(),
        rejectedCount: z.number(),
      }),
    )
    .optional(),
  reviews: z
    .array(
      z.object({
        attempt: z.number(),
        grammar: verdictSchema,
        grammarId: z.string(),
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
