import type { GrammaticalAxisSeed } from "../../grammar.types";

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

/** The 12 grammatical tense values, exported from `grammars.py`. */
export const GRAMMATICAL_TENSE_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    examples: [
      "I was {adjective}...",
      "I {verb-past} {noun}...",
      "I {verb-past} my {noun}...",
      "I {verb-past} with great {noun}...",
      "I once {verb-past} deeply...",
      "I {verb-past} everything I needed...",
    ],
    name: "Past",
    note: "Morphologically realized by the simple past form of the verb: regular verbs add -ed (walked, trusted, loved); irregular verbs use their distinct past forms (was, went, saw, knew, felt, grew, etc.). No temporal adverb is required; the past-tense form alone carries the tense.",
  },
  {
    examples: [
      "I was just {adjective}...",
      "I have just {verb-past} to {verb}...",
      "Only moments ago I {verb-past}...",
      "Just now, I {verb-past} {noun}...",
      "A moment ago, I was {adjective}...",
      "I have only just begun to {verb}...",
    ],
    name: "Recent Past",
    note: "Place the event in the near past. English has no morphological recency marker, so recency must be signaled lexically. In English realized by temporal adverbs of very recent time: 'just', 'just now', 'moments ago', 'a moment ago', 'only just', or the present perfect with 'just' ('I have just [past participle]').",
  },
  {
    examples: [
      "Long ago, I {verb-past} my {noun}...",
      "Years back, I {verb-past} {noun}...",
      "I was once {adjective}, and {verb-past}...",
      "In a distant past, I {verb-past} {noun}...",
      "Ages ago, I {verb-past} with {noun}...",
      "Once upon a time, I {verb-past} my {noun}...",
    ],
    name: "Remote Past",
    note: "Place the event in the distant past. English has no morphological remoteness marker, so remoteness must be signaled lexically. In English realized by temporal adverbs of distant time: 'long ago', 'ages ago', 'years back', 'in a distant past', 'once upon a time', or 'in the ancient past'.",
  },
  {
    examples: [
      "I had already {verb-past} {adjective}...",
      "Before that moment, I had {verb-past}...",
      "I had long since {verb-past} my {noun}...",
      "By then, I had {verb-past} every {noun}...",
      "I had already become {adjective}...",
      "Before I knew it, I had {verb-past}...",
    ],
    name: "Pluperfect",
    note: "Use the past perfect: 'had + past participle' — the action was completed before another reference point in the past.",
  },
  {
    examples: [
      "I am {adjective}...",
      "I will {verb} my {noun}...",
      "I {verb} every {time-unit}...",
      "I am {verbing} toward {noun}...",
      "I will soon {verb} {noun}...",
      "I {verb} and will continue to {verb}...",
    ],
    name: "Nonpast",
    note: "Place the event in the present or future — do not use past-tense forms.",
  },
  {
    examples: [
      "I am {adjective}...",
      "Yesterday I {verb-past} {noun}...",
      "I have always {verb-past} my {noun}...",
      "I {verb} as I have always {verb-past}...",
      "Even now, I {verb} {noun}...",
      "I {verb-past} once and still {verb}...",
    ],
    name: "Nonfuture",
    note: "Place the event in the past or present — do not use future-tense forms such as 'will'.",
  },
  {
    examples: [
      "I am {adjective}...",
      "I {verb} myself...",
      "I {verb} {noun}...",
      "I am {adjective} in this moment...",
      "I {verb} with {noun}...",
      "I am {adjective} and {adjective}...",
    ],
    name: "Present",
    note: "Morphologically realized by the present simple form: first/second/plural person uses the bare stem (I trust, you carry, we grow); third-person singular adds -s (she flows, it knows, he carries). The be-verb present forms are 'am/is/are'. No progressive (-ing) or past (-ed) marking is used.",
  },
  {
    examples: [
      "I will be {adjective}...",
      "I will {verb} my {noun}...",
      "I will {verb} into {description}...",
      "I will {verb} every {noun} ahead...",
      "I will become {adjective}...",
      "I will {verb} with {adjective} {noun}...",
    ],
    name: "Future",
    note: "Use the future tense with 'will'. Keep the structure simple: 'I will [verb] [direct object/complement]'. Do NOT write complex object clauses like 'I will see my thoughts are...' — use 'I will recognize my thoughts' or 'I will see clearly' instead. Do NOT end the affirmation with 'now' — that word makes the sentence feel present tense, not future.",
  },
  {
    examples: [
      "I am about to {verb} my {noun}...",
      "I am on the verge of {verbing}...",
      "I am soon to {verb} {description}...",
      "Any moment, I will {verb}...",
      "I am just about to {verb} {noun}...",
      "I am about to {verb} into {noun}...",
    ],
    name: "Near Future",
    note: "Place the event in the imminent future. In English realized by periphrastic markers of imminent timing: 'am about to [verb]', 'am on the verge of [verb]ing', 'am just about to [verb]', 'am soon to [verb]', or 'any moment [will/shall verb]'.",
  },
  {
    examples: [
      "Someday I will {verb} {noun}...",
      "One day I will {verb}...",
      "Far from now, I will have {verb-past}...",
      "In years to come, I will {verb}...",
      "In ages to come, I will have {verb-past}...",
      "In the distant future, I will be {adjective}...",
    ],
    name: "Remote Future",
    note: "Place the event in the distant future. English has no morphological remoteness marker, so it must be lexically expressed. In English realized by explicit temporal adverbs of far-future distance: 'someday', 'one day', 'far from now', 'in years to come', 'in ages to come', 'in the distant future', or 'eventually'.",
  },
  {
    examples: [
      "I will have become {adjective}...",
      "I will have {verb-past} my {noun}...",
      "I will have {verb-past} into {description}...",
      "I will have {verb-past} every {noun}...",
      "I will have grown beyond all {noun}...",
      "I will have {verb-past} with {adjective} {noun}...",
    ],
    name: "Future Perfect",
    note: "Use FUTURE PERFECT tense: 'I will have [past participle]...'. This is DIFFERENT from present perfect ('I have [past participle]'). 'I will have become...', 'I will have achieved...', 'I will have created...' are all valid future perfect. The 'will have' structure is mandatory. Do NOT end the affirmation with 'now' — that word undercuts the future-looking perspective.",
  },
  {
    examples: [
      "I was going to be {adjective}...",
      "I was about to {verb} my {noun}...",
      "Back then, I would {verb} my {noun}...",
      "At that time, I was going to {verb}...",
      "I was meant to be {adjective}...",
      "I was to {verb} my {noun} eventually...",
    ],
    name: "Future in the Past",
    note: "Express an event that was future relative to a past reference point. In English realized by: 'was going to [base verb]', 'was about to [base verb]', 'was meant to [base verb]', 'was to [base verb]', or the narrative past modal 'would [base verb]' in a context that establishes a preceding past moment.",
  },
];

