import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";

import { Migration1796187042525 } from "../../../migrations/1796187042525-migration";
import { Migration1796187965183 } from "../../../migrations/1796187965183-migration";
import { GrammaticalAspectExample } from "../grammar/grammatical-aspect-example.entity";
import { GrammaticalAspect } from "../grammar/grammatical-aspect.entity";
import { GrammaticalCombinationExample } from "../grammar/grammatical-combination-example.entity";
import { GrammaticalCombination } from "../grammar/grammatical-combination.entity";
import { GrammaticalDeixisExample } from "../grammar/grammatical-deixis-example.entity";
import { GrammaticalDeixis } from "../grammar/grammatical-deixis.entity";
import { GrammaticalFormExample } from "../grammar/grammatical-form-example.entity";
import { GrammaticalForm } from "../grammar/grammatical-form.entity";
import { GrammaticalMoodExample } from "../grammar/grammatical-mood-example.entity";
import { GrammaticalMood } from "../grammar/grammatical-mood.entity";
import { GrammaticalNumberExample } from "../grammar/grammatical-number-example.entity";
import { GrammaticalNumber } from "../grammar/grammatical-number.entity";
import { GrammaticalPersonExample } from "../grammar/grammatical-person-example.entity";
import { GrammaticalPerson } from "../grammar/grammatical-person.entity";
import { GrammaticalPolarityExample } from "../grammar/grammatical-polarity-example.entity";
import { GrammaticalPolarity } from "../grammar/grammatical-polarity.entity";
import { GrammaticalTenseExample } from "../grammar/grammatical-tense-example.entity";
import { GrammaticalTense } from "../grammar/grammatical-tense.entity";
import { GrammaticalVoiceExample } from "../grammar/grammatical-voice-example.entity";
import { GrammaticalVoice } from "../grammar/grammatical-voice.entity";
import { SubjectCategory } from "../subject/subject-category.entity";
import { Subject } from "../subject/subject.entity";

import { DATABASE_PROJECT } from "./database.constants";

export const DATABASE_ENTITIES = [
  GrammaticalAspect,
  GrammaticalAspectExample,
  GrammaticalDeixis,
  GrammaticalDeixisExample,
  GrammaticalForm,
  GrammaticalFormExample,
  GrammaticalMood,
  GrammaticalMoodExample,
  GrammaticalNumber,
  GrammaticalNumberExample,
  GrammaticalPerson,
  GrammaticalPersonExample,
  GrammaticalPolarity,
  GrammaticalPolarityExample,
  GrammaticalTense,
  GrammaticalTenseExample,
  GrammaticalVoice,
  GrammaticalVoiceExample,
  GrammaticalCombination,
  GrammaticalCombinationExample,
  SubjectCategory,
  Subject,
] as const;

/** Every migration, for the test harness; the runtime runs none. */
export const AFFIRMANCY_DATABASE_MIGRATIONS = [
  Migration1796187042525,
  Migration1796187965183,
] as const;

export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
