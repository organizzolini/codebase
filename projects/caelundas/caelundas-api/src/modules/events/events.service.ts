import { Inject, Injectable } from "@nestjs/common";
import { InjectEntityManager } from "@nestjs/typeorm";
import { EntityManager } from "typeorm";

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
import { EventFilterService } from "./modules/filtering/event-filter.service";
import { EventGroupingService } from "./modules/grouping/event-grouping.service";
import { PresetsService } from "./modules/presets/presets.service";
import { LAYOUT_WINDOWS } from "./modules/windows/windows.constants";
import { WindowsService } from "./modules/windows/windows.service";

import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { EventsDatasetEntity } from "./events.entities";
import type { EventsReadOptions } from "./events.types";
import type { CalendarEventEntity } from "./modules/calendar-event/calendar-event.entities";
import type { EventFilterGroup } from "./modules/filtering/event-filter.types";
import type { ResolvedPreset } from "./modules/presets/presets.types";
import type { PeriodInput } from "./modules/windows/period-input.entities";
import type { WindowsArguments } from "./modules/windows/windows-arguments.entities";
import type { Windows } from "./modules/windows/windows.types";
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
    @Inject(EventFilterService)
    private readonly filterService: EventFilterService,
    @Inject(EventGroupingService)
    private readonly groupingService: EventGroupingService,
    @Inject(PresetsService) private readonly presetsService: PresetsService,
    @Inject(TagsService) private readonly tagsService: TagsService,
    @Inject(WindowsService) private readonly windowsService: WindowsService,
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
   * The named presets resolved against the tags the whole
   * dataset has, in menu order.
   */
  public async findPresets(): Promise<ResolvedPreset[]> {
    return this.presetsService.resolve(await this.findFacets());
  }

  /**
   * The days a calendar view or a timeline scale shows around a day, and the
   * period of events to read for them.
   */
  public findWindows(args: WindowsArguments): Windows {
    const window = args.layout ? LAYOUT_WINDOWS[args.layout] : args.window;

    return this.windowsService.getWindows(window, new Date(args.anchor), {
      agendaDays: args.agendaDays,
      scale: args.scale,
    });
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
