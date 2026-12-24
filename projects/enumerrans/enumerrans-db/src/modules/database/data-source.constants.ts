import "reflect-metadata";

import path from "node:path";

import { createDataSource } from "@codebase/persistence";

import { DATABASE_PROJECT } from "./database.constants";
import {
  OeisSequence,
  Tag,
  TagOeisSequence,
  TagTree,
} from "./modules/catalog/catalog.entities";
import { Measure } from "./modules/measures/measures.entities";
import { Metric, MetricExpression } from "./modules/metrics/metrics.entities";
import {
  AliquotEdge,
  DivisorEdge,
  NumberEntity,
  NumberTag,
} from "./modules/numbers/numbers.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** The entities the database module registers. */
export const DATABASE_ENTITIES = [
  AliquotEdge,
  DivisorEdge,
  Measure,
  Metric,
  MetricExpression,
  NumberEntity,
  NumberTag,
  OeisSequence,
  Tag,
  TagOeisSequence,
  TagTree,
] as const;

// TypeScript in the source tree, JavaScript where a build writes them.
/** The migrations folder's files. */
export const ENUMERRANS_DATABASE_MIGRATIONS = [
  path.join(import.meta.dirname, "../../../migrations/*-migration.{js,ts}"),
] as const;

export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
