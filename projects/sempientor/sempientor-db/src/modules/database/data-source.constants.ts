import "reflect-metadata";

import path from "node:path";

import { createDataSource } from "@codebase/persistence";

import { DATABASE_PROJECT } from "./database.constants";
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

// 🔐 Private Constants

// 🔑 Public Constants

/** The lexicon, its ingestion checkpoints, and the morphemization of its words. */
export const DATABASE_ENTITIES = [
  IngestionCheckpoint,
  Morpheme,
  MorphemeSense,
  MorphemeSenseMember,
  Morphemization,
  MorphemizationPart,
  Pronunciation,
  Sense,
  Word,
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
