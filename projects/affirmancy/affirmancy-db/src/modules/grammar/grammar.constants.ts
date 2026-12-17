import {
  GRAMMATICAL_FORM_SEEDS,
  GRAMMATICAL_MOOD_SEEDS,
} from "./modules/grammatical-axis/grammatical-axis-first.constants";
import {
  GRAMMATICAL_ASPECT_SEEDS,
  GRAMMATICAL_TENSE_SEEDS,
  GRAMMATICAL_VOICE_SEEDS,
} from "./modules/grammatical-axis/grammatical-axis-second.constants";
import {
  GRAMMATICAL_DEIXIS_SEEDS,
  GRAMMATICAL_NUMBER_SEEDS,
  GRAMMATICAL_PERSON_SEEDS,
  GRAMMATICAL_POLARITY_SEEDS,
} from "./modules/grammatical-axis/grammatical-axis-third.constants";
import {
  GrammaticalAspect,
  GrammaticalDeixis,
  GrammaticalForm,
  GrammaticalMood,
  GrammaticalNumber,
  GrammaticalPerson,
  GrammaticalPolarity,
  GrammaticalTense,
  GrammaticalVoice,
} from "./modules/grammatical-axis/grammatical-axis.entities";
import {
  GrammaticalAspectExample,
  GrammaticalDeixisExample,
  GrammaticalFormExample,
  GrammaticalMoodExample,
  GrammaticalNumberExample,
  GrammaticalPersonExample,
  GrammaticalPolarityExample,
  GrammaticalTenseExample,
  GrammaticalVoiceExample,
} from "./modules/grammatical-axis/grammatical-example.entities";

import type {
  GrammaticalAxisDefinition,
  GrammaticalAxisKey,
} from "./grammar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The nine axes, in the order the Python `Grammar.specifiers` lists them. */
export const GRAMMATICAL_AXES = [
  {
    axis: "form",
    axisEntity: GrammaticalForm,
    exampleEntity: GrammaticalFormExample,
    seeds: GRAMMATICAL_FORM_SEEDS,
  },
  {
    axis: "mood",
    axisEntity: GrammaticalMood,
    exampleEntity: GrammaticalMoodExample,
    seeds: GRAMMATICAL_MOOD_SEEDS,
  },
  {
    axis: "voice",
    axisEntity: GrammaticalVoice,
    exampleEntity: GrammaticalVoiceExample,
    seeds: GRAMMATICAL_VOICE_SEEDS,
  },
  {
    axis: "tense",
    axisEntity: GrammaticalTense,
    exampleEntity: GrammaticalTenseExample,
    seeds: GRAMMATICAL_TENSE_SEEDS,
  },
  {
    axis: "aspect",
    axisEntity: GrammaticalAspect,
    exampleEntity: GrammaticalAspectExample,
    seeds: GRAMMATICAL_ASPECT_SEEDS,
  },
  {
    axis: "person",
    axisEntity: GrammaticalPerson,
    exampleEntity: GrammaticalPersonExample,
    seeds: GRAMMATICAL_PERSON_SEEDS,
  },
  {
    axis: "number",
    axisEntity: GrammaticalNumber,
    exampleEntity: GrammaticalNumberExample,
    seeds: GRAMMATICAL_NUMBER_SEEDS,
  },
  {
    axis: "deixis",
    axisEntity: GrammaticalDeixis,
    exampleEntity: GrammaticalDeixisExample,
    seeds: GRAMMATICAL_DEIXIS_SEEDS,
  },
  {
    axis: "polarity",
    axisEntity: GrammaticalPolarity,
    exampleEntity: GrammaticalPolarityExample,
    seeds: GRAMMATICAL_POLARITY_SEEDS,
  },
] as const satisfies readonly GrammaticalAxisDefinition[];

/** The order a grammar name lists its axis values in. */
export const GRAMMAR_NAME_ORDER: readonly GrammaticalAxisKey[] = [
  "person",
  "number",
  "polarity",
  "deixis",
  "tense",
  "aspect",
  "voice",
  "mood",
  "form",
];
