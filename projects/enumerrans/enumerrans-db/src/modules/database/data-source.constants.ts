import "reflect-metadata";

import path from "node:path";

import { createDataSource } from "@codebase/persistence";

import { DATABASE_PROJECT } from "./database.constants";
import { Measure } from "./modules/measure/measure.entities";
import { MetricExpression } from "./modules/metric/metric-expression.entities";
import { Metric } from "./modules/metric/metric.entities";
import { AliquotEdge } from "./modules/number-entity/aliquot-edge.entities";
import { DivisorEdge } from "./modules/number-entity/divisor-edge.entities";
import { NumberEntity } from "./modules/number-entity/number-entity.entities";
import { NumberTag } from "./modules/number-entity/number-tag.entities";
import { OeisSequence } from "./modules/tag/oeis-sequence.entities";
import { TagOeisSequence } from "./modules/tag/tag-oeis-sequence.entities";
import { TagTree } from "./modules/tag/tag-tree.entities";
import { Tag } from "./modules/tag/tag.entities";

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
