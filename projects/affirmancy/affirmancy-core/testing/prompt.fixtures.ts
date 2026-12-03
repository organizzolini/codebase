// Generated from the Python `prompts.py` and `grammars.py` with langchain-core: the
// oracle for every expected string below. Do not edit by hand.

import type {
  PromptGrammar,
  PromptSubject,
} from "../src/modules/prompt/prompt.types";

export const GRAMMAR_INPUTS = {
  firstPlural: {
    aspect: {
      name: `Simple`,
      note: `Express the action plainly without specifying duration or extent over time.`,
    },
    deixis: null,
    emoji: `🤝`,
    examples: [
      `We are {adjective} together...`,
      `We {verb} each other...`,
      `We {verb} {noun}...`,
      `We {verb} our {noun} with {noun}...`,
      `We are {adjective} in our {noun}...`,
      `We {verb} as one in {noun}...`,
    ],
    form: {
      name: `Finite`,
      note: `Use a fully conjugated (finite) verb that agrees with its subject.`,
    },
    mood: {
      name: `Indicative`,
      note: `The default, unmarked mood in English — identified by the absence of any epistemic or deontic modal marker. Morphologically realized by a fully conjugated finite verb (present or past) asserting a proposition directly, with no 'would', 'might', 'if I were', or similar irrealis marker present.`,
    },
    name: `First Person Plural Present Simple Active Indicative`,
    note: `Affirms shared strength and collective identity — embracing connection and belonging with others.`,
    number: {
      name: `Plural`,
      note: `Subject is grammatically plural. Morphologically realized through subject-verb agreement: plural subjects take the bare uninflected stem ('we trust', 'they carry', 'we are'). Plural pronouns: we, they; or any plural noun phrase (the roots, the branches).`,
    },
    person: {
      name: `First`,
      note: `Subject is first-person. In English realized by the first-person pronouns 'I' (singular) or 'we' (plural) as the grammatical subject. The verb must agree with this subject ('I am/trust/carry', 'we are/trust/carry'). IMPORTANT: First-person singular present tense uses the bare (uninflected) verb form — 'I understand', 'I perceive', 'I embody', 'I express', 'I command' are ALL correctly conjugated.`,
    },
    polarity: null,
    tense: {
      name: `Present`,
      note: `Morphologically realized by the present simple form: first/second/plural person uses the bare stem (I trust, you carry, we grow); third-person singular adds -s (she flows, it knows, he carries). The be-verb present forms are 'am/is/are'. No progressive (-ing) or past (-ed) marking is used.`,
    },
    voice: {
      name: `Active`,
      note: `Use ACTIVE voice: the subject ('I'/'we') performs the action.`,
    },
  } satisfies PromptGrammar,
  firstSingular: {
    aspect: {
      name: `Simple`,
      note: `Express the action plainly without specifying duration or extent over time.`,
    },
    deixis: null,
    emoji: `✅`,
    examples: [
      `I was {adjective}...`,
      `I {verb-past}...`,
      `I {verb-past} {noun}...`,
      `I {verb-past} my {noun} with {noun}...`,
      `I {verb-past} through {noun}...`,
      `I {verb-past} {adjective} {noun}...`,
    ],
    form: {
      name: `Finite`,
      note: `Use a fully conjugated (finite) verb that agrees with its subject.`,
    },
    mood: {
      name: `Indicative`,
      note: `The default, unmarked mood in English — identified by the absence of any epistemic or deontic modal marker. Morphologically realized by a fully conjugated finite verb (present or past) asserting a proposition directly, with no 'would', 'might', 'if I were', or similar irrealis marker present.`,
    },
    name: `First Person Singular Past Simple Active Indicative`,
    note: `Grounds the affirmation in a completed past action or state — celebrating past strength and achievement.`,
    number: {
      name: `Singular`,
      note: `Subject is grammatically singular. Morphologically realized through subject-verb agreement: first-person singular 'I' takes 'am/was' (be-verb) or bare stem ('I trust'); third-person singular takes -s inflection on the verb ('he flows', 'she carries', 'it knows'). Singular pronouns: I, he, she, it; or any single noun phrase.`,
    },
    person: {
      name: `First`,
      note: `Subject is first-person. In English realized by the first-person pronouns 'I' (singular) or 'we' (plural) as the grammatical subject. The verb must agree with this subject ('I am/trust/carry', 'we are/trust/carry'). IMPORTANT: First-person singular present tense uses the bare (uninflected) verb form — 'I understand', 'I perceive', 'I embody', 'I express', 'I command' are ALL correctly conjugated.`,
    },
    polarity: null,
    tense: {
      name: `Past`,
      note: `Morphologically realized by the simple past form of the verb: regular verbs add -ed (walked, trusted, loved); irregular verbs use their distinct past forms (was, went, saw, knew, felt, grew, etc.). No temporal adverb is required; the past-tense form alone carries the tense.`,
    },
    voice: {
      name: `Active`,
      note: `Use ACTIVE voice: the subject ('I'/'we') performs the action.`,
    },
  } satisfies PromptGrammar,
  firstWithoutNumber: {
    aspect: {
      name: `Simple`,
      note: `Express the action plainly without specifying duration or extent over time.`,
    },
    deixis: null,
    emoji: `✅`,
    examples: [
      `I was {adjective}...`,
      `I {verb-past}...`,
      `I {verb-past} {noun}...`,
      `I {verb-past} my {noun} with {noun}...`,
      `I {verb-past} through {noun}...`,
      `I {verb-past} {adjective} {noun}...`,
    ],
    form: {
      name: `Finite`,
      note: `Use a fully conjugated (finite) verb that agrees with its subject.`,
    },
    mood: {
      name: `Indicative`,
      note: `The default, unmarked mood in English — identified by the absence of any epistemic or deontic modal marker. Morphologically realized by a fully conjugated finite verb (present or past) asserting a proposition directly, with no 'would', 'might', 'if I were', or similar irrealis marker present.`,
    },
    name: `First Person Past Simple Active Indicative`,
    note: `Grounds the affirmation in a completed past action or state — celebrating past strength and achievement.`,
    number: null,
    person: {
      name: `First`,
      note: `Subject is first-person. In English realized by the first-person pronouns 'I' (singular) or 'we' (plural) as the grammatical subject. The verb must agree with this subject ('I am/trust/carry', 'we are/trust/carry'). IMPORTANT: First-person singular present tense uses the bare (uninflected) verb form — 'I understand', 'I perceive', 'I embody', 'I express', 'I command' are ALL correctly conjugated.`,
    },
    polarity: null,
    tense: {
      name: `Past`,
      note: `Morphologically realized by the simple past form of the verb: regular verbs add -ed (walked, trusted, loved); irregular verbs use their distinct past forms (was, went, saw, knew, felt, grew, etc.). No temporal adverb is required; the past-tense form alone carries the tense.`,
    },
    voice: {
      name: `Active`,
      note: `Use ACTIVE voice: the subject ('I'/'we') performs the action.`,
    },
  } satisfies PromptGrammar,
  second: {
    aspect: null,
    deixis: null,
    emoji: `❗`,
    examples: [
      `Be {adjective}`,
      `{Verb} your {noun}`,
      `Embrace your {adjective} {noun}`,
      `Know the {noun} within`,
      `Trust the {noun} of {noun}`,
      `{Verb} with {adjective} {noun}`,
    ],
    form: {
      name: `Finite`,
      note: `Use a fully conjugated (finite) verb that agrees with its subject.`,
    },
    mood: {
      name: `Imperative`,
      note: `Use the imperative mood: the main predicate is formed with the base (uninflected) form of the verb — identical to the infinitive without 'to' — with no explicit subject. The addressee ('you') is understood. CRITICAL: ANY sentence beginning with a base-form verb is a valid imperative — there are no restrictions on the verb itself or what follows it. 'Embrace', 'Know', 'Map', 'Honor', 'Manage', 'Share', 'Channel', 'Master', 'Release', 'Trust' are ALL valid imperative verbs. The sentence may optionally open with a single adverb before the main verb; the base verb form still drives the predicate. Multiple imperative verbs may be coordinated with 'and'. Subordinate clauses may use any voice, tense, or person — only the main predicate must be imperative. Do NOT use modal auxiliaries ('should', 'must') or an explicit subject.`,
    },
    name: `Second Person Singular Active Imperative`,
    note: `Commands the self or another to act — activating, direct, and rousing. Any base-form verb is valid.`,
    number: {
      name: `Singular`,
      note: `Subject is grammatically singular. Morphologically realized through subject-verb agreement: first-person singular 'I' takes 'am/was' (be-verb) or bare stem ('I trust'); third-person singular takes -s inflection on the verb ('he flows', 'she carries', 'it knows'). Singular pronouns: I, he, she, it; or any single noun phrase.`,
    },
    person: {
      name: `Second`,
      note: `Subject is second-person. In English realized by the pronoun 'you' as the overt grammatical subject, or as the implied addressee in imperative constructions where no subject is stated.`,
    },
    polarity: null,
    tense: null,
    voice: {
      name: `Active`,
      note: `Use ACTIVE voice: the subject ('I'/'we') performs the action.`,
    },
  } satisfies PromptGrammar,
  third: {
    aspect: {
      name: `Simple`,
      note: `Express the action plainly without specifying duration or extent over time.`,
    },
    deixis: null,
    emoji: `👤`,
    examples: [
      `They {verb} in their own {noun}...`,
      `She {verbs} her {noun}...`,
      `Wisdom {verbs} through {noun}...`,
      `The soul {verbs} with {adjective} {noun}...`,
      `Growth {verbs} {noun} into {noun}...`,
      `Energy {verbs} {adjective} {noun}...`,
    ],
    form: {
      name: `Finite`,
      note: `Use a fully conjugated (finite) verb that agrees with its subject.`,
    },
    mood: {
      name: `Indicative`,
      note: `The default, unmarked mood in English — identified by the absence of any epistemic or deontic modal marker. Morphologically realized by a fully conjugated finite verb (present or past) asserting a proposition directly, with no 'would', 'might', 'if I were', or similar irrealis marker present.`,
    },
    name: `Third Person Present Simple Active Indicative`,
    note: `Speaks a present truth about another entity — a person, force, or abstract concept — broadening perspective beyond the self.`,
    number: null,
    person: {
      name: `Third`,
      note: `CRITICAL: Do NOT use 'I'. The subject must be third-person — any entity the speaker refers to rather than addressing directly. Third-person subjects include third-person pronouns (he, she, it, they) and any noun phrase: a person, animal, place, concrete object, or abstract concept treated as the grammatical subject. Abstract and inanimate noun subjects — such as 'wisdom', 'energy', 'intuition', 'growth', 'the soul', 'the mind', 'the light' — are fully VALID third-person singular subjects. Never start the sentence with 'I'. IMPORTANT subject-verb agreement: a grammatically singular subject (any pronoun 'he/she/it' or any single noun phrase, whether concrete or abstract) takes the third-person singular verb form, inflected with -s/-es. A grammatically plural subject takes the base (uninflected) verb form.`,
    },
    polarity: null,
    tense: {
      name: `Present`,
      note: `Morphologically realized by the present simple form: first/second/plural person uses the bare stem (I trust, you carry, we grow); third-person singular adds -s (she flows, it knows, he carries). The be-verb present forms are 'am/is/are'. No progressive (-ing) or past (-ed) marking is used.`,
    },
    voice: {
      name: `Active`,
      note: `Use ACTIVE voice: the subject ('I'/'we') performs the action.`,
    },
  } satisfies PromptGrammar,
  unspecifiedPerson: {
    aspect: {
      name: `Simple`,
      note: `Express the action plainly without specifying duration or extent over time.`,
    },
    deixis: null,
    emoji: `♾️`,
    examples: [
      `To {verb}...`,
      `To {verb} {adverb}...`,
      `To {verb} without {noun}...`,
      `To {verb} with {adjective} {noun}...`,
      `To {verb} each {noun} fully...`,
      `To be {adjective} is to {verb}...`,
    ],
    form: {
      name: `Infinitive`,
      note: `Start with the base infinitive: 'To [verb]...' — no subject or conjugation. Objects, complements, and prepositional phrases after 'To [verb]' are all allowed — 'To acknowledge support without doubt' and 'To create a nurturing space with care' are both VALID. The only requirement is that the sentence begins with 'To [infinitive verb]'.`,
    },
    mood: null,
    name: `Simple Active Infinitive`,
    note: `Names a purpose or aspiration in its purest infinitive form — to be, to do, to become.`,
    number: null,
    person: null,
    polarity: null,
    tense: null,
    voice: {
      name: `Active`,
      note: `Use ACTIVE voice: the subject ('I'/'we') performs the action.`,
    },
  } satisfies PromptGrammar,
} as const;

