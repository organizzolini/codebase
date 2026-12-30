import { Injectable } from "@nestjs/common";

import { QueryPathsService } from "@codebase/interface";

import { AttributesService } from "../../../../../attributes/attributes.service";
import { METRIC_ALIASES } from "../../../../../metrics/modules/measures/measures.constants";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { EventsService } from "../../../../events.service";
import { TIMEZONE } from "../../../events-query/events-query.constants";
import { EventsQueryService } from "../../../events-query/events-query.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";

import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type { MetricValueEntity } from "../../../../../metrics/metrics.entities";
import type { MetricCatalog } from "../../../../../metrics/modules/measures/measures.types";
import type {
  EventsQuery,
  EventsRow,
} from "../../../events-query/events-query.types";
import type {
  CalendarEventsAnswer,
  CalendarEventsInputs,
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
    private readonly queryPathsService: QueryPathsService,
    private readonly selectionService: SelectionService,
    private readonly attributesService: AttributesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The page of events of each path's rows, their records read once each: an
   * event may be on several paths' pages.
   */
  private async buildEventPages(
    paths: readonly (readonly EventsRow[])[],
    options: Readonly<{
      index: AttributeIndex;
      parsed: ParsedCalendarEventsInput;
    }>,
  ): Promise<NonNullable<CalendarEventsAnswer["eventPage"]>[]> {
    const { index, parsed } = options;
    // A page with no event still answers one row, its id null.
    const ids = paths.map((rows) =>
      rows.flatMap(({ id }) => (id === null ? [] : [String(id)])),
    );
    const records = await this.eventsService.findRecords(
      [...new Set(ids.flat())],
      index,
    );
    const byId = new Map(records.map((record) => [record.id, record]));

    return paths.map((rows, at) => {
      const total = Number(rows[0]?.["total"] ?? 0);

      return {
        nodes: this.selectionService.apply(
          (ids[at] ?? []).flatMap((id) => byId.get(id) ?? []),
          parsed.selection.eventSelection,
        ),
        pageInfo: this.paginationService.place(total, parsed.page).info,
        totalCount: total,
      };
    });
  }

  /** The page of groups of a path's rows, named and measured. */
  private buildGroupPage(
    rows: readonly EventsRow[],
    options: Readonly<{
      index: AttributeIndex;
      parsed: ParsedCalendarEventsInput;
    }>,
  ): NonNullable<CalendarEventsAnswer["groupPage"]> {
    const { index, parsed } = options;
    // The whole set is one row, which counts no rows beside it.
    const total = Number(rows[0]?.["total"] ?? rows.length);

    return {
      nodes: rows.map((row) => ({
        facets: parsed.grouping.map((facet, at) => {
          const { key, label } = this.groupingService.describe(
            facet,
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
   * Loads the attribute index and metric catalog once.
   */
  private async loadContext(): Promise<{
    catalog: MetricCatalog;
    index: AttributeIndex;
  }> {
    const [index, catalog] = await Promise.all([
      this.attributesService.index(),
      this.measuresService.getCatalog(),
    ]);

    return { catalog, index };
  }

  /** The queries checked, and what their one statement compiles from. */
  private async prepare(input: CalendarEventsInputs): Promise<{
    index: AttributeIndex;
    parsed: ParsedCalendarEventsInput;
    query: EventsQuery;
  }> {
    const context = await this.loadContext();
    const { catalog, index } = context;
    const parsed = this.calendarEventsInputService.parse(input, index, catalog);

    return { index, parsed, query: this.toQuery(parsed, context) };
  }

  /** What the page's statement compiles from. */
  private toQuery(
    parsed: ParsedCalendarEventsInput,
    context: Readonly<{ catalog: MetricCatalog; index: AttributeIndex }>,
  ): EventsQuery {
    const { catalog, index } = context;
    const { grouping, selection } = parsed;
    const grouped = grouping.length > 0;

    return {
      attributes: grouped ? selection.attributes : [],
      catalog,
      columns: grouped ? selection.columns : [],
      dates: parsed.dates,
      filter: parsed.filter,
      grouping,
      index,
      metrics: selection.metrics,
      page: parsed.page,
      paths: parsed.paths,
      sort: parsed.sort,
      spanDates: parsed.spanDates,
      zone: TIMEZONE,
    };
  }

  /** A value per selected name, in order, from a group's row. */
  private toValues(
    row: EventsRow,
    { attributes, columns, names }: ParsedSelection,
  ): GraphQLData<MetricValueEntity>[] {
    return names.map((field) => {
      const attribute = attributes.indexOf(field);
      let column = METRIC_ALIASES[field] ?? field;

      if (columns.includes(field)) {
        column = `distinct_${field}`;
      } else if (attribute !== -1) {
        column = `distinct_attribute${String(attribute)}`;
      }

      // An attribute with no values has no column, and counts none.
      const value = row[column] ?? (attribute === -1 ? null : 0);

      return { field, value: value === null ? null : Number(value) };
    });
  }

  // 🌎 Public Methods

  /** An answer for each query, alike but for their paths, from one statement. */
  public async read(
    input: CalendarEventsInputs,
  ): Promise<CalendarEventsAnswer[]> {
    const { index, parsed, query } = await this.prepare(input);
    const rows = await this.eventsService.query<EventsRow>(
      await this.eventsQueryService.compile(query),
    );
    const paths = this.queryPathsService.rowsOf(rows, query.paths.length);
    const options = { index, parsed };
    const timezone = TIMEZONE;

    if (query.grouping.length === 0 && query.metrics.length === 0) {
      const pages = await this.buildEventPages(paths, options);

      return pages.map((eventPage) => ({
        eventPage,
        groupPage: null,
        timezone,
      }));
    }

    return paths.map((path) => ({
      eventPage: null,
      groupPage: this.buildGroupPage(path, options),
      timezone,
    }));
  }
}
