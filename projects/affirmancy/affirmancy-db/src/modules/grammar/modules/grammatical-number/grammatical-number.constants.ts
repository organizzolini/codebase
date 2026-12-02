import type { GrammaticalAxisSeed } from "../../grammar.types";

/** The 8 grammatical number values, exported from `grammars.py`. */
export const GRAMMATICAL_NUMBER_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    description:
      "Subject is grammatically singular. Morphologically realized through subject-verb agreement: first-person singular 'I' takes 'am/was' (be-verb) or bare stem ('I trust'); third-person singular takes -s inflection on the verb ('he flows', 'she carries', 'it knows'). Singular pronouns: I, he, she, it; or any single noun phrase.",
    examples: [
      "I am {adjective}...",
      "He is {adjective}...",
      "She {verbs} in {noun}...",
      "I {verb} my own {noun}...",
      "She carries {noun} within her...",
      "He stands {adjective} and {adjective}...",
    ],
    name: "SINGULAR",
  },
  {
    description:
      "Subject is grammatically plural. Morphologically realized through subject-verb agreement: plural subjects take the bare uninflected stem ('we trust', 'they carry', 'we are'). Plural pronouns: we, they; or any plural noun phrase (the roots, the branches).",
    examples: [
      "We are {adjective}...",
      "They are {adjective}...",
      "We all {verb}...",
      "They {verb} with {noun}...",
      "We {verb} as one...",
      "They carry {noun} together...",
    ],
    name: "PLURAL",
  },
  {
    description:
      "Subject refers to exactly two people or entities. English has no grammatical dual, so it must be lexically expressed. In English realized by 'we two', 'both of us', 'the two of us', 'the pair of us', or 'you and I'.",
    examples: [
      "We two are {adjective} together...",
      "The two of us are {adjective}...",
      "Both of us are {adjective}...",
      "We two {verb} in {noun}...",
      "The pair of us {verb} together...",
      "Both of us {verb} our {noun}...",
    ],
    name: "DUAL",
  },
  {
    description:
      "Subject refers to exactly three people or entities. English has no grammatical trial number, so it must be lexically expressed. In English realized by 'we three', 'the three of us', 'all three of us', or 'the trio of us'.",
    examples: [
      "We three are {noun}...",
      "The three of us are {adjective}...",
      "All three of us have {verb-past}...",
      "We three {verb} with {noun}...",
      "The three of us {verb} together...",
      "All three of us carry {noun}...",
    ],
    name: "TRIPLE",
  },
  {
    description:
      "Subject carries an existential quantifier — the predicate is asserted to apply to some unspecified subset of the group, not necessarily all members. In English realized by 'some', 'certain', 'a number of', 'a few of us', or 'there are those who'.",
    examples: [
      "Some of us are {adjective}...",
      "Some among us are {adjective}...",
      "Some people {verb} their {noun}...",
      "A number of us {verb} {noun}...",
      "Some of us have {verb-past}...",
      "Certain ones among us {verb}...",
    ],
    name: "EXISTENTIAL",
  },
  {
    description:
      "Subject carries a universal quantifier — the predicate is asserted to apply to every member of the set without exception. In English realized by 'all', 'every', 'each', 'everyone', or 'no one is excluded'.",
    examples: [
      "All of us are {adjective}...",
      "Everyone is {adjective}...",
      "Each of us has {noun}...",
      "Every {noun} {verbs} with {noun}...",
      "All of us {verb} {noun}...",
      "Each one of us {verbs} {noun}...",
    ],
    name: "UNIVERSAL",
  },
  {
    description:
      "Subject refers to a small, limited number of people or entities. English has no grammatical paucal, so it must be lexically expressed. In English realized by small-quantity quantifiers: 'few', 'a few of', 'only a handful', 'a small number of', 'a select few', or 'several'.",
    examples: [
      "Few of us are {adjective}...",
      "A few of us {verb}...",
      "Only a handful of us {verb}...",
      "A small number of us {verb} {noun}...",
      "Few among us have {verb-past}...",
      "A select few of us {verb} with {noun}...",
    ],
    name: "PAUCAL",
  },
  {
    description:
      "Subject refers to a large, abundant number of people or entities. English has no grammatical superplural, so it must be lexically expressed. In English realized by large-quantity quantifiers: 'many', 'so many', 'countless', 'multitudes', 'innumerable', or 'a great many'.",
    examples: [
      "Many of us are {adjective}...",
      "So many of us {verb}...",
      "Countless people have {verb-past}...",
      "Multitudes among us {verb} {noun}...",
      "Innumerable souls are {adjective}...",
      "A great many of us {verb} with {noun}...",
    ],
    name: "SUPERPLURAL",
  },
];
