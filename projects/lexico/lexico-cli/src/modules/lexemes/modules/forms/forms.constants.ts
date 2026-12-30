import {
  AdjectivalForm,
  AdverbForm,
  FiniteVerbForm,
  formCaseValues,
  formGenderValues,
  formGerundCaseValues,
  formMoodValues,
  formNonFiniteTenseValues,
  formNumberValues,
  formPersonValues,
  formSupineCaseValues,
  formTenseValues,
  formVoiceValues,
  GerundForm,
  InfinitiveForm,
  NominalForm,
  type PartOfSpeech,
  SupineForm,
} from "@codebase/lexico-db";

import type { FormLayout, FormStep } from "./forms.types";

// 🔐 Private Constants

const DECLENSION_STEPS: readonly FormStep[] = [
  { attribute: "case", values: formCaseValues },
  { attribute: "number", values: formNumberValues },
];

// 🔑 Public Constants

export const ADJECTIVAL_LAYOUT: FormLayout = {
  createForm: () => new AdjectivalForm(),
  path: [
    { attribute: "gender", values: formGenderValues },
    ...DECLENSION_STEPS,
  ],
};

export const ADVERB_LAYOUT: FormLayout = {
  createForm: () => new AdverbForm(),
  path: ["forms"],
};

export const NOMINAL_LAYOUT: FormLayout = {
  createForm: () => new NominalForm(),
  path: DECLENSION_STEPS,
};

/** The kinds of verb form, nested as Wiktionary's conjugation tables parse. */
export const VERB_LAYOUTS: readonly FormLayout[] = [
  {
    createForm: () => new FiniteVerbForm(),
    path: [
      { attribute: "mood", values: formMoodValues },
      { attribute: "voice", values: formVoiceValues },
      { attribute: "tense", values: formTenseValues },
      { attribute: "number", values: formNumberValues },
      { attribute: "person", values: formPersonValues },
    ],
  },
  {
    createForm: () => new InfinitiveForm(),
    path: [
      "nonFinite",
      { attribute: "tense", values: formNonFiniteTenseValues },
      "infinitive",
      { attribute: "voice", values: formVoiceValues },
    ],
  },
  {
    createForm: () => new GerundForm(),
    path: [
      "verbalNoun",
      "gerund",
      { attribute: "case", values: formGerundCaseValues },
    ],
  },
  {
    createForm: () => new SupineForm(),
    path: [
      "verbalNoun",
      "supine",
      { attribute: "case", values: formSupineCaseValues },
    ],
  },
];

export const adjectivalPartOfSpeechSet: ReadonlySet<PartOfSpeech> =
  new Set<PartOfSpeech>(["adjective", "numeral", "participle", "suffix"]);

export const nominalPartOfSpeechSet: ReadonlySet<PartOfSpeech> =
  new Set<PartOfSpeech>(["determiner", "noun", "pronoun", "properNoun"]);
