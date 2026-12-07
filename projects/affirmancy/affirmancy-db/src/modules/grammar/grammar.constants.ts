import { GrammaticalDeixisExample } from "./modules/clausal-axes/modules/grammatical-deixis/grammatical-deixis-example.entities";
import { GRAMMATICAL_DEIXIS_SEEDS } from "./modules/clausal-axes/modules/grammatical-deixis/grammatical-deixis.constants";
import { GrammaticalDeixis } from "./modules/clausal-axes/modules/grammatical-deixis/grammatical-deixis.entities";
import { GrammaticalNumberExample } from "./modules/clausal-axes/modules/grammatical-number/grammatical-number-example.entities";
import { GRAMMATICAL_NUMBER_SEEDS } from "./modules/clausal-axes/modules/grammatical-number/grammatical-number.constants";
import { GrammaticalNumber } from "./modules/clausal-axes/modules/grammatical-number/grammatical-number.entities";
import { GrammaticalPersonExample } from "./modules/clausal-axes/modules/grammatical-person/grammatical-person-example.entities";
import { GRAMMATICAL_PERSON_SEEDS } from "./modules/clausal-axes/modules/grammatical-person/grammatical-person.constants";
import { GrammaticalPerson } from "./modules/clausal-axes/modules/grammatical-person/grammatical-person.entities";
import { GrammaticalPolarityExample } from "./modules/clausal-axes/modules/grammatical-polarity/grammatical-polarity-example.entities";
import { GRAMMATICAL_POLARITY_SEEDS } from "./modules/clausal-axes/modules/grammatical-polarity/grammatical-polarity.constants";
import { GrammaticalPolarity } from "./modules/clausal-axes/modules/grammatical-polarity/grammatical-polarity.entities";
import { GrammaticalAspectExample } from "./modules/verbal-axes/modules/grammatical-aspect/grammatical-aspect-example.entities";
import { GRAMMATICAL_ASPECT_SEEDS } from "./modules/verbal-axes/modules/grammatical-aspect/grammatical-aspect.constants";
import { GrammaticalAspect } from "./modules/verbal-axes/modules/grammatical-aspect/grammatical-aspect.entities";
import { GrammaticalFormExample } from "./modules/verbal-axes/modules/grammatical-form/grammatical-form-example.entities";
import { GRAMMATICAL_FORM_SEEDS } from "./modules/verbal-axes/modules/grammatical-form/grammatical-form.constants";
import { GrammaticalForm } from "./modules/verbal-axes/modules/grammatical-form/grammatical-form.entities";
import { GrammaticalMoodExample } from "./modules/verbal-axes/modules/grammatical-mood/grammatical-mood-example.entities";
import { GRAMMATICAL_MOOD_SEEDS } from "./modules/verbal-axes/modules/grammatical-mood/grammatical-mood.constants";
import { GrammaticalMood } from "./modules/verbal-axes/modules/grammatical-mood/grammatical-mood.entities";
import { GrammaticalTenseExample } from "./modules/verbal-axes/modules/grammatical-tense/grammatical-tense-example.entities";
import { GRAMMATICAL_TENSE_SEEDS } from "./modules/verbal-axes/modules/grammatical-tense/grammatical-tense.constants";
import { GrammaticalTense } from "./modules/verbal-axes/modules/grammatical-tense/grammatical-tense.entities";
import { GrammaticalVoiceExample } from "./modules/verbal-axes/modules/grammatical-voice/grammatical-voice-example.entities";
import { GRAMMATICAL_VOICE_SEEDS } from "./modules/verbal-axes/modules/grammatical-voice/grammatical-voice.constants";
import { GrammaticalVoice } from "./modules/verbal-axes/modules/grammatical-voice/grammatical-voice.entities";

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
