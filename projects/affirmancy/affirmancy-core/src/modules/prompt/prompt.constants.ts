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
  affirmationsAssignFacets: {
    system: `You are a spiritual subject analyst. Match the facets of a subject to grammars, so that affirmations written from them read naturally and each says something different.
Give every grammar exactly {facetsPerGrammar} facets. Each facet must be one that reads naturally in that grammar's form: its mood, voice, person, tense and polarity.
Spread the facets evenly: every facet is used before any facet is used twice. A facet that goes to two grammars must go to grammars far apart in form, so the two affirmations cannot read as paraphrases of each other.
Grammars and facets are numbered from 1. Return a JSON object with an "assignments" key: a list with one object per grammar, each with "grammarLabel" (the grammar's number) and "facetLabels" (the numbers of its {facetsPerGrammar} facets). Use numbers only.`,
    user: `Grammars for "{subjectName}" ({typeName}):

{grammars}

---

Facets of "{subjectName}" ({typeName}):

{facets}

---

Assign exactly {facetsPerGrammar} facets to each grammar. Choose facets that read naturally in the grammar's form, use every facet before any facet is used twice, and when a facet is used twice give it to grammars far apart in form.

Return a JSON object with an "assignments" key, as the system message describes.`,
  },
  affirmationsGenerateAffirmations: {
    system: `You are an affirmation writer specializing in spirituality and personal growth.
Generate exactly {affirmationCount} affirmations for the given tarot card that match a specific grammatical form.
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

Generate exactly {affirmationCount} affirmations for "{subjectName}" that:
1. Match the grammatical form: {grammarName} ({grammarSpecifiers})
2. Follow every grammar rule listed above — these are hard requirements, not suggestions
3. Are thematically connected to {subjectName}'s meaning and symbolism
4. Follow the style of the examples: {grammarExamples}
5. Are 12 words or fewer — be concise and direct
6. Do not end with a period

Write one affirmation for each facet below, in the order listed: the first affirmation draws on the first facet, the second on the second, and so on. Use vocabulary specific to each facet's imagery and lesson, and do not reuse another facet's imagery.
When a facet lists affirmations already written from it, say something they do not: another side of that image or lesson. Do not reuse their wording or restate their message.

Facets:
{facets}

Return a JSON object with an "affirmations" key containing a list of exactly {affirmationCount} affirmation strings.`,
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
  affirmationsJudgeDistinctness: {
    system: `You are a distinctness judge. Find affirmations that say the same thing in different words: paraphrases.
Two affirmations clash only when either could replace the other with nothing lost: the same image and the same lesson. Affirmations that share a theme, an archetype, a symbol or a key word, but each add their own image or lesson, do not clash. An affirmation's planned facet, when it has one, is shown as "(facet: ...)" after its number; affirmations written for different facets clash only when they are true paraphrases.
Most sets of affirmations about one subject have few or no clashes. A group of more than three affirmations is almost always a shared theme, not a clash, so look again before returning one.
For each group, name the most vivid affirmation as the keeper; the others are the ones to reword.
Return a JSON object with a "groups" key: a list of objects, each with "affirmationLabels" (the numbers of the group's affirmations), "keeperLabel" (the keeper's number, one of those numbers) and "reason" (a brief explanation). Return {"groups": []} when nothing clashes.`,
    user: `Affirmations for "{subjectName}" ({typeName}):

{affirmations}

---

Which of these affirmations clash? Group only the ones that are paraphrases of each other, where either could replace the other with nothing lost, and name the most vivid affirmation of each group as its keeper. Affirmations that share only a theme, a symbol or a key word do not clash, and most sets have few or no clashes.

Return a JSON object with a "groups" key, as the system message describes.`,
  },
  affirmationsRewriteAffirmation: {
    system: `You are an affirmation writer specializing in spirituality and personal growth.
You rewrite one affirmation that repeats another in the same set, so that every affirmation carries a distinct core message.
The rewrite must match the grammar's mood, voice, tense, aspect, person, number, polarity, and form, and stay thematically connected to the subject's meaning and symbolism.
Write from the facet the request assigns, so the set covers the subject evenly.
The rewrite must be 12 words or fewer and must not end with a period.
Return a JSON object with an "affirmation" key containing the rewritten affirmation and a "facetName" key naming the facet it draws on, exactly as listed.`,
    user: `Subject: "{subjectName}" ({typeName})
Thematic brief: {documentAnalysis}

Grammar: {grammarName}
Grammar description: {grammarDescription}
Example affirmations for this grammar: {grammarExamples}
Grammatical specifiers: {grammarSpecifiers}
Grammatical specifier descriptions — follow every rule below exactly:
{grammarSpecifierDescriptions}
Grammar emoji: {grammarEmoji}

---

Rewrite this affirmation so that it carries a core message no other affirmation in the set carries:
"{replacing}"

Facets:
{facets}

Facet usage so far:
{facetUsage}

{facetDirection}

Every current affirmation, including the one being rewritten:
{affirmations}

Do not reuse the wording of these affirmations:
{avoid}

Return a JSON object with an "affirmation" key containing the rewritten affirmation and a "facetName" key naming the facet it draws on, exactly as listed.`,
  },
  affirmationsValidateAffirmation: {
    system: `You are a grammar validator. Check whether an affirmation matches specific grammatical constraints.
Use ONLY the provided descriptions and examples as your criteria — never invent or apply grammar rules beyond what is explicitly stated in those descriptions.
If the affirmation structurally matches the descriptions and examples and violates no explicitly stated rule, it is valid.
Explain briefly, then give the verdict your explanation supports: return {"reason": "brief explanation", "valid": true} or {"reason": "brief explanation", "valid": false}.`,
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

If valid: {"reason": "brief explanation", "valid": true}
If invalid: {"reason": "brief explanation of what is wrong", "valid": false}`,
  },
  affirmationsValidateAffirmationSubject: {
    system: `You are a subject relevance validator. Check whether an affirmation is thematically appropriate for a given subject.
An affirmation is valid if its themes, imagery, and meaning are genuinely rooted in the subject's symbolism as described in the reference document.
An affirmation is invalid if it is too generic, contradicts the subject's meaning, or could apply equally to any subject.
Explain briefly, then give the verdict your explanation supports: return {"reason": "brief explanation", "valid": true} or {"reason": "brief explanation", "valid": false}.`,
    user: `Affirmation: "{affirmationText}"
Subject: "{subjectName}" ({typeName})

Reference document about "{subjectName}":
{document}

---

Is this affirmation thematically grounded in the meaning and symbolism of "{subjectName}" as described in the reference document above?

If valid: {"reason": "brief explanation", "valid": true}
If invalid: {"reason": "brief explanation of what is wrong", "valid": false}`,
  },
  affirmationsWriteFacets: {
    system: `You are a spiritual subject analyst. Plan the facets of a subject that affirmations can draw on.
Each facet is a distinct image, lesson or tension of the subject, taken from the thematic brief: an image or idea the brief names, never one you add. When the images run out, take another lesson or tension from one the brief names instead of inventing an image.
Return a JSON object with a "facets" key: a list of objects, each with "name", "imagery" and "lesson" strings.`,
    user: `Thematic brief for "{subjectName}" ({typeName}):

{documentAnalysis}

---

List at least {minimumFacets} and at most {affirmationsWanted} facets of "{subjectName}" ({typeName}). Each must be a distinct image, lesson or tension of the subject that the brief above names, not a repeat of another facet. Never invent an image, scene or object the brief does not mention. Two facets may share an image only when their lessons say different things. Give each a short "name" no other facet has, its "imagery" and its "lesson".

Return a JSON object with a "facets" key containing the list.`,
  },
} as const;
