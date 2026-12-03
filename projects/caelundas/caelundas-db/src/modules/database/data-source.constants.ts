import "reflect-metadata";

import path from "node:path";

import { createDataSource } from "@codebase/persistence";

import { DATABASE_PROJECT } from "./database.constants";
import { CalendarEventTag } from "./modules/calendar-events/calendar-event-tag.entity";
import { CalendarEvent } from "./modules/calendar-events/calendar-event.entity";
import { Measure } from "./modules/metric-catalog/measure.entity";
import { MetricExpression } from "./modules/metric-catalog/metric-expression.entity";
import { Metric } from "./modules/metric-catalog/metric.entity";
import { CalendarEventFact } from "./modules/metrics/calendar-event-fact.entity";
import { CalendarEventTagSet } from "./modules/metrics/calendar-event-tag-set.entity";
import { DimensionEdge } from "./modules/metrics/dimension-edge.entity";
import { Dimension } from "./modules/metrics/dimension.entity";
import { Filter } from "./modules/metrics/filter.entity";
import { GroupDimension } from "./modules/metrics/group-dimension.entity";
import { Group } from "./modules/metrics/group.entity";
import { ConstellationEdge } from "./modules/night-sky/constellation-edge.entity";
import { Constellation } from "./modules/night-sky/constellation.entity";
import { Star } from "./modules/night-sky/star.entity";
import { SkyfieldConstellationEdge } from "./modules/skyfield/skyfield-constellation-edge.entity";
import { SkyfieldConstellation } from "./modules/skyfield/skyfield-constellation.entity";
import { SkyfieldStar } from "./modules/skyfield/skyfield-star.entity";
import { TagTree } from "./modules/tags/tag-tree.entity";
import { Tag } from "./modules/tags/tag.entity";

/** Tables and views shared by every caelundas-schema app. */
export const DATABASE_ENTITIES = [
  CalendarEvent,
  CalendarEventFact,
  CalendarEventTag,
  CalendarEventTagSet,
  Dimension,
  DimensionEdge,
  Filter,
  Group,
  GroupDimension,
  Measure,
  Metric,
  MetricExpression,
  Constellation,
  ConstellationEdge,
  Star,
  SkyfieldConstellation,
  SkyfieldConstellationEdge,
  SkyfieldStar,
  Tag,
  TagTree,
] as const;

// TypeScript in the source tree, JavaScript where a build writes them.
/** The migrations folder's files. */
export const CAELUNDAS_DATABASE_MIGRATIONS = [
  path.join(import.meta.dirname, "../../../migrations/*-migration.{js,ts}"),
] as const;

// Run from this folder; reads only `CAELUNDAS_POSTGRES_*` and never syncs.
/** TypeORM CLI data source. */
export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
