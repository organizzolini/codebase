import type { GrammaticalAxisSeed } from "../../grammar.types";

/** The 12 grammatical tense values, exported from `grammars.py`. */
export const GRAMMATICAL_TENSE_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    description:
      "Morphologically realized by the simple past form of the verb: regular verbs add -ed (walked, trusted, loved); irregular verbs use their distinct past forms (was, went, saw, knew, felt, grew, etc.). No temporal adverb is required; the past-tense form alone carries the tense.",
    examples: [
      "I was {adjective}...",
      "I {verb-past} {noun}...",
      "I {verb-past} my {noun}...",
      "I {verb-past} with great {noun}...",
      "I once {verb-past} deeply...",
      "I {verb-past} everything I needed...",
    ],
    name: "PAST",
  },
  {
    description:
      "Place the event in the near past. English has no morphological recency marker, so recency must be signaled lexically. In English realized by temporal adverbs of very recent time: 'just', 'just now', 'moments ago', 'a moment ago', 'only just', or the present perfect with 'just' ('I have just [past participle]').",
    examples: [
      "I was just {adjective}...",
      "I have just {verb-past} to {verb}...",
      "Only moments ago I {verb-past}...",
      "Just now, I {verb-past} {noun}...",
      "A moment ago, I was {adjective}...",
      "I have only just begun to {verb}...",
    ],
    name: "RECENT_PAST",
  },
  {
    description:
      "Place the event in the distant past. English has no morphological remoteness marker, so remoteness must be signaled lexically. In English realized by temporal adverbs of distant time: 'long ago', 'ages ago', 'years back', 'in a distant past', 'once upon a time', or 'in the ancient past'.",
    examples: [
      "Long ago, I {verb-past} my {noun}...",
      "Years back, I {verb-past} {noun}...",
      "I was once {adjective}, and {verb-past}...",
      "In a distant past, I {verb-past} {noun}...",
      "Ages ago, I {verb-past} with {noun}...",
      "Once upon a time, I {verb-past} my {noun}...",
    ],
    name: "REMOTE_PAST",
  },
  {
    description:
      "Use the past perfect: 'had + past participle' — the action was completed before another reference point in the past.",
    examples: [
      "I had already {verb-past} {adjective}...",
      "Before that moment, I had {verb-past}...",
      "I had long since {verb-past} my {noun}...",
      "By then, I had {verb-past} every {noun}...",
      "I had already become {adjective}...",
      "Before I knew it, I had {verb-past}...",
    ],
    name: "PLUPERFECT",
  },
  {
    description:
      "Place the event in the present or future — do not use past-tense forms.",
    examples: [
      "I am {adjective}...",
      "I will {verb} my {noun}...",
      "I {verb} every {time-unit}...",
      "I am {verbing} toward {noun}...",
      "I will soon {verb} {noun}...",
      "I {verb} and will continue to {verb}...",
    ],
    name: "NONPAST",
  },
  {
    description:
      "Place the event in the past or present — do not use future-tense forms such as 'will'.",
    examples: [
      "I am {adjective}...",
      "Yesterday I {verb-past} {noun}...",
      "I have always {verb-past} my {noun}...",
      "I {verb} as I have always {verb-past}...",
      "Even now, I {verb} {noun}...",
      "I {verb-past} once and still {verb}...",
    ],
    name: "NONFUTURE",
  },
  {
    description:
      "Morphologically realized by the present simple form: first/second/plural person uses the bare stem (I trust, you carry, we grow); third-person singular adds -s (she flows, it knows, he carries). The be-verb present forms are 'am/is/are'. No progressive (-ing) or past (-ed) marking is used.",
    examples: [
      "I am {adjective}...",
      "I {verb} myself...",
      "I {verb} {noun}...",
      "I am {adjective} in this moment...",
      "I {verb} with {noun}...",
      "I am {adjective} and {adjective}...",
    ],
    name: "PRESENT",
  },
  {
    description:
      "Use the future tense with 'will'. Keep the structure simple: 'I will [verb] [direct object/complement]'. Do NOT write complex object clauses like 'I will see my thoughts are...' — use 'I will recognize my thoughts' or 'I will see clearly' instead. Do NOT end the affirmation with 'now' — that word makes the sentence feel present tense, not future.",
    examples: [
      "I will be {adjective}...",
      "I will {verb} my {noun}...",
      "I will {verb} into {description}...",
      "I will {verb} every {noun} ahead...",
      "I will become {adjective}...",
      "I will {verb} with {adjective} {noun}...",
    ],
    name: "FUTURE",
  },
  {
    description:
      "Place the event in the imminent future. In English realized by periphrastic markers of imminent timing: 'am about to [verb]', 'am on the verge of [verb]ing', 'am just about to [verb]', 'am soon to [verb]', or 'any moment [will/shall verb]'.",
    examples: [
      "I am about to {verb} my {noun}...",
      "I am on the verge of {verbing}...",
      "I am soon to {verb} {description}...",
      "Any moment, I will {verb}...",
      "I am just about to {verb} {noun}...",
      "I am about to {verb} into {noun}...",
    ],
    name: "NEAR_FUTURE",
  },
  {
    description:
      "Place the event in the distant future. English has no morphological remoteness marker, so it must be lexically expressed. In English realized by explicit temporal adverbs of far-future distance: 'someday', 'one day', 'far from now', 'in years to come', 'in ages to come', 'in the distant future', or 'eventually'.",
    examples: [
      "Someday I will {verb} {noun}...",
      "One day I will {verb}...",
      "Far from now, I will have {verb-past}...",
      "In years to come, I will {verb}...",
      "In ages to come, I will have {verb-past}...",
      "In the distant future, I will be {adjective}...",
    ],
    name: "REMOTE_FUTURE",
  },
  {
    description:
      "Use FUTURE PERFECT tense: 'I will have [past participle]...'. This is DIFFERENT from present perfect ('I have [past participle]'). 'I will have become...', 'I will have achieved...', 'I will have created...' are all valid future perfect. The 'will have' structure is mandatory. Do NOT end the affirmation with 'now' — that word undercuts the future-looking perspective.",
    examples: [
      "I will have become {adjective}...",
      "I will have {verb-past} my {noun}...",
      "I will have {verb-past} into {description}...",
      "I will have {verb-past} every {noun}...",
      "I will have grown beyond all {noun}...",
      "I will have {verb-past} with {adjective} {noun}...",
    ],
    name: "FUTURE_PERFECT",
  },
  {
    description:
      "Express an event that was future relative to a past reference point. In English realized by: 'was going to [base verb]', 'was about to [base verb]', 'was meant to [base verb]', 'was to [base verb]', or the narrative past modal 'would [base verb]' in a context that establishes a preceding past moment.",
    examples: [
      "I was going to be {adjective}...",
      "I was about to {verb} my {noun}...",
      "Back then, I would {verb} my {noun}...",
      "At that time, I was going to {verb}...",
      "I was meant to be {adjective}...",
      "I was to {verb} my {noun} eventually...",
    ],
    name: "FUTURE_IN_THE_PAST",
  },
];
