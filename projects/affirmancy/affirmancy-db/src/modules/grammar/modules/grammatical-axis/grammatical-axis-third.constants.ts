import type { GrammaticalAxisSeed } from "../../grammar.types";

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

/** The 8 grammatical number values, exported from `grammars.py`. */
export const GRAMMATICAL_NUMBER_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    examples: [
      "I am {adjective}...",
      "He is {adjective}...",
      "She {verbs} in {noun}...",
      "I {verb} my own {noun}...",
      "She carries {noun} within her...",
      "He stands {adjective} and {adjective}...",
    ],
    name: "Singular",
    note: "Subject is grammatically singular. Morphologically realized through subject-verb agreement: first-person singular 'I' takes 'am/was' (be-verb) or bare stem ('I trust'); third-person singular takes -s inflection on the verb ('he flows', 'she carries', 'it knows'). Singular pronouns: I, he, she, it; or any single noun phrase.",
  },
  {
    examples: [
      "We are {adjective}...",
      "They are {adjective}...",
      "We all {verb}...",
      "They {verb} with {noun}...",
      "We {verb} as one...",
      "They carry {noun} together...",
    ],
    name: "Plural",
    note: "Subject is grammatically plural. Morphologically realized through subject-verb agreement: plural subjects take the bare uninflected stem ('we trust', 'they carry', 'we are'). Plural pronouns: we, they; or any plural noun phrase (the roots, the branches).",
  },
  {
    examples: [
      "We two are {adjective} together...",
      "The two of us are {adjective}...",
      "Both of us are {adjective}...",
      "We two {verb} in {noun}...",
      "The pair of us {verb} together...",
      "Both of us {verb} our {noun}...",
    ],
    name: "Dual",
    note: "Subject refers to exactly two people or entities. English has no grammatical dual, so it must be lexically expressed. In English realized by 'we two', 'both of us', 'the two of us', 'the pair of us', or 'you and I'.",
  },
  {
    examples: [
      "We three are {noun}...",
      "The three of us are {adjective}...",
      "All three of us have {verb-past}...",
      "We three {verb} with {noun}...",
      "The three of us {verb} together...",
      "All three of us carry {noun}...",
    ],
    name: "Triple",
    note: "Subject refers to exactly three people or entities. English has no grammatical trial number, so it must be lexically expressed. In English realized by 'we three', 'the three of us', 'all three of us', or 'the trio of us'.",
  },
  {
    examples: [
      "Some of us are {adjective}...",
      "Some among us are {adjective}...",
      "Some people {verb} their {noun}...",
      "A number of us {verb} {noun}...",
      "Some of us have {verb-past}...",
      "Certain ones among us {verb}...",
    ],
    name: "Existential",
    note: "Subject carries an existential quantifier — the predicate is asserted to apply to some unspecified subset of the group, not necessarily all members. In English realized by 'some', 'certain', 'a number of', 'a few of us', or 'there are those who'.",
  },
  {
    examples: [
      "All of us are {adjective}...",
      "Everyone is {adjective}...",
      "Each of us has {noun}...",
      "Every {noun} {verbs} with {noun}...",
      "All of us {verb} {noun}...",
      "Each one of us {verbs} {noun}...",
    ],
    name: "Universal",
    note: "Subject carries a universal quantifier — the predicate is asserted to apply to every member of the set without exception. In English realized by 'all', 'every', 'each', 'everyone', or 'no one is excluded'.",
  },
  {
    examples: [
      "Few of us are {adjective}...",
      "A few of us {verb}...",
      "Only a handful of us {verb}...",
      "A small number of us {verb} {noun}...",
      "Few among us have {verb-past}...",
      "A select few of us {verb} with {noun}...",
    ],
    name: "Paucal",
    note: "Subject refers to a small, limited number of people or entities. English has no grammatical paucal, so it must be lexically expressed. In English realized by small-quantity quantifiers: 'few', 'a few of', 'only a handful', 'a small number of', 'a select few', or 'several'.",
  },
  {
    examples: [
      "Many of us are {adjective}...",
      "So many of us {verb}...",
      "Countless people have {verb-past}...",
      "Multitudes among us {verb} {noun}...",
      "Innumerable souls are {adjective}...",
      "A great many of us {verb} with {noun}...",
    ],
    name: "Superplural",
    note: "Subject refers to a large, abundant number of people or entities. English has no grammatical superplural, so it must be lexically expressed. In English realized by large-quantity quantifiers: 'many', 'so many', 'countless', 'multitudes', 'innumerable', or 'a great many'.",
  },
];

