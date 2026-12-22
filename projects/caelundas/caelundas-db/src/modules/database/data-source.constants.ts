import "reflect-metadata";

import path from "node:path";

import { createDataSource } from "@codebase/persistence";

import { DATABASE_PROJECT } from "./database.constants";
import {
  CalendarEvent,
  CalendarEventTag,
} from "./modules/calendar-events/calendar-events.entities";
import {
  Dimension,
  Filter,
  Group,
  GroupDimension,
  Tag,
  TagTree,
} from "./modules/facets/facets.entities";
import {
  CalendarEventFact,
  CalendarEventTagSet,
} from "./modules/facts/facts.entities";
import { Measure } from "./modules/measures/measures.entities";
import { Metric, MetricExpression } from "./modules/metrics/metrics.entities";
import {
  Constellation,
  ConstellationBoundary,
  ConstellationEdge,
  Star,
} from "./modules/skyfield/skyfield.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** Tables and views shared by every caelundas-schema app. */
export const DATABASE_ENTITIES = [
  CalendarEvent,
  CalendarEventFact,
  CalendarEventTag,
  CalendarEventTagSet,
  Dimension,
  Filter,
  Group,
  GroupDimension,
  Measure,
  Metric,
  MetricExpression,
  Constellation,
  ConstellationBoundary,
  ConstellationEdge,
  Star,
  Tag,
  TagTree,
] as const;

// TypeScript in the source tree, JavaScript where a build writes them.
/** The migrations folder's files. */
export const CAELUNDAS_DATABASE_MIGRATIONS = [
  path.join(import.meta.dirname, "../../../migrations/*-migration.{js,ts}"),
] as const;

/** The graph entities, whose repositories also walk their graph. */
export const GRAPH_ENTITIES = [Dimension, Tag] as const;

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