export const GRAMMAR_EXPECTATIONS = {
  firstPlural: {
    examples: `We are {adjective} together...; We {verb} each other...; We {verb} {noun}...; We {verb} our {noun} with {noun}...; We are {adjective} in our {noun}...; We {verb} as one in {noun}...`,
    name: `🤝 First Person Plural Present Simple Active Indicative`,
    specifierDescriptions: `- Use a fully conjugated (finite) verb that agrees with its subject.
- The default, unmarked mood in English — identified by the absence of any epistemic or deontic modal marker. Morphologically realized by a fully conjugated finite verb (present or past) asserting a proposition directly, with no 'would', 'might', 'if I were', or similar irrealis marker present.
- Use ACTIVE voice: the subject ('I'/'we') performs the action.
- Express the action plainly without specifying duration or extent over time.
- Morphologically realized by the present simple form: first/second/plural person uses the bare stem (I trust, you carry, we grow); third-person singular adds -s (she flows, it knows, he carries). The be-verb present forms are 'am/is/are'. No progressive (-ing) or past (-ed) marking is used.
- Subject is 'we' (first person plural).`,
    specifiers: [
      `FINITE`,
      `INDICATIVE`,
      `ACTIVE`,
      `PRESENT`,
      `SIMPLE`,
      `FIRST`,
      `PLURAL`,
    ],
  },
  firstSingular: {
    examples: `I was {adjective}...; I {verb-past}...; I {verb-past} {noun}...; I {verb-past} my {noun} with {noun}...; I {verb-past} through {noun}...; I {verb-past} {adjective} {noun}...`,
    name: `✅ First Person Singular Past Simple Active Indicative`,
    specifierDescriptions: `- Use a fully conjugated (finite) verb that agrees with its subject.
- The default, unmarked mood in English — identified by the absence of any epistemic or deontic modal marker. Morphologically realized by a fully conjugated finite verb (present or past) asserting a proposition directly, with no 'would', 'might', 'if I were', or similar irrealis marker present.
- Use ACTIVE voice: the subject ('I'/'we') performs the action.
- Express the action plainly without specifying duration or extent over time.
- Morphologically realized by the simple past form of the verb: regular verbs add -ed (walked, trusted, loved); irregular verbs use their distinct past forms (was, went, saw, knew, felt, grew, etc.). No temporal adverb is required; the past-tense form alone carries the tense.
- Subject is 'I' (first-person singular). IMPORTANT: In English, the first-person singular present tense uses the bare stem — 'I accept', 'I trust', 'I allow', 'I guard', 'I choose', 'I connect', 'I possess' are all correctly conjugated finite verbs in present simple. Do NOT reject them for being 'base form' or 'unconjugated' — they ARE correctly conjugated.`,
    specifiers: [
      `FINITE`,
      `INDICATIVE`,
      `ACTIVE`,
      `PAST`,
      `SIMPLE`,
      `FIRST`,
      `SINGULAR`,
    ],
  },
  firstWithoutNumber: {
    examples: `I was {adjective}...; I {verb-past}...; I {verb-past} {noun}...; I {verb-past} my {noun} with {noun}...; I {verb-past} through {noun}...; I {verb-past} {adjective} {noun}...`,
    name: `✅ First Person Past Simple Active Indicative`,
    specifierDescriptions: `- Use a fully conjugated (finite) verb that agrees with its subject.
- The default, unmarked mood in English — identified by the absence of any epistemic or deontic modal marker. Morphologically realized by a fully conjugated finite verb (present or past) asserting a proposition directly, with no 'would', 'might', 'if I were', or similar irrealis marker present.
- Use ACTIVE voice: the subject ('I'/'we') performs the action.
- Express the action plainly without specifying duration or extent over time.
- Morphologically realized by the simple past form of the verb: regular verbs add -ed (walked, trusted, loved); irregular verbs use their distinct past forms (was, went, saw, knew, felt, grew, etc.). No temporal adverb is required; the past-tense form alone carries the tense.
- Subject is first-person. In English realized by the first-person pronouns 'I' (singular) or 'we' (plural) as the grammatical subject. The verb must agree with this subject ('I am/trust/carry', 'we are/trust/carry'). IMPORTANT: First-person singular present tense uses the bare (uninflected) verb form — 'I understand', 'I perceive', 'I embody', 'I express', 'I command' are ALL correctly conjugated.`,
    specifiers: [`FINITE`, `INDICATIVE`, `ACTIVE`, `PAST`, `SIMPLE`, `FIRST`],
  },
  second: {
    examples: `Be {adjective}; {Verb} your {noun}; Embrace your {adjective} {noun}; Know the {noun} within; Trust the {noun} of {noun}; {Verb} with {adjective} {noun}`,
    name: `❗ Second Person Singular Active Imperative`,
    specifierDescriptions: `- Use a fully conjugated (finite) verb that agrees with its subject.
- Use the imperative mood: the main predicate is formed with the base (uninflected) form of the verb — identical to the infinitive without 'to' — with no explicit subject. The addressee ('you') is understood. CRITICAL: ANY sentence beginning with a base-form verb is a valid imperative — there are no restrictions on the verb itself or what follows it. 'Embrace', 'Know', 'Map', 'Honor', 'Manage', 'Share', 'Channel', 'Master', 'Release', 'Trust' are ALL valid imperative verbs. The sentence may optionally open with a single adverb before the main verb; the base verb form still drives the predicate. Multiple imperative verbs may be coordinated with 'and'. Subordinate clauses may use any voice, tense, or person — only the main predicate must be imperative. Do NOT use modal auxiliaries ('should', 'must') or an explicit subject.
- Use ACTIVE voice: the subject ('I'/'we') performs the action.
- Subject is second-person. In English realized by the pronoun 'you' as the overt grammatical subject, or as the implied addressee in imperative constructions where no subject is stated.`,
    specifiers: [`FINITE`, `IMPERATIVE`, `ACTIVE`, `SECOND`, `SINGULAR`],
  },
  third: {
    examples: `They {verb} in their own {noun}...; She {verbs} her {noun}...; Wisdom {verbs} through {noun}...; The soul {verbs} with {adjective} {noun}...; Growth {verbs} {noun} into {noun}...; Energy {verbs} {adjective} {noun}...`,
    name: `👤 Third Person Present Simple Active Indicative`,
    specifierDescriptions: `- Use a fully conjugated (finite) verb that agrees with its subject.
- The default, unmarked mood in English — identified by the absence of any epistemic or deontic modal marker. Morphologically realized by a fully conjugated finite verb (present or past) asserting a proposition directly, with no 'would', 'might', 'if I were', or similar irrealis marker present.
- Use ACTIVE voice: the subject ('I'/'we') performs the action.
- Express the action plainly without specifying duration or extent over time.
- Morphologically realized by the present simple form: first/second/plural person uses the bare stem (I trust, you carry, we grow); third-person singular adds -s (she flows, it knows, he carries). The be-verb present forms are 'am/is/are'. No progressive (-ing) or past (-ed) marking is used.
- CRITICAL: Do NOT use 'I'. The subject must be third-person — any entity the speaker refers to rather than addressing directly. Third-person subjects include third-person pronouns (he, she, it, they) and any noun phrase: a person, animal, place, concrete object, or abstract concept treated as the grammatical subject. Abstract and inanimate noun subjects — such as 'wisdom', 'energy', 'intuition', 'growth', 'the soul', 'the mind', 'the light' — are fully VALID third-person singular subjects. Never start the sentence with 'I'. IMPORTANT subject-verb agreement: a grammatically singular subject (any pronoun 'he/she/it' or any single noun phrase, whether concrete or abstract) takes the third-person singular verb form, inflected with -s/-es. A grammatically plural subject takes the base (uninflected) verb form.`,
    specifiers: [
      `FINITE`,
      `INDICATIVE`,
      `ACTIVE`,
      `PRESENT`,
      `SIMPLE`,
      `THIRD`,
    ],
  },
  unspecifiedPerson: {
    examples: `To {verb}...; To {verb} {adverb}...; To {verb} without {noun}...; To {verb} with {adjective} {noun}...; To {verb} each {noun} fully...; To be {adjective} is to {verb}...`,
    name: `♾️ Simple Active Infinitive`,
    specifierDescriptions: `- Start with the base infinitive: 'To [verb]...' — no subject or conjugation. Objects, complements, and prepositional phrases after 'To [verb]' are all allowed — 'To acknowledge support without doubt' and 'To create a nurturing space with care' are both VALID. The only requirement is that the sentence begins with 'To [infinitive verb]'.
- Use ACTIVE voice: the subject ('I'/'we') performs the action.
- Express the action plainly without specifying duration or extent over time.`,
    specifiers: [`INFINITIVE`, `ACTIVE`, `SIMPLE`],
  },
} as const;