/** The 9 grammatical deixis values, exported from `grammars.py`. */
export const GRAMMATICAL_DEIXIS_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    examples: [
      "I am here, in this {noun}...",
      "This {noun} is mine...",
      "I hold this {noun} right now...",
      "In this place, I am {adjective}...",
      "Here and now, I {verb}...",
      "This very {noun} belongs to me...",
    ],
    name: "Proximal",
    note: "Include a proximal spatial deictic expression that locates the referent at the speaker's immediate position. In English realized by 'this', 'here', 'right here', or 'in this place'.",
  },
  {
    examples: [
      "That {noun} is near...",
      "I am becoming that {noun}...",
      "That {noun} is drawing closer...",
      "I can {verb} that {noun} approaching...",
      "That {adjective} {noun} is within reach...",
      "Nearby, that {noun} {verbs}...",
    ],
    name: "Medial",
    note: "Include a medial spatial deictic expression that locates the referent at a perceptible but non-immediate distance — farther than 'here' but still within active awareness. In English realized by 'near', 'nearby', 'that approaching', or 'drawing closer'.",
  },
  {
    examples: [
      "I reach toward that {noun}...",
      "I am moving toward that {noun}...",
      "That {noun} of me awaits...",
      "Over there, my {noun} {verbs}...",
      "Beyond this place, {noun} awaits...",
      "I look toward that distant {noun}...",
    ],
    name: "Distal",
    note: "Include a distal spatial deictic expression that locates the referent at a clear remove from the speaker's position, beyond immediate reach. In English realized by 'that', 'there', 'beyond', 'over there', or 'out there'.",
  },
  {
    examples: [
      "I am drawn toward yonder {noun}...",
      "Out beyond, a greater {noun} awaits...",
      "I look to yonder {noun} of {noun}...",
      "Far beyond this horizon, {noun} {verbs}...",
      "In the far reaches, my {noun} {verbs}...",
      "Yon {noun} {verbs} across the {noun}...",
    ],
    name: "Far Distal",
    note: "Include a far-distal spatial deictic expression that places the referent at a remotely distant location, far beyond ordinary reach or sight. In English realized by 'yonder', 'yon', 'far beyond', 'in the far reaches', or 'out beyond the horizon'.",
  },
  {
    examples: [
      "Right now, I am {adjective}...",
      "In this very breath, I am {adjective}...",
      "This instant, I {verb} {noun}...",
      "At this very moment, I {verb}...",
      "Here, in this instant, I am {adjective}...",
      "Now, I {verb} with {noun}...",
    ],
    name: "Immediate",
    note: "Include a temporal deictic expression that anchors the event precisely to the speaker's moment of utterance, not merely the general present. In English realized by 'now', 'right now', 'this very instant', 'this very breath', 'at this moment', or 'in this instant'.",
  },
  {
    examples: [
      "I am soon to be {adjective}...",
      "I have recently {verb-past} my {noun}...",
      "Before long, I will {verb}...",
      "Shortly, I will {verb} {noun}...",
      "Just recently, I {verb-past} with {noun}...",
      "In the near term, I will {verb}...",
    ],
    name: "Proximate Temporal",
    note: "Include a near-temporal deictic expression that places the event close to but not at the present moment, either in the just-past or the imminent future. In English realized by 'soon', 'shortly', 'before long', 'recently', 'just', or 'in the near term'.",
  },
  {
    examples: [
      "I will later {verb} {noun}...",
      "Long ago, I {verb-past} {noun}...",
      "Eventually, {noun} all {verbs}...",
      "Someday, I will {verb} beyond all {noun}...",
      "In the distant past, I {verb-past}...",
      "Ages from now, I will have {verb-past}...",
    ],
    name: "Remote Temporal",
    note: "Include a remote-temporal deictic expression that places the event far from the present moment, in the distant past or distant future. In English realized by 'long ago', 'ages ago', 'someday', 'eventually', 'one day far from now', or 'in the distant future'.",
  },
  {
    examples: [
      "Together we are {adjective}...",
      "All of us can {verb} {noun}...",
      "We share this {noun}...",
      "We all {verb} in this {noun}...",
      "Together, each of us {verbs}...",
      "We, you and I, {verb} with {noun}...",
    ],
    name: "Inclusive",
    note: "Use the inclusive first-person plural — a 'we' that encompasses both the speaker and the addressee together, expressing shared identity or joint action. In English signaled by 'we' with explicit markers of joint membership: 'you and I', 'together we', 'all of us', or 'we share'.",
  },
  {
    examples: [
      "We {verb} this forward on our own...",
      "We {verb-past} this happen ourselves...",
      "They {verb-past} this without {noun}...",
      "We alone {verb} this {noun}...",
      "On our own, we {verb} with {noun}...",
      "They among themselves {verb} {noun}...",
    ],
    name: "Exclusive",
    note: "Use the exclusive first-person plural or a third-person outgroup reference that explicitly marks the speaker's group as distinct from the addressee. In English signaled by 'we alone', 'we ourselves', 'they (apart from you)', or a third-person subject referring to a separate group.",
  },
];

/** The 2 grammatical polarity values, exported from `grammars.py`. */
export const GRAMMATICAL_POLARITY_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    examples: [
      "I am {adjective}...",
      "I {verb} myself...",
      "I {verb} {noun}...",
      "I {verb} {noun} within...",
      "I {verb} with {noun}...",
      "I {verb} {noun} into my {noun}...",
    ],
    name: "Positive",
    note: "Do not include any negation words ('not', 'never', 'no').",
  },
  {
    examples: [
      "I am not {adjective}...",
      "I never {verb}...",
      "I am no longer {verb-past}...",
      "I do not {verb} in {noun}...",
      "I refuse to be {adjective}...",
      "Without {noun}, I am still {adjective}...",
    ],
    name: "Negative",
    note: "Include negation using 'not', 'never', 'no longer', or 'without'. Compound predicates that combine a negation with a positive clause are VALID (e.g., 'I am not stagnant but flow with abundance', 'I am not fearful but trust fully'). The presence of a positive second clause does NOT make the affirmation fail the NEGATIVE requirement as long as the negation word is present.",
  },
];
