import type { GrammaticalAxisSeed } from "../../grammar.types";

/** The 9 grammatical deixis values, exported from `grammars.py`. */
export const GRAMMATICAL_DEIXIS_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    description:
      "Include a proximal spatial deictic expression that locates the referent at the speaker's immediate position. In English realized by 'this', 'here', 'right here', or 'in this place'.",
    examples: [
      "I am here, in this {noun}...",
      "This {noun} is mine...",
      "I hold this {noun} right now...",
      "In this place, I am {adjective}...",
      "Here and now, I {verb}...",
      "This very {noun} belongs to me...",
    ],
    name: "PROXIMAL",
  },
  {
    description:
      "Include a medial spatial deictic expression that locates the referent at a perceptible but non-immediate distance — farther than 'here' but still within active awareness. In English realized by 'near', 'nearby', 'that approaching', or 'drawing closer'.",
    examples: [
      "That {noun} is near...",
      "I am becoming that {noun}...",
      "That {noun} is drawing closer...",
      "I can {verb} that {noun} approaching...",
      "That {adjective} {noun} is within reach...",
      "Nearby, that {noun} {verbs}...",
    ],
    name: "MEDIAL",
  },
  {
    description:
      "Include a distal spatial deictic expression that locates the referent at a clear remove from the speaker's position, beyond immediate reach. In English realized by 'that', 'there', 'beyond', 'over there', or 'out there'.",
    examples: [
      "I reach toward that {noun}...",
      "I am moving toward that {noun}...",
      "That {noun} of me awaits...",
      "Over there, my {noun} {verbs}...",
      "Beyond this place, {noun} awaits...",
      "I look toward that distant {noun}...",
    ],
    name: "DISTAL",
  },
  {
    description:
      "Include a far-distal spatial deictic expression that places the referent at a remotely distant location, far beyond ordinary reach or sight. In English realized by 'yonder', 'yon', 'far beyond', 'in the far reaches', or 'out beyond the horizon'.",
    examples: [
      "I am drawn toward yonder {noun}...",
      "Out beyond, a greater {noun} awaits...",
      "I look to yonder {noun} of {noun}...",
      "Far beyond this horizon, {noun} {verbs}...",
      "In the far reaches, my {noun} {verbs}...",
      "Yon {noun} {verbs} across the {noun}...",
    ],
    name: "FAR_DISTAL",
  },
  {
    description:
      "Include a temporal deictic expression that anchors the event precisely to the speaker's moment of utterance, not merely the general present. In English realized by 'now', 'right now', 'this very instant', 'this very breath', 'at this moment', or 'in this instant'.",
    examples: [
      "Right now, I am {adjective}...",
      "In this very breath, I am {adjective}...",
      "This instant, I {verb} {noun}...",
      "At this very moment, I {verb}...",
      "Here, in this instant, I am {adjective}...",
      "Now, I {verb} with {noun}...",
    ],
    name: "IMMEDIATE",
  },
  {
    description:
      "Include a near-temporal deictic expression that places the event close to but not at the present moment, either in the just-past or the imminent future. In English realized by 'soon', 'shortly', 'before long', 'recently', 'just', or 'in the near term'.",
    examples: [
      "I am soon to be {adjective}...",
      "I have recently {verb-past} my {noun}...",
      "Before long, I will {verb}...",
      "Shortly, I will {verb} {noun}...",
      "Just recently, I {verb-past} with {noun}...",
      "In the near term, I will {verb}...",
    ],
    name: "PROXIMATE_TEMPORAL",
  },
  {
    description:
      "Include a remote-temporal deictic expression that places the event far from the present moment, in the distant past or distant future. In English realized by 'long ago', 'ages ago', 'someday', 'eventually', 'one day far from now', or 'in the distant future'.",
    examples: [
      "I will later {verb} {noun}...",
      "Long ago, I {verb-past} {noun}...",
      "Eventually, {noun} all {verbs}...",
      "Someday, I will {verb} beyond all {noun}...",
      "In the distant past, I {verb-past}...",
      "Ages from now, I will have {verb-past}...",
    ],
    name: "REMOTE_TEMPORAL",
  },
  {
    description:
      "Use the inclusive first-person plural — a 'we' that encompasses both the speaker and the addressee together, expressing shared identity or joint action. In English signaled by 'we' with explicit markers of joint membership: 'you and I', 'together we', 'all of us', or 'we share'.",
    examples: [
      "Together we are {adjective}...",
      "All of us can {verb} {noun}...",
      "We share this {noun}...",
      "We all {verb} in this {noun}...",
      "Together, each of us {verbs}...",
      "We, you and I, {verb} with {noun}...",
    ],
    name: "INCLUSIVE",
  },
  {
    description:
      "Use the exclusive first-person plural or a third-person outgroup reference that explicitly marks the speaker's group as distinct from the addressee. In English signaled by 'we alone', 'we ourselves', 'they (apart from you)', or a third-person subject referring to a separate group.",
    examples: [
      "We {verb} this forward on our own...",
      "We {verb-past} this happen ourselves...",
      "They {verb-past} this without {noun}...",
      "We alone {verb} this {noun}...",
      "On our own, we {verb} with {noun}...",
      "They among themselves {verb} {noun}...",
    ],
    name: "EXCLUSIVE",
  },
];
