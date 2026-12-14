import "reflect-metadata";

import path from "node:path";

import { createDataSource } from "@codebase/persistence";

import { DATABASE_PROJECT } from "./database.constants";
import { Coinage, CoinagePart } from "./modules/coinages/coinages.entities";
import { CorpusFrequency } from "./modules/corpus-frequencies/corpus-frequencies.entities";
import { PhonotacticGap, SemanticGap } from "./modules/gaps/gaps.entities";
import { Pronunciation, Sense, Word } from "./modules/lexicon/lexicon.entities";
import {
  MorphemeSense,
  MorphemeSenseMember,
} from "./modules/morpheme-senses/morpheme-senses.entities";
import {
  Morpheme,
  MorphemePartOfSpeech,
  WordMorpheme,
} from "./modules/morphemes/morphemes.entities";
import {
  PhonotacticBiphone,
  PhonotacticSegment,
} from "./modules/phonotactics/phonotactics.entities";
import { Survey } from "./modules/surveys/surveys.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** The lexicon, the morphemes its words split into, and the surveys over them. */
export const DATABASE_ENTITIES = [
  Coinage,
  CoinagePart,
  CorpusFrequency,
  Morpheme,
  MorphemePartOfSpeech,
  MorphemeSense,
  MorphemeSenseMember,
  PhonotacticBiphone,
  PhonotacticGap,
  PhonotacticSegment,
  Pronunciation,
  SemanticGap,
  Sense,
  Survey,
  Word,
  WordMorpheme,
] as const;

// TypeScript in the source tree, JavaScript where a build writes them.
/** The migrations folder's files. */
export const SEMPIENTOR_DATABASE_MIGRATIONS = [
  path.join(import.meta.dirname, "../../../migrations/*-migration.{js,ts}"),
] as const;

export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
