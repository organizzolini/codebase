import type { GrammaticalAxisSeed } from "../../grammar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 5 grammatical form values, exported from `grammars.py`. */
export const GRAMMATICAL_FORM_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    examples: [
      "I am {adjective}...",
      "She {verbs} every {time-unit}...",
      "We {verb} in {noun}...",
      "He {verbs} with {noun}...",
      "They {verb} their {noun}...",
      "I {verb} my {noun} daily...",
    ],
    name: "Finite",
    note: "Use a fully conjugated (finite) verb that agrees with its subject.",
  },
  {
    examples: [
      "To be {adjective}...",
      "To {verb} {adverb}...",
      "To {verb} without {noun}...",
      "To {verb} with {adjective} {noun}...",
      "To {verb} each {noun} fully...",
      "To be {adjective} is to {verb}...",
    ],
    name: "Infinitive",
    note: "Start with the base infinitive: 'To [verb]...' — no subject or conjugation. Objects, complements, and prepositional phrases after 'To [verb]' are all allowed — 'To acknowledge support without doubt' and 'To create a nurturing space with care' are both VALID. The only requirement is that the sentence begins with 'To [infinitive verb]'.",
  },
  {
    examples: [
      "Being {adjective} is {noun}...",
      "{Verbing} {noun} {verbs} {noun}...",
      "{Verbing} with {noun} {verbs} {adjective}...",
      "{Verbing} deeply {verbs} {noun}...",
      "{Verbing} {adjective} {noun} {verbs} {noun}...",
      "{Verbing} each {time-unit} {verbs} my {noun}...",
    ],
    name: "Gerund",
    note: "Begin with a gerund: an -ing verb form that acts as the grammatical SUBJECT of the main clause. Required sentence structure: '[Gerund phrase] [finite main verb] [complement]'. The gerund phrase IS the noun-subject; the sentence MUST have a separate finite verb after it. VALID examples: 'Being present opens doors', 'Trusting yourself builds strength', 'Navigating challenges requires courage', 'Releasing fear allows peace', 'Recognizing truth frees the mind'. The finite verb is the word directly AFTER the gerund phrase (e.g., 'opens', 'builds', 'requires', 'allows', 'frees'). Do NOT write a participial phrase where the -ing word modifies a separate subject (e.g., do NOT write 'Stepping forward, I trust...' or 'Trusting the path, I grow...'). Do NOT write an incomplete phrase without a finite main verb. CRITICAL: ANY affirmation matching '[Gerund -ing phrase] [finite main verb] [complement or object]' is VALID regardless of vocabulary — e.g., 'Giving support creates abundant connection', 'Receiving kindness fosters inner balance', 'Observing growth reveals true value'. Do NOT reject because the vocabulary differs from the provided examples — structure is all that matters.",
  },
  {
    examples: [
      "{Verbing} {adjective}, I {verb-past}...",
      "{Verb-past} in {noun}, I {verb-past}...",
      "Having {verb-past} {noun}, I {verb-past}...",
      "{Verbing} with {noun}, I {verb-past}...",
      "{Verb-past} by {noun}, I {verb-past}...",
      "Having been {adjective}, I {verb-past}...",
    ],
    name: "Participle",
    note: "Begin with a participial phrase (-ing or past-participle as a modifier).",
  },
  {
    examples: [
      "I {verb} forward to {verb} my {noun}...",
      "I {verb-past} here to {verb} {noun}...",
      "I {verb} in order to {verb}...",
      "I {verb} so as to {verb} my {noun}...",
      "I {verb} for the purpose of {verbing}...",
      "I {verb-past} to {verb} {noun}...",
    ],
    name: "Supine",
    note: "Use a purposive infinitive structure.",
  },
];

