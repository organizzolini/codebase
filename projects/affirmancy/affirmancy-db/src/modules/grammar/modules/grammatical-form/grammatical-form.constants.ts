import type { GrammaticalAxisSeed } from "../../grammar.types";

/** The 5 grammatical form values, exported from `grammars.py`. */
export const GRAMMATICAL_FORM_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    description:
      "Use a fully conjugated (finite) verb that agrees with its subject.",
    examples: [
      "I am {adjective}...",
      "She {verbs} every {time-unit}...",
      "We {verb} in {noun}...",
      "He {verbs} with {noun}...",
      "They {verb} their {noun}...",
      "I {verb} my {noun} daily...",
    ],
    name: "FINITE",
  },
  {
    description:
      "Start with the base infinitive: 'To [verb]...' — no subject or conjugation. Objects, complements, and prepositional phrases after 'To [verb]' are all allowed — 'To acknowledge support without doubt' and 'To create a nurturing space with care' are both VALID. The only requirement is that the sentence begins with 'To [infinitive verb]'.",
    examples: [
      "To be {adjective}...",
      "To {verb} {adverb}...",
      "To {verb} without {noun}...",
      "To {verb} with {adjective} {noun}...",
      "To {verb} each {noun} fully...",
      "To be {adjective} is to {verb}...",
    ],
    name: "INFINITIVE",
  },
  {
    description:
      "Begin with a gerund: an -ing verb form that acts as the grammatical SUBJECT of the main clause. Required sentence structure: '[Gerund phrase] [finite main verb] [complement]'. The gerund phrase IS the noun-subject; the sentence MUST have a separate finite verb after it. VALID examples: 'Being present opens doors', 'Trusting yourself builds strength', 'Navigating challenges requires courage', 'Releasing fear allows peace', 'Recognizing truth frees the mind'. The finite verb is the word directly AFTER the gerund phrase (e.g., 'opens', 'builds', 'requires', 'allows', 'frees'). Do NOT write a participial phrase where the -ing word modifies a separate subject (e.g., do NOT write 'Stepping forward, I trust...' or 'Trusting the path, I grow...'). Do NOT write an incomplete phrase without a finite main verb. CRITICAL: ANY affirmation matching '[Gerund -ing phrase] [finite main verb] [complement or object]' is VALID regardless of vocabulary — e.g., 'Giving support creates abundant connection', 'Receiving kindness fosters inner balance', 'Observing growth reveals true value'. Do NOT reject because the vocabulary differs from the provided examples — structure is all that matters.",
    examples: [
      "Being {adjective} is {noun}...",
      "{Verbing} {noun} {verbs} {noun}...",
      "{Verbing} with {noun} {verbs} {adjective}...",
      "{Verbing} deeply {verbs} {noun}...",
      "{Verbing} {adjective} {noun} {verbs} {noun}...",
      "{Verbing} each {time-unit} {verbs} my {noun}...",
    ],
    name: "GERUND",
  },
  {
    description:
      "Begin with a participial phrase (-ing or past-participle as a modifier).",
    examples: [
      "{Verbing} {adjective}, I {verb-past}...",
      "{Verb-past} in {noun}, I {verb-past}...",
      "Having {verb-past} {noun}, I {verb-past}...",
      "{Verbing} with {noun}, I {verb-past}...",
      "{Verb-past} by {noun}, I {verb-past}...",
      "Having been {adjective}, I {verb-past}...",
    ],
    name: "PARTICIPLE",
  },
  {
    description: "Use a purposive infinitive structure.",
    examples: [
      "I {verb} forward to {verb} my {noun}...",
      "I {verb-past} here to {verb} {noun}...",
      "I {verb} in order to {verb}...",
      "I {verb} so as to {verb} my {noun}...",
      "I {verb} for the purpose of {verbing}...",
      "I {verb-past} to {verb} {noun}...",
    ],
    name: "SUPINE",
  },
];
