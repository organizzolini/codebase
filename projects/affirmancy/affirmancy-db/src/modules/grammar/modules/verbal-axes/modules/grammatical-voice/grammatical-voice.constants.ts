import type { GrammaticalAxisSeed } from "../../../../grammar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 2 grammatical voice values, exported from `grammars.py`. */
export const GRAMMATICAL_VOICE_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    examples: [
      "I {verb} {noun}...",
      "I {verb} my {noun}...",
      "I {verb} my own {noun}...",
      "I {verb} with {adjective} {noun}...",
      "I {verb} {noun} every {time-unit}...",
      "I {adverb} {verb} my {noun}...",
    ],
    name: "Active",
    note: "Use ACTIVE voice: the subject ('I'/'we') performs the action.",
  },
  {
    examples: [
      "I am {past-participle}...",
      "I am {past-participle} by {noun}...",
      "I am {past-participle} by {description}...",
      "I have been {past-participle} with {noun}...",
      "I was {past-participle} into {noun}...",
      "I am deeply {past-participle}...",
    ],
    name: "Passive",
    note: "CRITICAL: The MAIN clause must use PASSIVE voice — the subject receives the action rather than performing it. Form: '[subject] + be-auxiliary (am/was/have been) + past participle'. The past participle is the third principal part of the verb (the form used after 'have': driven, held, shaped, seen, moved, etc.). CRITICAL: The word immediately after the be-auxiliary MUST be a true past participle (a verb form), NOT a noun, adjective, or present participle (-ing). For example: 'driven', 'held', 'shaped', 'lifted', 'guided', 'embraced', 'supported', 'freed', 'known', 'seen' are valid past participles. Words like 'visionary', 'potential', 'meaning', 'success', 'absence' are NOT past participles and are INVALID. Any transitive verb whose past participle naturally expresses a received action is valid. An optional 'by [agent]' phrase may follow; if two agents are referenced, join them with 'and' in a single 'by' phrase rather than two. CRITICAL: do NOT use two separate 'by ...' phrases in one sentence. Subordinate clauses and infinitive phrases may use active voice; only the MAIN predicate must be passive. Do NOT write an active main predicate.",
  },
];
