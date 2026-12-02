// ♟️ Constants

import { GrammaticalAspectExample } from "./grammatical-aspect-example.entity";
import { GRAMMATICAL_ASPECT_SEEDS } from "./grammatical-aspect.constants";
import { GrammaticalAspect } from "./grammatical-aspect.entity";
import { GrammaticalDeixisExample } from "./grammatical-deixis-example.entity";
import { GRAMMATICAL_DEIXIS_SEEDS } from "./grammatical-deixis.constants";
import { GrammaticalDeixis } from "./grammatical-deixis.entity";
import { GrammaticalFormExample } from "./grammatical-form-example.entity";
import { GRAMMATICAL_FORM_SEEDS } from "./grammatical-form.constants";
import { GrammaticalForm } from "./grammatical-form.entity";
import { GrammaticalMoodExample } from "./grammatical-mood-example.entity";
import { GRAMMATICAL_MOOD_SEEDS } from "./grammatical-mood.constants";
import { GrammaticalMood } from "./grammatical-mood.entity";
import { GrammaticalNumberExample } from "./grammatical-number-example.entity";
import { GRAMMATICAL_NUMBER_SEEDS } from "./grammatical-number.constants";
import { GrammaticalNumber } from "./grammatical-number.entity";
import { GrammaticalPersonExample } from "./grammatical-person-example.entity";
import { GRAMMATICAL_PERSON_SEEDS } from "./grammatical-person.constants";
import { GrammaticalPerson } from "./grammatical-person.entity";
import { GrammaticalPolarityExample } from "./grammatical-polarity-example.entity";
import { GRAMMATICAL_POLARITY_SEEDS } from "./grammatical-polarity.constants";
import { GrammaticalPolarity } from "./grammatical-polarity.entity";
import { GrammaticalTenseExample } from "./grammatical-tense-example.entity";
import { GRAMMATICAL_TENSE_SEEDS } from "./grammatical-tense.constants";
import { GrammaticalTense } from "./grammatical-tense.entity";
import { GrammaticalVoiceExample } from "./grammatical-voice-example.entity";
import { GRAMMATICAL_VOICE_SEEDS } from "./grammatical-voice.constants";
import { GrammaticalVoice } from "./grammatical-voice.entity";

import type { GrammaticalAxisDefinition } from "./grammar.types";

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
