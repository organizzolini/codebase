import { z } from "zod";

import type { PromptGrammarAxis } from "./prompt.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** A `{name}` slot in a prompt template. */
export const PLACEHOLDER = /\{(?<name>[A-Za-z]+)\}/gu;

/** The order a grammar lists its axis values in. */
export const GRAMMAR_SPECIFIER_ORDER: readonly PromptGrammarAxis[] = [
  "form",
  "mood",
  "voice",
  "tense",
  "aspect",
  "person",
  "number",
  "deixis",
  "polarity",
];

/** The order the specifier rules are listed in; person and number follow. */
export const GRAMMAR_RULE_ORDER: readonly PromptGrammarAxis[] = [
  "form",
  "mood",
  "voice",
  "polarity",
  "aspect",
  "tense",
];

/** The rule a first person singular subject adds, word for word. */
export const FIRST_PERSON_SINGULAR_RULE =
  "Subject is 'I' (first-person singular). " +
  "IMPORTANT: In English, the first-person singular present tense uses the bare stem — " +
  "'I accept', 'I trust', 'I allow', 'I guard', 'I choose', 'I connect', 'I possess' are all correctly " +
  "conjugated finite verbs in present simple. Do NOT reject them for being 'base form' or 'unconjugated' — " +
  "they ARE correctly conjugated.";

/** The rule a first person plural subject adds. */
export const FIRST_PERSON_PLURAL_RULE =
  "Subject is 'we' (first person plural).";

/** One generated affirmation, the unit that is stored and validated. */
export const affirmationSchema = z.object({
  text: z.string(),
});

/** What the model returns for one grammar: the affirmations, minus trailing periods. */
export const generatedAffirmationsSchema = z.object({
  affirmations: z
    .array(z.string())
    .transform((texts) => texts.map((text) => text.replace(/\.+$/u, ""))),
});

/** The facet writer's answer: one or more facets, each named and described. */
export const writtenFacetsSchema = z.object({
  facets: z
    .array(
      z.object({
        imagery: z.string(),
        lesson: z.string(),
        name: z.string(),
      }),
    )
    .min(1),
});

/** The facet matcher's answer: facet numbers per grammar number. */
export const facetAssignmentSchema = z.object({
  assignments: z.array(
    z.object({
      facetLabels: z.array(z.number().int()),
      grammarLabel: z.number().int(),
    }),
  ),
});

/** A rewritten affirmation and the facet it draws on. */
export const rewrittenAffirmationSchema = z.object({
  affirmation: z.string(),
  facetName: z.string(),
});

/** A validator's verdict, its reason first so the verdict follows from it. */
export const validationResultSchema = z.object({
  reason: z.string().min(1),
  valid: z.boolean(),
});

/** The judge's clashing groups, by affirmation number. */
export const distinctnessVerdictSchema = z.object({
  groups: z.array(
    z.object({
      affirmationLabels: z.array(z.number().int()),
      keeperLabel: z.number().int(),
      reason: z.string(),
    }),
  ),
});
