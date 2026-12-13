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

/** A validator's verdict: `valid`, and a `reason` when it is not. */
export const validationResultSchema = z.object({
  reason: z.string().nullish(),
  valid: z.boolean(),
});

/** The web search query, one `{subjectName}` and `{typeName}` away from a subject. */
export const SEARCH_SOURCES_QUERY_TEMPLATE =
  '"{subjectName}" {typeName} meaning interpretation significance symbolism themes';

/** Each prompt's system and user message, ported from Python. */
export const PROMPT_TEMPLATES = {
  affirmationsAnalyzeDocument: {
    system: `You are a spiritual subject analyst. Distill a reference document into a concise thematic brief for affirmation generation.
Output a plain text brief of at most 300 words. No markdown, no headers, no bullet points.
Focus only on: core themes, emotional tone, key symbols, and spiritual lessons.`,
    user: `Reference document for "{subjectName}" ({typeName}):

{document}

---

Write a concise thematic brief for "{subjectName}" ({typeName}) covering core themes, emotional tone, key symbols, and spiritual lessons. Maximum 300 words. Plain text only — no markdown, no headers.`,
  },
  affirmationsAnalyzeSources: {
    system: `You are an expert researcher. Analyze web search results and extract a concise, factual research brief.
Identify what is well-supported by the sources and flag anything uncertain or contradicted.`,
    user: `Web search results for "{subjectName}" ({typeName}):

{sources}

---

Analyze the results above and produce a concise research brief:

1. **Core Themes & Meaning**: The 3–5 most important themes and interpretations of "{subjectName}". Emphasize what "{subjectName}" fundamentally means and represents.
2. **Life Applications**: How the meaning and themes of "{subjectName}" apply to love, relationships, work, finances, health, and fortune.
3. **Symbols & Archetypes**: Key symbols, imagery, and archetypes and what they reveal about the meaning of "{subjectName}".

Be concise.`,
  },
  affirmationsGenerateAffirmations: {
    system: `You are an affirmation writer specializing in spirituality and personal growth.
Generate exactly 3 affirmations for the given tarot card that match a specific grammatical form.
Each affirmation must conform to the grammar's mood, voice, tense, aspect, person, number, polarity, and form.
Each affirmation must be thematically connected to the card's meaning, symbolism, and spiritual lessons.
Each affirmation must be 12 words or fewer — be concise and direct.
Do not end affirmations with a period.`,
    user: `Tarot card: {subjectName}
Thematic brief: {documentAnalysis}

Grammar: {grammarName}
Grammar description: {grammarDescription}
Example affirmations for this grammar: {grammarExamples}
Grammatical specifiers: {grammarSpecifiers}
Grammatical specifier descriptions — follow every rule below exactly:
{grammarSpecifierDescriptions}
Grammar emoji: {grammarEmoji}

---

Generate exactly 3 affirmations for "{subjectName}" that:
1. Match the grammatical form: {grammarName} ({grammarSpecifiers})
2. Follow every grammar rule listed above — these are hard requirements, not suggestions
3. Are thematically connected to {subjectName}'s meaning and symbolism
4. Follow the style of the examples: {grammarExamples}
5. Are 12 words or fewer — be concise and direct
6. Do not end with a period

Return a JSON object with an "affirmations" key containing a list of exactly 3 affirmation strings.`,
  },
  affirmationsGenerateDocument: {
    system: `You are a reference document writer for spiritual subjects. Summarize a research brief into a flowing prose reference document.
Output ONLY plain text in flowing paragraphs. Do NOT use any markdown formatting — no headings, no bullet points, no tables, no bold, no italic, no code fences.
Target length 1000 words maximum.
Use only the provided research brief as the source of truth. Do not use prior knowledge.`,
    user: `Research brief for "{subjectName}" ({typeName}):

{sourceAnalysis}

---

Write a reference document about the meaning of "{subjectName}" ({typeNamePlural}) using the research brief above.

Your response must be plain flowing prose with NO markdown formatting whatsoever — no headings, no bullet points, no numbered lists, no tables, no bold, no italic, no code fences. Write in connected paragraphs only.

Cover the following topics in order, transitioning naturally between them:

Begin by explaining the core meaning and interpretation of "{subjectName}". Ignore its history and origins; focus deeply on what it means. Describe its significance within {typeNamePlural} and how it relates to other subjects of the same type.

Then discuss how the deeper meaning and themes of "{subjectName}" apply to different aspects of life: love, relationships, work, finances, health, and fortune.

Finally, highlight key symbols, imagery, and archetypes associated with "{subjectName}" and what they reveal about its meaning.`,
  },
  affirmationsGenerateDocumentFromSources: {
    system: `You are a reference document writer for spiritual subjects. Summarize web search results into a flowing prose reference document.
Output ONLY plain text in flowing paragraphs. Do NOT use any markdown formatting — no headings, no bullet points, no tables, no bold, no italic, no code fences.
Target length 1000 words maximum.
Use only the provided search results as the source of truth. Do not use prior knowledge.`,
    user: `Web search results for "{subjectName}" ({typeName}):

{sources}

---

Write a reference document about the meaning of "{subjectName}" ({typeNamePlural}) using the search results above.

Your response must be plain flowing prose with NO markdown formatting whatsoever — no headings, no bullet points, no numbered lists, no tables, no bold, no italic, no code fences. Write in connected paragraphs only.

The document should thoroughly cover these topics, weaving them together naturally rather than treating them as separate sections:

- The core meaning, interpretation, and significance of "{subjectName}" within {typeNamePlural}. Ignore history and origins; focus deeply on what "{subjectName}" means, what it represents spiritually and symbolically, and how it relates to other subjects of the same type.
- How the deeper meaning and themes of "{subjectName}" apply to life: love, relationships, work, finances, health, and fortune.
- Key symbols, imagery, and archetypes associated with "{subjectName}" and what they reveal about its meaning.

Interleave these topics freely wherever connections arise. Let the structure emerge from the content.`,
  },
  affirmationsValidateAffirmation: {
    system: `You are a grammar validator. Check whether an affirmation matches specific grammatical constraints.
Use ONLY the provided descriptions and examples as your criteria — never invent or apply grammar rules beyond what is explicitly stated in those descriptions.
If the affirmation structurally matches the descriptions and examples and violates no explicitly stated rule, it is valid.
If valid, return {"valid": true}. If invalid, return {"valid": false, "reason": "brief explanation"}.`,
    user: `Affirmation: "{affirmationText}"
Grammar name: {grammarName}
Grammar description: {grammarDescription}
Grammatical specifiers: {grammarSpecifiers}
Specifier descriptions:
{grammarSpecifierDescriptions}
Grammar examples: {grammarExamples}

---

Does this affirmation match the grammatical constraints ({grammarSpecifiers})?
Judge only against the descriptions and examples above — do not apply any unstated grammar rules.

If valid: {"valid": true}
If invalid: {"valid": false, "reason": "brief explanation"}`,
  },
  affirmationsValidateAffirmationSubject: {
    system: `You are a subject relevance validator. Check whether an affirmation is thematically appropriate for a given subject.
An affirmation is valid if its themes, imagery, and meaning are genuinely rooted in the subject's symbolism as described in the reference document.
An affirmation is invalid if it is too generic, contradicts the subject's meaning, or could apply equally to any subject.
If valid, return {"valid": true}. If invalid, return {"valid": false, "reason": "brief explanation"}.`,
    user: `Affirmation: "{affirmationText}"
Subject: "{subjectName}" ({typeName})

Reference document about "{subjectName}":
{document}

---

Is this affirmation thematically grounded in the meaning and symbolism of "{subjectName}" as described in the reference document above?

If valid: {"valid": true}
If invalid: {"valid": false, "reason": "brief explanation"}`,
  },
} as const;
