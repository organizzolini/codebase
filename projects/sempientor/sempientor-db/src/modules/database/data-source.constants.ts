import "reflect-metadata";

import path from "node:path";

import { createDataSource } from "@codebase/persistence";

import { DATABASE_PROJECT } from "./database.constants";
import { CoinagePart } from "./modules/coinage/coinage-part.entities";
import { Coinage } from "./modules/coinage/coinage.entities";
import { CorpusFrequency } from "./modules/corpus-frequency/corpus-frequency.entities";
import { MorphemeSenseMember } from "./modules/morpheme-sense/morpheme-sense-member.entities";
import { MorphemeSense } from "./modules/morpheme-sense/morpheme-sense.entities";
import { MorphemePartOfSpeech } from "./modules/morpheme/morpheme-part-of-speech.entities";
import { Morpheme } from "./modules/morpheme/morpheme.entities";
import { WordMorpheme } from "./modules/morpheme/word-morpheme.entities";
import { PhonotacticBiphone } from "./modules/phonotactic-segment/phonotactic-biphone.entities";
import { PhonotacticSegment } from "./modules/phonotactic-segment/phonotactic-segment.entities";
import { PhonotacticGap } from "./modules/survey/phonotactic-gap.entities";
import { SemanticGap } from "./modules/survey/semantic-gap.entities";
import { Survey } from "./modules/survey/survey.entities";
import { Pronunciation } from "./modules/word/pronunciation.entities";
import { Sense } from "./modules/word/sense.entities";
import { Word } from "./modules/word/word.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** The lexicon, its morphemes, and the surveys over them. */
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