/** The 22 grammatical mood values, exported from `grammars.py`. */
export const GRAMMATICAL_MOOD_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    examples: [
      "I am {adjective}...",
      "I {verb}...",
      "I {verb} {noun}...",
      "I have {noun} within me...",
      "I know my {noun}...",
      "I carry {noun} wherever I go...",
    ],
    name: "Indicative",
    note: "The default, unmarked mood in English — identified by the absence of any epistemic or deontic modal marker. Morphologically realized by a fully conjugated finite verb (present or past) asserting a proposition directly, with no 'would', 'might', 'if I were', or similar irrealis marker present.",
  },
  {
    examples: [
      "May I be {adjective}...",
      "Might I {verb} {noun}...",
      "Let it be that I am {adjective}...",
      "Were I to {verb}, I would be {adjective}...",
      "I wish I were {adjective}...",
      "If I were to {verb}, all would be {adjective}...",
    ],
    name: "Subjunctive",
    note: "Form using an irrealis marker expressing a wish or hypothetical. In English realized by: the bare-stem verb after 'if' or 'that' where agreement is usually expected ('if I were', 'that it be'), the periphrastic wish form 'I wish I were', or the optative-style 'may [base verb]' / 'might [base verb]' in wishing constructions. The morphological subjunctive ('were', 'be') occurs only in fixed patterns; the lexical forms are far more common.",
  },
  {
    examples: [
      "I would be {adjective} if I {verb-past}...",
      "I would {verb} {noun} if I {verb-past}...",
      "I could {verb} {noun} if I {verb-past}...",
      "If I {verb-past}, I would {verb} {noun}...",
      "I would {verb} with {noun} if given the chance...",
      "Were I {adjective}, I would {verb} even more...",
    ],
    name: "Conditional",
    note: "Form using 'would' in the main clause paired with a conditional premise — either an explicit 'if' clause or an implied condition. In English realized by 'would [base verb]' (main clause) accompanied by a condition expressed with simple past or past perfect ('if I [past]', 'if I had [past participle]', 'if given', 'were I to').",
  },
  {
    examples: [
      "Am I not {adjective}?",
      "Have I not {verb-past} {noun}?",
      "Can I not {verb}?",
      "Do I not {verb} with {noun}?",
      "Is my {noun} not {adjective}?",
      "Shall I not {verb} my own {noun}?",
    ],
    name: "Interrogative",
    note: "CRITICAL: The sentence MUST be a QUESTION and MUST end with '?'. Required patterns: 'Am I not...?', 'Have I not...?', 'Can I not...?', 'Do I not...?'. The '?' at the very end of the sentence is MANDATORY — never omit it. Do NOT write a declarative statement. 'Can' and 'have' are valid finite auxiliaries.",
  },
  {
    examples: [
      "I can {verb}...",
      "I could {verb} {noun}...",
      "I am able to {verb}...",
      "I can {verb} with {noun}...",
      "I am able to {verb} {adjective}...",
      "I could {verb} beyond all {noun}...",
    ],
    name: "Potential",
    note: "CRITICAL: The main predicate MUST begin with 'can', 'could', or 'am/is/are able to'. Valid structures: 'I can [verb]', 'I could [verb]', 'I am able to [verb]'. The verb that follows the auxiliary must be a simple action verb or adjective — keep it direct and simple. Do NOT use complex object clauses like 'I can see that...' or 'I can feel that...' — instead write 'I can see clearly', 'I can feel peace'. Do NOT use a bare indicative verb as the main predicate without a preceding potential auxiliary (e.g., do NOT write 'I trust...' or 'I believe...' as a standalone clause without 'can'/'could'/'able to').",
  },
  {
    examples: [
      "I doubt I am {adjective}...",
      "I question whether I am {adjective}...",
      "I can hardly believe I have {verb-past}...",
      "I wonder if I truly am {adjective}...",
      "Could it be that I {verb} {noun}...",
      "I am uncertain whether I have {verb-past}...",
    ],
    name: "Dubitative",
    note: "Form with an explicit grammatical marker of epistemic doubt — a verb or construction that expresses the speaker's active uncertainty or skepticism about whether the proposition is true. In English realized by 'wonder if', 'doubt', 'question whether', 'can hardly believe', 'uncertain whether', or 'could it be that'.",
  },
  {
    examples: [
      "I must be {adjective}...",
      "I should be {adjective} of {noun}...",
      "I ought to have {noun}...",
      "I suppose I am {adjective}...",
      "It follows that I {verb} {noun}...",
      "Presumably I {verb} more than I realize...",
    ],
    name: "Presumptive",
    note: "Form using an epistemic modal of reasoned inference — the speaker presents the proposition as a logical conclusion drawn from evidence or reasoning. In English realized by 'must', 'should', 'I suppose', 'presumably', or 'it follows that'.",
  },
  {
    examples: [
      "I indeed am {adjective}...",
      "I truly do {verb} in {noun}...",
      "I do {verb} my {noun}...",
      "I absolutely {verb} every {noun}...",
      "I most certainly am {adjective}...",
      "Without question, I {verb} {noun}...",
    ],
    name: "Energetic",
    note: "Form with an overt emphatic marker that asserts the proposition with greater force than a plain indicative. In English realized by emphatic do-support inserted before the main verb ('I do trust', 'I do carry') or by an overt intensifying adverb reinforcing the predicate ('indeed', 'truly', 'absolutely', 'without question', 'most certainly').",
  },
  {
    examples: [
      "I am apparently {verbing}...",
      "It seems I am {adjective}...",
      "I appear to be {adjective}...",
      "Evidently, I {verb} {noun}...",
      "I seem to {verb} with great {noun}...",
      "By all accounts, I am {adjective}...",
    ],
    name: "Inferential",
    note: "Report something inferred from evidence rather than directly witnessed or asserted. In English realized by evidential adverbs or constructions: 'apparently', 'evidently', 'it seems', 'seem to', 'appear to be', or 'by all accounts'.",
  },
  {
    examples: [
      "I might be {adjective}...",
      "Perhaps I am {adjective}...",
      "Maybe I could {verb}...",
      "Possibly I {verb} more than I know...",
      "It could be that I am {adjective}...",
      "Conceivably, I {verb} {noun}...",
    ],
    name: "Speculative",
    note: "Form using an epistemic possibility marker indicating that the proposition is possible but uncertain from the speaker's perspective. In English realized by 'might', 'perhaps', 'maybe', 'possibly', 'conceivably', or 'it could be that'.",
  },
  {
    examples: [
      "Be {adjective}",
      "{Verb} your {noun}",
      "Embrace your {adjective} {noun}",
      "Know the {noun} within yourself",
      "{Verb} {noun} and {verb} your {noun}",
      "{Verb} with {adjective} {noun}",
    ],
    name: "Imperative",
    note: "Use the imperative mood: the main predicate is formed with the base (uninflected) form of the verb — identical to the infinitive without 'to' — with no explicit subject. The addressee ('you') is understood. CRITICAL: ANY sentence beginning with a base-form verb is a valid imperative — there are no restrictions on the verb itself or what follows it. 'Embrace', 'Know', 'Map', 'Honor', 'Manage', 'Share', 'Channel', 'Master', 'Release', 'Trust' are ALL valid imperative verbs. The sentence may optionally open with a single adverb before the main verb; the base verb form still drives the predicate. Multiple imperative verbs may be coordinated with 'and'. Subordinate clauses may use any voice, tense, or person — only the main predicate must be imperative. Do NOT use modal auxiliaries ('should', 'must') or an explicit subject.",
  },
  {
    examples: [
      "Do not {verb} yourself",
      "Never {verb}",
      "Stop {verbing} your {noun}",
      "Refuse to {verb} in {noun}",
      "Do not let {noun} {verb} you",
      "Never allow yourself to {verb}",
    ],
    name: "Prohibitive",
    note: "Form as a negated imperative with an implied second-person subject — the main predicate must be a negative command that explicitly prohibits an action, with no overt subject stated. In English realized by 'do not', 'don't', 'never', 'stop [verb]ing', or 'refuse to'.",
  },
  {
    examples: [
      "Let her {verb} {noun}...",
      "Let him be {adjective}...",
      "Let them {verb} their {noun}...",
      "Let the {noun} {verb}...",
      "Let each {noun} {verb} their own {noun}...",
      "Let all {noun} {verb} in {noun}...",
    ],
    name: "Jussive",
    note: "Form with a third-person directive construction: the main predicate directs a party other than the speaker or addressee to act. In English realized by 'let [third-person subject] [base verb]' (e.g., 'Let her grow', 'Let the light flow', 'Let them find').",
  },
  {
    examples: [
      "Let us be {adjective}...",
      "Let us {verb} this {noun}...",
      "Let us {verb} {noun} together...",
      "Let us {verb} in {noun}...",
      "Let us {verb} one another...",
      "Let us {verb} {adjective} into {noun}...",
    ],
    name: "Hortative",
    note: "Form using a first-person inclusive exhortation. In English realized exclusively by 'let us [base verb]' or its contraction 'let's [base verb]' — the implicit subject is always 'we' encompassing the speaker and addressee together.",
  },
  {
    examples: [
      "May I {verb} {noun}...",
      "If only I could {verb}...",
      "Would that I might {verb} my {noun}...",
      "O that I could {verb} in {noun}...",
      "How I wish I might {verb}...",
      "If only I were {adjective} enough to {verb}...",
    ],
    name: "Optative",
    note: "Express a deep wish, longing, or hope — NOT a request for permission. 'May I [verb]' here means 'I wish that I [verb]' (optative wish), NOT 'Am I allowed to [verb]'. 'If only I could [verb]', 'Would that I might [verb]', and 'May I [verb]' are all valid optative forms expressing yearning. The tone should be longing, aspiration, or heartfelt desire — not a yes/no question about permission.",
  },
  {
    examples: [
      "I will be {adjective}...",
      "I commit to {verbing} every {time-unit}...",
      "I pledge to {verb}...",
      "I vow to {verb} my {noun}...",
      "I promise myself I will {verb}...",
      "I swear to {verb} with all my {noun}...",
    ],
    name: "Commissive",
    note: "Form as a first-person speech act that constitutes the commitment through its utterance. In English realized by explicit performative verbs ('I commit', 'I pledge', 'I vow', 'I promise', 'I swear') or by 'I will' used as a solemn first-person promise rather than a mere prediction.",
  },
  {
    examples: [
      "May you be {verb-past} with {noun}...",
      "May you {verb} {noun}...",
      "May you {verb} and {verb}...",
      "May {noun} be upon you...",
      "May {noun} {verb} through your {noun}...",
      "May your {noun} be {adjective}...",
    ],
    name: "Benedictive",
    note: "Form as a benefactive optative addressed to a second person — the sentence must be structured as a blessing directed toward the addressee. In English realized by 'May you [verb]' or 'May [noun] be upon you'. Distinct from OPTATIVE (a wish for oneself) and JUSSIVE (a directive to a third party).",
  },
  {
    examples: [
      "I was {adjective} that day...",
      "I {verb-past} to the {noun}...",
      "In that moment, I {verb-past}...",
      "Once, I {verb-past} and all was {adjective}...",
      "At that instant, I {verb-past} my {noun}...",
      "I {verb-past} {adverb} in one single act...",
    ],
    name: "Aorist",
    note: "Form the main predicate in simple past tense to present a single discrete event as a bounded whole that occurred at a specific moment — the action is complete and viewed from the outside with no ongoing relevance to the present.",
  },
  {
    examples: [
      "I must be {adjective}...",
      "I ought to {verb} in {noun}...",
      "I owe it to myself to {verb}...",
      "It is my duty to {verb} {noun}...",
      "I am bound to {verb} with {noun}...",
      "I am obligated to {verb} my {noun}...",
    ],
    name: "Debitive",
    note: "Form using a deontic modal or construction of obligation — the action is required of the speaker by duty or moral debt, not merely desired. In English realized by 'must', 'ought to', 'owe it to myself to', 'it is my duty to', 'am bound to', or 'am obligated to'.",
  },
  {
    examples: [
      "I pray to {verb} {noun}...",
      "Grant that I may be {adjective}...",
      "Let me be {adjective} of {noun}...",
      "I beseech that I may {verb} {noun}...",
      "I humbly ask to {verb} in {noun}...",
      "May it be granted that I {verb}...",
    ],
    name: "Precative",
    note: "Form as a petitionary speech act — the sentence must be structured as an earnest entreaty or prayer. In English realized by 'I pray', 'I beseech', 'I humbly ask', 'grant that', or 'may it be granted that'.",
  },
  {
    examples: [
      "I am allowed to be {adjective}...",
      "I permit myself to {verb}...",
      "I give myself permission to {verb}...",
      "I am free to {verb} my {noun}...",
      "I grant myself the right to be {adjective}...",
      "I allow myself to {verb} {adjective}...",
    ],
    name: "Permissive",
    note: "Form using a deontic construction that explicitly licenses the right to act. In English realized by 'I am allowed to', 'I permit myself to', 'I give myself permission to', 'I am free to', or 'I grant myself the right to'.",
  },
  {
    examples: [
      "I need to {verb} in {noun}...",
      "It is necessary that I {verb}...",
      "I must {verb} my {noun}...",
      "It is essential that I {verb} {noun}...",
      "I have to {verb} for my own {noun}...",
      "There is no choice but to {verb} {adjective}...",
    ],
    name: "Necessitative",
    note: "Form using a deontic or alethic modal of necessity — the action is presented as required or unavoidable, not merely desired or intended. In English realized by 'must', 'need to', 'have to', 'it is necessary that', or 'it is essential that'.",
  },
];
