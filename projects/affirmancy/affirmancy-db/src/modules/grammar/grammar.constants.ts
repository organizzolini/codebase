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
import { GrammaticalAspectExample } from "./modules/grammatical-axis/modules/grammatical-aspect/grammatical-aspect-example.entities";
import { GrammaticalAspect } from "./modules/grammatical-axis/modules/grammatical-aspect/grammatical-aspect.entities";
import { GrammaticalDeixisExample } from "./modules/grammatical-axis/modules/grammatical-deixis/grammatical-deixis-example.entities";
import { GrammaticalDeixis } from "./modules/grammatical-axis/modules/grammatical-deixis/grammatical-deixis.entities";
import { GrammaticalFormExample } from "./modules/grammatical-axis/modules/grammatical-form/grammatical-form-example.entities";
import { GrammaticalForm } from "./modules/grammatical-axis/modules/grammatical-form/grammatical-form.entities";
import { GrammaticalMoodExample } from "./modules/grammatical-axis/modules/grammatical-form/modules/grammatical-mood/grammatical-mood-example.entities";
import { GrammaticalMood } from "./modules/grammatical-axis/modules/grammatical-form/modules/grammatical-mood/grammatical-mood.entities";
import { GrammaticalNumberExample } from "./modules/grammatical-axis/modules/grammatical-number/grammatical-number-example.entities";
import { GrammaticalNumber } from "./modules/grammatical-axis/modules/grammatical-number/grammatical-number.entities";
import { GrammaticalPersonExample } from "./modules/grammatical-axis/modules/grammatical-person/grammatical-person-example.entities";
import { GrammaticalPerson } from "./modules/grammatical-axis/modules/grammatical-person/grammatical-person.entities";
import { GrammaticalPolarityExample } from "./modules/grammatical-axis/modules/grammatical-polarity/grammatical-polarity-example.entities";
import { GrammaticalPolarity } from "./modules/grammatical-axis/modules/grammatical-polarity/grammatical-polarity.entities";
import { GrammaticalTenseExample } from "./modules/grammatical-axis/modules/grammatical-tense/grammatical-tense-example.entities";
import { GrammaticalTense } from "./modules/grammatical-axis/modules/grammatical-tense/grammatical-tense.entities";
import { GrammaticalVoiceExample } from "./modules/grammatical-axis/modules/grammatical-voice/grammatical-voice-example.entities";
import { GrammaticalVoice } from "./modules/grammatical-axis/modules/grammatical-voice/grammatical-voice.entities";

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
