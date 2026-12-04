import "reflect-metadata";

import path from "node:path";

import { createDataSource } from "@codebase/persistence";

import { DATABASE_PROJECT } from "./database.constants";
import { CalendarEventTag } from "./modules/calendar-events/calendar-event-tag.entity";
import { CalendarEvent } from "./modules/calendar-events/calendar-event.entity";
import { Dimension } from "./modules/facets/dimension.entity";
import { Filter } from "./modules/facets/filter.entity";
import { GroupDimension } from "./modules/facets/group-dimension.entity";
import { Group } from "./modules/facets/group.entity";
import { TagTree } from "./modules/facets/tag-tree.entity";
import { Tag } from "./modules/facets/tag.entity";
import { CalendarEventFact } from "./modules/facts/calendar-event-fact.entity";
import { CalendarEventTagSet } from "./modules/facts/calendar-event-tag-set.entity";
import { Measure } from "./modules/measures/measure.entity";
import { MetricExpression } from "./modules/metrics/metric-expression.entity";
import { Metric } from "./modules/metrics/metric.entity";
import { ConstellationEdge } from "./modules/skyfield/constellation-edge.entity";
import { Constellation } from "./modules/skyfield/constellation.entity";
import { Star } from "./modules/skyfield/star.entity";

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
