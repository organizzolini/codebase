import "reflect-metadata";

import path from "node:path";

import { createDataSource } from "@codebase/persistence";

import { DATABASE_PROJECT } from "./database.constants";
import { Affix, WordAffix } from "./modules/affixes/affixes.entities";
import { Coinage } from "./modules/coinages/coinages.entities";
import { CorpusFrequency } from "./modules/corpus-frequencies/corpus-frequencies.entities";
import {
  IngestionCheckpoint,
  Pronunciation,
  Sense,
  Word,
} from "./modules/lexicon/lexicon.entities";
import {
  MorphemeSense,
  MorphemeSenseMember,
} from "./modules/morpheme-senses/morpheme-senses.entities";
import {
  Morpheme,
  Morphemization,
  MorphemizationPart,
} from "./modules/morphemization/morphemization.entities";
import {
  PhonotacticBiphone,
  PhonotacticSegment,
} from "./modules/phonotactics/phonotactics.entities";
import { ReviewDecision } from "./modules/review-decisions/review-decisions.entities";
import { SemanticCell } from "./modules/semantic-cells/semantic-cells.entities";
import {
  Candidate,
  CandidatePart,
  ModelVerdict,
  Occupancy,
  Survey,
} from "./modules/surveys/surveys.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** The lexicon, the morphemization of its words, and the surveys over them. */
export const DATABASE_ENTITIES = [
  Affix,
  Candidate,
  CandidatePart,
  Coinage,
  CorpusFrequency,
  IngestionCheckpoint,
  ModelVerdict,
  Morpheme,
  MorphemeSense,
  MorphemeSenseMember,
  Morphemization,
  MorphemizationPart,
  Occupancy,
  PhonotacticBiphone,
  PhonotacticSegment,
  Pronunciation,
  ReviewDecision,
  SemanticCell,
  Sense,
  Survey,
  Word,
  WordAffix,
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