export const SUBJECT: PromptSubject = {
  name: "The Fool",
  typeName: "Tarot Card",
};

export const EXPECTED_MESSAGES = {
  affirmationsAnalyzeDocument: [
    {
      content: `You are a spiritual subject analyst. Distill a reference document into a concise thematic brief for affirmation generation.
Output a plain text brief of at most 300 words. No markdown, no headers, no bullet points.
Focus only on: core themes, emotional tone, key symbols, and spiritual lessons.`,
      role: "system",
    },
    {
      content: `Reference document for "The Fool" (Tarot Card):

DOCUMENT TEXT

---

Write a concise thematic brief for "The Fool" (Tarot Card) covering core themes, emotional tone, key symbols, and spiritual lessons. Maximum 300 words. Plain text only — no markdown, no headers.`,
      role: "user",
    },
  ],
  affirmationsAnalyzeSources: [
    {
      content: `You are an expert researcher. Analyze web search results and extract a concise, factual research brief.
Identify what is well-supported by the sources and flag anything uncertain or contradicted.`,
      role: "system",
    },
    {
      content: `Web search results for "The Fool" (Tarot Card):

SOURCES TEXT

---

Analyze the results above and produce a concise research brief:

1. **Core Themes & Meaning**: The 3–5 most important themes and interpretations of "The Fool". Emphasize what "The Fool" fundamentally means and represents.
2. **Life Applications**: How the meaning and themes of "The Fool" apply to love, relationships, work, finances, health, and fortune.
3. **Symbols & Archetypes**: Key symbols, imagery, and archetypes and what they reveal about the meaning of "The Fool".

Be concise.`,
      role: "user",
    },
  ],
  affirmationsGenerateAffirmations: [
    {
      content: `You are an affirmation writer specializing in spirituality and personal growth.
Generate exactly 3 affirmations for the given tarot card that match a specific grammatical form.
Each affirmation must conform to the grammar's mood, voice, tense, aspect, person, number, polarity, and form.
Each affirmation must be thematically connected to the card's meaning, symbolism, and spiritual lessons.
Each affirmation must be 12 words or fewer — be concise and direct.
Do not end affirmations with a period.`,
      role: "system",
    },
    {
      content: `Tarot card: The Fool
Thematic brief: BRIEF TEXT

Grammar: ✅ First Person Singular Past Simple Active Indicative
Grammar description: Grounds the affirmation in a completed past action or state — celebrating past strength and achievement.
Example affirmations for this grammar: I was {adjective}...; I {verb-past}...; I {verb-past} {noun}...; I {verb-past} my {noun} with {noun}...; I {verb-past} through {noun}...; I {verb-past} {adjective} {noun}...
Grammatical specifiers: FINITE, INDICATIVE, ACTIVE, PAST, SIMPLE, FIRST, SINGULAR
Grammatical specifier descriptions — follow every rule below exactly:
- Use a fully conjugated (finite) verb that agrees with its subject.
- The default, unmarked mood in English — identified by the absence of any epistemic or deontic modal marker. Morphologically realized by a fully conjugated finite verb (present or past) asserting a proposition directly, with no 'would', 'might', 'if I were', or similar irrealis marker present.
- Use ACTIVE voice: the subject ('I'/'we') performs the action.
- Express the action plainly without specifying duration or extent over time.
- Morphologically realized by the simple past form of the verb: regular verbs add -ed (walked, trusted, loved); irregular verbs use their distinct past forms (was, went, saw, knew, felt, grew, etc.). No temporal adverb is required; the past-tense form alone carries the tense.
- Subject is 'I' (first-person singular). IMPORTANT: In English, the first-person singular present tense uses the bare stem — 'I accept', 'I trust', 'I allow', 'I guard', 'I choose', 'I connect', 'I possess' are all correctly conjugated finite verbs in present simple. Do NOT reject them for being 'base form' or 'unconjugated' — they ARE correctly conjugated.
Grammar emoji: ✅

---

Generate exactly 3 affirmations for "The Fool" that:
1. Match the grammatical form: ✅ First Person Singular Past Simple Active Indicative (FINITE, INDICATIVE, ACTIVE, PAST, SIMPLE, FIRST, SINGULAR)
2. Follow every grammar rule listed above — these are hard requirements, not suggestions
3. Are thematically connected to The Fool's meaning and symbolism
4. Follow the style of the examples: I was {adjective}...; I {verb-past}...; I {verb-past} {noun}...; I {verb-past} my {noun} with {noun}...; I {verb-past} through {noun}...; I {verb-past} {adjective} {noun}...
5. Are 12 words or fewer — be concise and direct
6. Do not end with a period

Return a JSON object with an "affirmations" key containing a list of exactly 3 affirmation strings.`,
      role: "user",
    },
  ],
  affirmationsGenerateDocument: [
    {
      content: `You are a reference document writer for spiritual subjects. Summarize a research brief into a flowing prose reference document.
Output ONLY plain text in flowing paragraphs. Do NOT use any markdown formatting — no headings, no bullet points, no tables, no bold, no italic, no code fences.
Target length 1000 words maximum.
Use only the provided research brief as the source of truth. Do not use prior knowledge.`,
      role: "system",
    },
    {
      content: `Research brief for "The Fool" (Tarot Card):

ANALYSIS TEXT

---

Write a reference document about the meaning of "The Fool" (Tarot Cards) using the research brief above.

Your response must be plain flowing prose with NO markdown formatting whatsoever — no headings, no bullet points, no numbered lists, no tables, no bold, no italic, no code fences. Write in connected paragraphs only.

Cover the following topics in order, transitioning naturally between them:

Begin by explaining the core meaning and interpretation of "The Fool". Ignore its history and origins; focus deeply on what it means. Describe its significance within Tarot Cards and how it relates to other subjects of the same type.

Then discuss how the deeper meaning and themes of "The Fool" apply to different aspects of life: love, relationships, work, finances, health, and fortune.

Finally, highlight key symbols, imagery, and archetypes associated with "The Fool" and what they reveal about its meaning.`,
      role: "user",
    },
  ],
  affirmationsGenerateDocumentFromSources: [
    {
      content: `You are a reference document writer for spiritual subjects. Summarize web search results into a flowing prose reference document.
Output ONLY plain text in flowing paragraphs. Do NOT use any markdown formatting — no headings, no bullet points, no tables, no bold, no italic, no code fences.
Target length 1000 words maximum.
Use only the provided search results as the source of truth. Do not use prior knowledge.`,
      role: "system",
    },
    {
      content: `Web search results for "The Fool" (Tarot Card):

SOURCES TEXT

---

Write a reference document about the meaning of "The Fool" (Tarot Cards) using the search results above.

Your response must be plain flowing prose with NO markdown formatting whatsoever — no headings, no bullet points, no numbered lists, no tables, no bold, no italic, no code fences. Write in connected paragraphs only.

The document should thoroughly cover these topics, weaving them together naturally rather than treating them as separate sections:

- The core meaning, interpretation, and significance of "The Fool" within Tarot Cards. Ignore history and origins; focus deeply on what "The Fool" means, what it represents spiritually and symbolically, and how it relates to other subjects of the same type.
- How the deeper meaning and themes of "The Fool" apply to life: love, relationships, work, finances, health, and fortune.
- Key symbols, imagery, and archetypes associated with "The Fool" and what they reveal about its meaning.

Interleave these topics freely wherever connections arise. Let the structure emerge from the content.`,
      role: "user",
    },
  ],
  affirmationsValidateAffirmation: [
    {
      content: `You are a grammar validator. Check whether an affirmation matches specific grammatical constraints.
Use ONLY the provided descriptions and examples as your criteria — never invent or apply grammar rules beyond what is explicitly stated in those descriptions.
If the affirmation structurally matches the descriptions and examples and violates no explicitly stated rule, it is valid.
If valid, return {"valid": true}. If invalid, return {"valid": false, "reason": "brief explanation"}.`,
      role: "system",
    },
    {
      content: `Affirmation: "I am free {adjective}"
Grammar name: ✅ First Person Singular Past Simple Active Indicative
Grammar description: Grounds the affirmation in a completed past action or state — celebrating past strength and achievement.
Grammatical specifiers: FINITE, INDICATIVE, ACTIVE, PAST, SIMPLE, FIRST, SINGULAR
Specifier descriptions:
- Use a fully conjugated (finite) verb that agrees with its subject.
- The default, unmarked mood in English — identified by the absence of any epistemic or deontic modal marker. Morphologically realized by a fully conjugated finite verb (present or past) asserting a proposition directly, with no 'would', 'might', 'if I were', or similar irrealis marker present.
- Use ACTIVE voice: the subject ('I'/'we') performs the action.
- Express the action plainly without specifying duration or extent over time.
- Morphologically realized by the simple past form of the verb: regular verbs add -ed (walked, trusted, loved); irregular verbs use their distinct past forms (was, went, saw, knew, felt, grew, etc.). No temporal adverb is required; the past-tense form alone carries the tense.
- Subject is 'I' (first-person singular). IMPORTANT: In English, the first-person singular present tense uses the bare stem — 'I accept', 'I trust', 'I allow', 'I guard', 'I choose', 'I connect', 'I possess' are all correctly conjugated finite verbs in present simple. Do NOT reject them for being 'base form' or 'unconjugated' — they ARE correctly conjugated.
Grammar examples: I was {adjective}...; I {verb-past}...; I {verb-past} {noun}...; I {verb-past} my {noun} with {noun}...; I {verb-past} through {noun}...; I {verb-past} {adjective} {noun}...

---

Does this affirmation match the grammatical constraints (FINITE, INDICATIVE, ACTIVE, PAST, SIMPLE, FIRST, SINGULAR)?
Judge only against the descriptions and examples above — do not apply any unstated grammar rules.

If valid: {"valid": true}
If invalid: {"valid": false, "reason": "brief explanation"}`,
      role: "user",
    },
  ],
  affirmationsValidateAffirmationSubject: [
    {
      content: `You are a subject relevance validator. Check whether an affirmation is thematically appropriate for a given subject.
An affirmation is valid if its themes, imagery, and meaning are genuinely rooted in the subject's symbolism as described in the reference document.
An affirmation is invalid if it is too generic, contradicts the subject's meaning, or could apply equally to any subject.
If valid, return {"valid": true}. If invalid, return {"valid": false, "reason": "brief explanation"}.`,
      role: "system",
    },
    {
      content: `Affirmation: "I am free {adjective}"
Subject: "The Fool" (Tarot Card)

Reference document about "The Fool":
DOCUMENT TEXT

---

Is this affirmation thematically grounded in the meaning and symbolism of "The Fool" as described in the reference document above?

If valid: {"valid": true}
If invalid: {"valid": false, "reason": "brief explanation"}`,
      role: "user",
    },
  ],
  semanticGenerateDocumentFromSources: [
    {
      content: `You are a reference document writer for spiritual subjects. Summarize web search results into a flowing prose reference document.
Output ONLY plain text in flowing paragraphs. Do NOT use any markdown formatting — no headings, no bullet points, no tables, no bold, no italic, no code fences.
Target length 1000 words maximum.
This document will be used for semantic vector embedding, so use a controlled, consistent vocabulary of archetypal and psychological terms (e.g., active/receptive, expanding/contracting, light/shadow, structured/formless, conscious/unconscious, ascending/descending, individual/collective).
Every sentence should encode precise conceptual content. Avoid narrative filler.
Use only the provided search results as the source of truth. Do not use prior knowledge.`,
      role: "system",
    },
    {
      content: `Web search results for "The Fool" (Tarot Card):

SOURCES TEXT

---

Write a reference document about the meaning of "The Fool" (Tarot Cards) using the search results above.

Your response must be plain flowing prose with NO markdown formatting whatsoever — no headings, no bullet points, no numbered lists, no tables, no bold, no italic, no code fences. Write in connected paragraphs only.

Address these semantic facets in order, using consistent archetypal vocabulary so this document is comparable with others in the same corpus:

First, state the core archetype or principle that "The Fool" most purely embodies. Then describe its energetic character using precise descriptors — active or receptive, expanding or contracting, concentrated or diffuse, light or shadow, structured or formless. Describe its psychological and emotional dimension: what inner state, emotion, or psychic process does it represent?

Next, explicitly describe how "The Fool" relates to, contrasts with, or builds upon other Tarot Cards. Name specific subjects where meaningful — e.g., what it stands in polarity with, what it follows from, what it leads toward.

Then describe how the meaning of "The Fool" expresses itself across life domains: love, relationships, work, finances, health, and fortune. Root each application in the core archetype rather than listing generic advice.

Finally, describe the key symbols and images associated with "The Fool", explaining specifically why each symbol carries this meaning and what aspect of the core archetype it embodies.`,
      role: "user",
    },
  ],
} as const;

export const EXPECTED_SEARCH_QUERY = `"The Fool" Tarot Card meaning interpretation significance symbolism themes`;
