import type { GrammaticalAxisSeed } from "../../../../grammar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 3 grammatical person values, exported from `grammars.py`. */
export const GRAMMATICAL_PERSON_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    examples: [
      "I am {adjective}...",
      "We are {adjective}...",
      "I {verb} in {noun}...",
      "We {verb} our {noun}...",
      "I have {noun} within me...",
      "We carry {noun} together...",
    ],
    name: "First",
    note: "Subject is first-person. In English realized by the first-person pronouns 'I' (singular) or 'we' (plural) as the grammatical subject. The verb must agree with this subject ('I am/trust/carry', 'we are/trust/carry'). IMPORTANT: First-person singular present tense uses the bare (uninflected) verb form — 'I understand', 'I perceive', 'I embody', 'I express', 'I command' are ALL correctly conjugated.",
  },
  {
    examples: [
      "You are {adjective}...",
      "You {verb} {noun}...",
      "You have {noun}...",
      "You carry {noun} within you...",
      "You deserve {noun}...",
      "You stand {adjective} in your {noun}...",
    ],
    name: "Second",
    note: "Subject is second-person. In English realized by the pronoun 'you' as the overt grammatical subject, or as the implied addressee in imperative constructions where no subject is stated.",
  },
  {
    examples: [
      "She is {adjective}...",
      "Wisdom {verbs} through {noun}...",
      "They {verb} their {noun}...",
      "The light {verbs} within...",
      "The soul {verbs} with {adjective} {noun}...",
      "Energy {verbs} {noun} into {noun}...",
    ],
    name: "Third",
    note: "CRITICAL: Do NOT use 'I'. The subject must be third-person — any entity the speaker refers to rather than addressing directly. Third-person subjects include third-person pronouns (he, she, it, they) and any noun phrase: a person, animal, place, concrete object, or abstract concept treated as the grammatical subject. Abstract and inanimate noun subjects — such as 'wisdom', 'energy', 'intuition', 'growth', 'the soul', 'the mind', 'the light' — are fully VALID third-person singular subjects. Never start the sentence with 'I'. IMPORTANT subject-verb agreement: a grammatically singular subject (any pronoun 'he/she/it' or any single noun phrase, whether concrete or abstract) takes the third-person singular verb form, inflected with -s/-es. A grammatically plural subject takes the base (uninflected) verb form.",
  },
];
