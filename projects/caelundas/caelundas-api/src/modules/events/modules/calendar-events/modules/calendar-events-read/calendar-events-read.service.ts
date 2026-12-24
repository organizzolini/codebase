import { Injectable } from "@nestjs/common";

import { METRIC_ALIASES } from "../../../../../metrics/modules/measures/measures.constants";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { TagsService } from "../../../../../tags/tags.service";
import { MILLISECONDS_PER_MINUTE } from "../../../../events.constants";
import { EventsService } from "../../../../events.service";
import { DEFAULT_TIMEZONE } from "../../../events-query/events-query.constants";
import { EventsQueryService } from "../../../events-query/events-query.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";

import type { MetricValueEntity } from "../../../../../metrics/metrics.entities";
import type { MetricCatalog } from "../../../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type {
  EventsQuery,
  EventsRow,
  EventsStatement,
} from "../../../events-query/events-query.types";
import type {
  CalendarEventsAnswer,
  CalendarEventsInput,
  ParsedCalendarEventsInput,
  ParsedSelection,
} from "../../calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves calendarEvents by composing filtering, grouping, sorting,
 * selection, pagination and the statements that answer them.
 */
@Injectable()
export class CalendarEventsReadService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly eventsQueryService: EventsQueryService,
    private readonly groupingService: GroupingService,
    private readonly calendarEventsInputService: CalendarEventsInputService,
    private readonly measuresService: MeasuresService,
    private readonly paginationService: PaginationService,
    private readonly selectionService: SelectionService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  /** The zone last read, and when it was asked for. */
  private zone: null | { askedAt: number; value: Promise<string> } = null;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The page of events of the statement's rows, their records read for it alone.
   */
  private async buildEventPage(
    rows: readonly EventsRow[],
    options: Readonly<{
      index: TagIndex;
      parsed: ParsedCalendarEventsInput;
    }>,
  ): Promise<NonNullable<CalendarEventsAnswer["eventPage"]>> {
    const { index, parsed } = options;
    const total = Number(rows[0]?.["total"] ?? 0);
    const ids = rows.map((row) => String(row["id"]));
    const records = await this.eventsService.findRecords(ids, index);

    return {
      nodes: this.selectionService.apply(
        records,
        parsed.selection.eventSelection,
      ),
      pageInfo: this.paginationService.place(total, parsed.page).info,
      totalCount: total,
    };
  }

  /** The page of groups of the statement's rows, named and measured. */
  private buildGroupPage(
    rows: readonly EventsRow[],
    options: Readonly<{
      index: TagIndex;
      parsed: ParsedCalendarEventsInput;
    }>,
  ): NonNullable<CalendarEventsAnswer["groupPage"]> {
    const { index, parsed } = options;
    // The whole set is one row, which counts no rows beside it.
    const total = Number(rows[0]?.["total"] ?? rows.length);

    return {
      nodes: rows.map((row) => ({
        levels: parsed.grouping.map((level, at) => {
          const { key, label } = this.groupingService.describe(
            level,
            String(row[`k${String(at)}`]),
            index,
          );

          return { key, label };
        }),
        values: this.toValues(row, parsed.selection),
      })),
      pageInfo: this.paginationService.place(total, parsed.page).info,
      totalCount: total,
    };
  }

  /**
   * Loads the tag index and metric catalog once.
   */
  private async loadContext(): Promise<{
    catalog: MetricCatalog;
    index: TagIndex;
  }> {
    const [index, catalog] = await Promise.all([
      this.tagsService.index(),
      this.measuresService.getCatalog(),
    ]);

    return { catalog, index };
  }

  /** The dataset's most common zone, which takes a scan of every event. */
  private async loadZone(): Promise<string> {
    const statement = this.eventsQueryService.compileZone();
    const [row] = await this.run<{ timezone: string }>(statement);

    return row?.timezone ?? DEFAULT_TIMEZONE;
  }

  /**
   * The zone every read is in, kept a minute, as often as the analytical ingest
   * runs; a failed load retries next call.
   */
  private async readZone(): Promise<string> {
    const now = Date.now();

    if (
      this.zone === null ||
      now - this.zone.askedAt >= MILLISECONDS_PER_MINUTE
    ) {
      this.zone = {
        askedAt: now,
        value: this.loadZone().catch((error: unknown) => {
          this.zone = null;

          throw error;
        }),
      };
    }

    return this.zone.value;
  }

  /** Runs one compiled statement. */
  private async run<T extends object = EventsRow>(
    statement: EventsStatement,
  ): Promise<T[]> {
    const { parameters, sql } = statement;

    return this.eventsService.query<T>(sql, parameters);
  }

  /** What the page's statement compiles from. */
  private async toQuery(
    parsed: ParsedCalendarEventsInput,
    context: Readonly<{ catalog: MetricCatalog; index: TagIndex }>,
  ): Promise<EventsQuery> {
    const { catalog, index } = context;
    const { grouping, selection } = parsed;
    const grouped = grouping.length > 0;

    return {
      catalog,
      columns: grouped ? selection.columns : [],
      dates: parsed.dates,
      filter: parsed.filter,
      grouping,
      index,
      metrics: selection.metrics,
      page: parsed.page,
      // Each tag's place in facet order, which sorts by a tag read.
      ranks: this.sortingService.rank(this.eventsService.rankFacets(index)),
      sort: parsed.sort,
      spanDates: parsed.overlapDates,
      tags: grouped ? selection.tags : [],
      zone: await this.readZone(),
    };
  }

  /** A value per selected name, in order, from a group's row. */
  private toValues(
    row: EventsRow,
    { columns, names, tags }: ParsedSelection,
  ): GraphQLData<MetricValueEntity>[] {
    return names.map((field) => {
      const tag = tags.indexOf(field);
      let column = METRIC_ALIASES[field] ?? field;

      if (columns.includes(field)) {
        column = `distinct_${field}`;
      } else if (tag !== -1) {
        column = `distinct_tag${String(tag)}`;
      }

      // A tag with no path beneath it has no column, and counts none.
      const value = row[column] ?? (tag === -1 ? null : 0);

      return { field, value: value === null ? null : Number(value) };
    });
  }

  // 🌎 Public Methods

  /**
   * Evaluates one calendarEvents query: its page of groups or events.
   */
  public async read(input: CalendarEventsInput): Promise<CalendarEventsAnswer> {
    const context = await this.loadContext();
    const { index } = context;
    const parsed = this.calendarEventsInputService.parse(
      input,
      index,
      context.catalog,
    );
    const query = await this.toQuery(parsed, context);
    const rows = await this.run(this.eventsQueryService.compile(query));
    const options = { index, parsed };
    const events =
      query.grouping.length === 0 && parsed.selection.metrics.length === 0;

    return {
      eventPage: events ? await this.buildEventPage(rows, options) : null,
      groupPage: events ? null : this.buildGroupPage(rows, options),
      timezone: query.zone,
    };
  }
}
