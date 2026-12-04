import { Inject, Injectable } from "@nestjs/common";
import { InjectEntityManager } from "@nestjs/typeorm";
import { EntityManager } from "typeorm";

import { FilteringService } from "../filtering/filtering.service";
import { GroupingService } from "../grouping/grouping.service";
import { SortingService } from "../sorting/sorting.service";
import { facetRowSchema } from "../tags/tags.constants";
import { TagsService } from "../tags/tags.service";

import {
  DATASET_SQL,
  datasetRowSchema,
  eventRowSchema,
  EVENTS_IN_PERIOD_SQL,
  FACETS_SQL,
  groupKeysSchema,
} from "./events.constants";

import type { EventFilterGroup } from "../filtering/filtering.types";
import type { EventGroupLevel, GroupNode } from "../grouping/grouping.types";
import type { PeriodInput } from "../layouts/modules/periods/period-input.entities";
import type { SortLevel } from "../sorting/sorting.types";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { EventsDatasetEntity } from "./events.entities";
import type { EventsReadOptions } from "./events.types";
import type { CalendarEventEntity } from "./modules/calendar-event/calendar-event.entities";
import type { z } from "zod";

/**
 * Reads the calendar's events, tag facets and dataset span. Every read is a
 * SQL statement against the Caelundas Postgres, whose rows are validated
 * before they leave the service.
 */
@Injectable()
export class EventsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectEntityManager() private readonly manager: EntityManager,
    @Inject(FilteringService)
    private readonly filterService: FilteringService,
    @Inject(GroupingService)
    private readonly groupingService: GroupingService,
    @Inject(SortingService) private readonly sortingService: SortingService,
    @Inject(TagsService) private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Formats an instant as the ISO 8601 text Postgres reads as a timestamptz.
   */
  private toIsoString(instant: Date | string): string {
    return new Date(instant).toISOString();
  }

  // 🌎 Public Methods

  /**
   * The span and zone of the whole dataset, or null when it holds no event.
   */
  public async describeDataset(): Promise<EventsDatasetEntity | null> {
    const rows = await this.select(DATASET_SQL, [], datasetRowSchema);

    return rows.at(0) ?? null;
  }

  /**
   * Events overlapping the period and meeting the filter, earliest
   * first, with their tags and group keys.
   */
  public async findEvents(
    period: PeriodInput,
    filter?: EventFilterGroup | null,
    options: EventsReadOptions = {},
  ): Promise<CalendarEventEntity[]> {
    const { grouping = [] } = options;
    const compiled = this.filterService.compile(filter, 2);
    const filterParameters = compiled?.parameters ?? [];
    const groups = this.groupingService.compile(
      grouping,
      2 + filterParameters.length,
    );
    const rows = await this.select(
      EVENTS_IN_PERIOD_SQL.replace("{filter}", () =>
        compiled === null ? "" : `and ${compiled.sql}`,
      ).replace("{groups}", () => groups.sql),
      [
        this.toIsoString(period.end),
        this.toIsoString(period.start),
        ...filterParameters,
        ...groups.parameters,
      ],
      eventRowSchema,
    );

    return rows.map((row) => ({
      durationMinutes: row.duration_minutes,
      end: row.end,
      groups: grouping.map((_, level) =>
        groupKeysSchema.parse(row[`group_${String(level)}`]),
      ),
      id: row.id,
      name: row.name,
      note: row.note,
      start: row.start,
      startLocalDay: row.start_local_day,
      startLocalHour: row.start_local_hour,
      tags: row.tags,
      timezone: row.timezone,
    }));
  }

  /**
   * Every tag root and its tags, counting events in the period and filter.
   */
  public async findFacets(
    period?: PeriodInput,
    filter?: EventFilterGroup | null,
  ): Promise<EventFacetEntity[]> {
    const compiled = this.filterService.compile(filter, 2);
    const rows = await this.select(
      FACETS_SQL.replace("{filter}", () =>
        compiled === null ? "" : `and ${compiled.sql}`,
      ),
      [
        period === undefined ? null : this.toIsoString(period.end),
        period === undefined ? null : this.toIsoString(period.start),
        ...(compiled?.parameters ?? []),
      ],
      facetRowSchema,
    );

    return this.tagsService.toFacets(rows);
  }

  /**
   * The groups the events in a period fall in, as a tree a level each, with
   * every level ordered by the sort; each group counts its distinct events.
   */
  public async findGroups(
    period: PeriodInput,
    filter: EventFilterGroup | null | undefined,
    options: Readonly<{
      grouping: readonly EventGroupLevel[];
      sort: readonly SortLevel[];
    }>,
  ): Promise<GroupNode[]> {
    const { grouping, sort } = options;

    if (grouping.length === 0) {
      return [];
    }

    return this.orderGroups(
      await this.findEvents(period, filter, { grouping }),
      grouping,
      sort,
    );
  }

  /**
   * The events ordered by the sort, ties in the order they came in; the
   * tag ranks are read only for a sort by a tag.
   */
  public async orderEvents(
    events: readonly CalendarEventEntity[],
    sort: readonly SortLevel[],
  ): Promise<CalendarEventEntity[]> {
    const facets = sort.some((level) => level.key === "tag")
      ? await this.findFacets()
      : [];

    return this.sortingService.orderEvents(
      events,
      sort,
      this.sortingService.rank(facets),
    );
  }

  /**
   * The groups the events fall in, as a tree a level each, every level
   * ordered by the sort; each group counts its distinct events.
   */
  public async orderGroups(
    events: readonly CalendarEventEntity[],
    grouping: readonly EventGroupLevel[],
    sort: readonly SortLevel[],
  ): Promise<GroupNode[]> {
    if (grouping.length === 0) {
      return [];
    }

    const facets = await this.findFacets();
    const names = new Map<string, string>();

    for (const facet of facets) {
      names.set(facet.id, facet.name);

      for (const value of facet.values) {
        names.set(value.id, value.name);
      }
    }

    return this.sortingService.orderGroups(
      this.groupingService.tree(events, grouping, names),
      sort,
      this.sortingService.rank(facets),
    );
  }

  /**
   * Runs one statement and parses each row with `schema`, failing on
   * unexpected shapes.
   */
  public async select<Row>(
    sql: string,
    parameters: readonly unknown[],
    schema: z.ZodType<Row>,
  ): Promise<Row[]> {
    const rows = await this.manager.query<unknown[]>(sql, [...parameters]);

    return rows.map((row) => schema.parse(row));
  }
}
