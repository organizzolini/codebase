import "reflect-metadata";

import path from "node:path";

import { createDataSource } from "@codebase/persistence";

import { DATABASE_PROJECT } from "./database.constants";
import { AttributeTree } from "./modules/attribute/attribute-tree.entities";
import { Attribute } from "./modules/attribute/attribute.entities";
import { CalendarEvent } from "./modules/calendar-event/calendar-event.entities";
import { CalendarEventAttribute } from "./modules/calendar-event/modules/calendar-event-attribute/calendar-event-attribute.entities";
import { ConstellationBoundary } from "./modules/constellation/constellation-boundary.entities";
import { ConstellationEdge } from "./modules/constellation/constellation-edge.entities";
import { Constellation } from "./modules/constellation/constellation.entities";
import { Star } from "./modules/constellation/star.entities";
import { Measure } from "./modules/measure/measure.entities";
import { MetricExpression } from "./modules/metric/metric-expression.entities";
import { Metric } from "./modules/metric/metric.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** Tables and views shared by every caelundas-schema app. */
export const DATABASE_ENTITIES = [
  CalendarEvent,
  CalendarEventAttribute,
  Measure,
  Metric,
  MetricExpression,
  Constellation,
  ConstellationBoundary,
  ConstellationEdge,
  Star,
  Attribute,
  AttributeTree,
] as const;

// TypeScript in the source tree, JavaScript where a build writes them.
/** The migrations folder's files. */
export const CAELUNDAS_DATABASE_MIGRATIONS = [
  path.join(import.meta.dirname, "../../../migrations/*-migration.{js,ts}"),
] as const;

/** The graph entities, whose repositories also walk their graph. */
export const GRAPH_ENTITIES = [Attribute] as const;

/** Every other entity, given the plain TypeORM repository. */
export const PLAIN_ENTITIES = DATABASE_ENTITIES.filter(
  (entity) => !new Set<unknown>(GRAPH_ENTITIES).has(entity),
);

// Run from this folder; reads only `CAELUNDAS_POSTGRES_*` and never syncs.
/** TypeORM CLI data source. */
export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
