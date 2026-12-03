// ♟️ Constants

import { GrammaticalAspectExample } from "./modules/grammatical-aspect/grammatical-aspect-example.entity";
import { GRAMMATICAL_ASPECT_SEEDS } from "./modules/grammatical-aspect/grammatical-aspect.constants";
import { GrammaticalAspect } from "./modules/grammatical-aspect/grammatical-aspect.entity";
import { GrammaticalDeixisExample } from "./modules/grammatical-deixis/grammatical-deixis-example.entity";
import { GRAMMATICAL_DEIXIS_SEEDS } from "./modules/grammatical-deixis/grammatical-deixis.constants";
import { GrammaticalDeixis } from "./modules/grammatical-deixis/grammatical-deixis.entity";
import { GrammaticalFormExample } from "./modules/grammatical-form/grammatical-form-example.entity";
import { GRAMMATICAL_FORM_SEEDS } from "./modules/grammatical-form/grammatical-form.constants";
import { GrammaticalForm } from "./modules/grammatical-form/grammatical-form.entity";
import { GrammaticalMoodExample } from "./modules/grammatical-mood/grammatical-mood-example.entity";
import { GRAMMATICAL_MOOD_SEEDS } from "./modules/grammatical-mood/grammatical-mood.constants";
import { GrammaticalMood } from "./modules/grammatical-mood/grammatical-mood.entity";
import { GrammaticalNumberExample } from "./modules/grammatical-number/grammatical-number-example.entity";
import { GRAMMATICAL_NUMBER_SEEDS } from "./modules/grammatical-number/grammatical-number.constants";
import { GrammaticalNumber } from "./modules/grammatical-number/grammatical-number.entity";
import { GrammaticalPersonExample } from "./modules/grammatical-person/grammatical-person-example.entity";
import { GRAMMATICAL_PERSON_SEEDS } from "./modules/grammatical-person/grammatical-person.constants";
import { GrammaticalPerson } from "./modules/grammatical-person/grammatical-person.entity";
import { GrammaticalPolarityExample } from "./modules/grammatical-polarity/grammatical-polarity-example.entity";
import { GRAMMATICAL_POLARITY_SEEDS } from "./modules/grammatical-polarity/grammatical-polarity.constants";
import { GrammaticalPolarity } from "./modules/grammatical-polarity/grammatical-polarity.entity";
import { GrammaticalTenseExample } from "./modules/grammatical-tense/grammatical-tense-example.entity";
import { GRAMMATICAL_TENSE_SEEDS } from "./modules/grammatical-tense/grammatical-tense.constants";
import { GrammaticalTense } from "./modules/grammatical-tense/grammatical-tense.entity";
import { GrammaticalVoiceExample } from "./modules/grammatical-voice/grammatical-voice-example.entity";
import { GRAMMATICAL_VOICE_SEEDS } from "./modules/grammatical-voice/grammatical-voice.constants";
import { GrammaticalVoice } from "./modules/grammatical-voice/grammatical-voice.entity";

import type {
  GrammaticalAxisDefinition,
  GrammaticalAxisKey,
} from "./grammar.types";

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