/** The 14 grammatical aspect values, exported from `grammars.py`. */
export const GRAMMATICAL_ASPECT_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    examples: [
      "I {verb}...",
      "I {verb} {noun}...",
      "I am {adjective}...",
      "I {verb} with {noun}...",
      "I {verb} my own {noun}...",
      "I simply {verb}...",
    ],
    name: "Simple",
    note: "Express the action plainly without specifying duration or extent over time.",
  },
  {
    examples: [
      "I {verb-past} and {verb-past}...",
      "I {verb-past} my {noun}...",
      "I {verb-past} the {noun}...",
      "I completely {verb-past} {noun}...",
      "I {verb-past} it all at once...",
      "I {verb-past} from start to finish...",
    ],
    name: "Perfective",
    note: "Express the action as a complete, bounded whole — viewed start-to-finish. Morphologically realized by the simple past tense form of the verb (same form as PAST tense); the perfective reading emerges from context and completive adverbs such as 'completely', 'fully', 'in one act', 'from start to finish', or 'once and for all'.",
  },
  {
    examples: [
      "I was {verbing} toward my {noun}...",
      "I was becoming {adjective}...",
      "I was {verbing} toward {noun}...",
      "I was gradually {verbing} more {adjective}...",
      "I was still {verbing} my {noun}...",
      "I was in the midst of {verbing}...",
    ],
    name: "Imperfective",
    note: "Form using a past progressive construction — the action was actively unfolding at a reference point in the past, presented as incomplete from the inside rather than as a finished whole.",
  },
  {
    examples: [
      "I am {verbing}...",
      "I am {verbing} my {noun}...",
      "I am becoming {adjective}...",
      "I am {verbing} into {noun}...",
      "I am slowly {verbing}...",
      "I am actively {verbing} my {noun}...",
    ],
    name: "Progressive",
    note: "Use the progressive: 'I am [verb]ing...'.",
  },
  {
    examples: [
      "I am {verbing} {adjective}...",
      "I am becoming my {noun}...",
      "I am continuously {verbing} {noun}...",
      "I am perpetually {verbing} toward {noun}...",
      "I am ever {verbing} my {noun}...",
      "I am ceaselessly {verbing} with {noun}...",
    ],
    name: "Continuous",
    note: "Form using a present progressive construction explicitly marked for sustained, unbroken continuation — the action persists without interruption rather than merely occurring at this moment. Distinct from PROGRESSIVE (a neutral in-progress frame) and STATIVE (an unchanging state). In English, the be + -ing frame is required and must be reinforced by a duration or continuation adverb: 'continuously', 'ceaselessly', 'perpetually', 'without pause', 'ever', or 'always'.",
  },
  {
    examples: [
      "I {verb} my {noun}...",
      "I remain {adjective}...",
      "I {verb} this {noun}...",
      "I {verb} {adjective} {noun}...",
      "I {verb} my own {noun}...",
      "I {verb} to this {noun}...",
    ],
    name: "Stative",
    note: "Form using a stative (non-dynamic) verb in the simple present to denote a stable, persistent state. Morphologically, stative aspect uses the bare present form without progressive (-ing) marking; stative verbs are those that cannot naturally appear in the progressive without a change of meaning — verbs of knowing, believing, perceiving, possessing, or relating (e.g., know, believe, love, hold, possess, remain, understand, belong, seem, deserve).",
  },
  {
    examples: [
      "I always {verb} {noun}...",
      "I regularly {verb} {noun}...",
      "I consistently {verb} for {noun}...",
      "Every day, I {verb} my {noun}...",
      "Each morning, I {verb} with {noun}...",
      "I routinely {verb} {adjective}...",
    ],
    name: "Habitual",
    note: "Form by including a temporal frequency marker — an adverb or adverbial phrase that explicitly signals the action as recurring or habitual, establishing it as a regular pattern rather than a single event.",
  },
  {
    examples: [
      "I am about to {verb}...",
      "I am on the verge of {verbing}...",
      "I am ready to {verb} on {noun}...",
      "I am poised to {verb} {noun}...",
      "I am prepared to {verb} my {noun}...",
      "I stand ready to {verb}...",
    ],
    name: "Prospective",
    note: "Express the aspect of readiness or preparation oriented toward a future action — focus is on the internal state of preparedness, not merely the timing. Distinct from NEAR_FUTURE (which marks imminent timing regardless of readiness). In English realized by preparatory periphrases: 'am ready to [verb]', 'am poised to [verb]', 'am prepared to [verb]', 'stand ready to [verb]', 'am set to [verb]', or 'am on the verge of [verb]ing'.",
  },
  {
    examples: [
      "{Noun} {verbs} through {noun}...",
      "{Noun} is {verb-past} in {noun}...",
      "Every {noun} {verbs}...",
      "All {noun} {verbs} toward {noun}...",
      "Where there is {noun}, there is {noun}...",
      "{Adjective} {noun} always {verbs}...",
    ],
    name: "Gnomic",
    note: "Express a universal truth or timeless principle. The gnomic aspect has no special morphological or lexical marker in English — it is realized structurally by the simple present with a generic or universal subject (not 'I' or 'we'). The proposition must read as a timeless generalization, not a report of a specific event or personal action.",
  },
  {
    examples: [
      "I {verb-past} {noun} yesterday...",
      "Last week, I {verb-past} {noun}...",
      "That day, I {verb-past} my {noun}...",
      "On that day, I {verb-past} with {noun}...",
      "Earlier today, I {verb-past} {adjective}...",
      "At that moment, I {verb-past} {noun}...",
    ],
    name: "Episodic",
    note: "Express a specific individual event anchored to a particular past time. In English, episodic aspect requires an explicit time-anchor expression tying the event to a specific occasion: 'yesterday', 'last week', 'that day', 'on that day', 'at that moment', 'earlier today', or a similar definite past-time reference.",
  },
  {
    examples: [
      "I am beginning to {verb}...",
      "I am starting to {verb} {adjective}...",
      "Something is {verbing} within me...",
      "A {adjective} {noun} is {verbing} in me...",
      "I am just starting to {verb} my {noun}...",
      "The first signs of {noun} are {verbing}...",
    ],
    name: "Inceptive",
    note: "Express the very start or beginning of an action. In English realized by phase-marking constructions: 'beginning to [verb]', 'starting to [verb]', 'am just starting to [verb]', 'the first signs of [noun] are [verb]ing', or 'something is [verb]ing within me'.",
  },
  {
    examples: [
      "I have stopped {verbing} myself...",
      "I am done {verbing} that {noun}...",
      "I have finished {verbing} myself...",
      "I have ceased to {verb} in {noun}...",
      "I no longer {verb} my {noun}...",
      "I have completed my {noun}...",
    ],
    name: "Terminative",
    note: "Express the completion or endpoint of an action. In English realized by endpoint-marking constructions: 'have stopped [verb]ing', 'am done [verb]ing', 'have finished [verb]ing', 'have ceased to [verb]', 'no longer [verb]', or 'have completed [noun]'.",
  },
  {
    examples: [
      "I have {verb-past} this before...",
      "I have {verb-past} {noun} many times...",
      "I have {verb-past} from every {noun}...",
      "I have {verb-past} through {noun}...",
      "I have {verb-past} {noun} and {verb-past}...",
      "I have {verb-past} this {noun} before...",
    ],
    name: "Experiential",
    note: "Form using the present perfect ('have + past participle') to assert that the speaker has accumulated lived experience of the action — the focus is on the experiential result in the present, not the specific time of occurrence.",
  },
  {
    examples: [
      "I have been {verbing}...",
      "I have been {verbing} my {noun}...",
      "I have been {verbing} {noun} every {time-unit}...",
      "I have been steadily {verbing}...",
      "I have been {verbing} and {verbing}...",
      "I have been {verbing} toward {adjective} {noun}...",
    ],
    name: "Perfect Progressive",
    note: "Use the perfect progressive: 'I have been [verb]ing...'. The sentence must open with 'I have been'. Coordinated verbs must also use the -ing form, e.g., 'I have been growing and becoming...'. Do NOT end the affirmation with 'now' — the perfect progressive already implies ongoing action up to the present.",
  },
];
