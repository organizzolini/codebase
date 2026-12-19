import { Injectable } from "@nestjs/common";

import { EventsService } from "../events/events.service";
import { PaginationService } from "../events/modules/pagination/pagination.service";
import { SelectionService } from "../events/modules/selection/selection.service";
import { SortingService } from "../events/modules/sorting/sorting.service";
import { GroupingService } from "../grouping/grouping.service";
import { MeasuresService } from "../metrics/modules/measures/measures.service";
import { TagsService } from "../tags/tags.service";

import { DEFAULT_TIMEZONE } from "./calendar-events.constants";
import { CalendarEventsInputService } from "./modules/calendar-events-input/calendar-events-input.service";
import { CalendarEventsMeasureService } from "./modules/calendar-events-measure/calendar-events-measure.service";

import type { EventRecord } from "../events/events.types";
import type { MetricCatalog } from "../metrics/modules/measures/measures.types";
import type { TagIndex } from "../tags/tags.types";
import type {
  CalendarEventsAnswer,
  CalendarEventsInput,
  ParsedCalendarEventsInput,
  ResolvedSpan,
} from "./calendar-events.types";

/**
 * Serves calendarEvents by composing filtering, grouping, sorting,
 * selection, pagination and metric evaluation.
 */
@Injectable()
export class CalendarEventsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly groupingService: GroupingService,
    private readonly inputService: CalendarEventsInputService,
    private readonly measureService: CalendarEventsMeasureService,
    private readonly measuresService: MeasuresService,
    private readonly paginationService: PaginationService,
    private readonly selectionService: SelectionService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds the paginated eventPage for an ungrouped query.
   */
  private buildEventPage(
    events: readonly EventRecord[],
    parsed: ParsedCalendarEventsInput,
  ): NonNullable<CalendarEventsAnswer["eventPage"]> {
    const cut = this.paginationService.cut(events, parsed.page);

    return {
      nodes: this.selectionService.apply(
        cut.rows,
        parsed.selection.eventSelection,
      ),
      pageInfo: { count: cut.count, limit: cut.limit, page: cut.page },
      totalCount: cut.total,
    };
  }

  /**
   * Builds the paginated first-level groupPage for a grouped query.
   */
  private buildGroupPage(
    events: readonly EventRecord[],
    options: Readonly<{
      catalog: MetricCatalog;
      index: TagIndex;
      parsed: ParsedCalendarEventsInput;
      spanInfo: ResolvedSpan;
      timezone: string;
    }>,
  ): NonNullable<CalendarEventsAnswer["groupPage"]> {
    const { catalog, index, parsed, spanInfo, timezone } = options;
    const tree = this.groupingService.tree(
      events,
      parsed.firstLevel,
      index.keyById,
    );
    const ranks = this.sortingService.rank(
      this.eventsService.rankFacets(index),
    );
    const ordered = this.measureService.orderGroups(tree, {
      catalog,
      clipped: spanInfo.clipped,
      index,
      ranks,
      sort: parsed.sort,
      span: spanInfo.span,
      timezone,
    });
    const cut = this.paginationService.cut(ordered, parsed.page);

    return {
      nodes: cut.rows.map((node) => ({
        key: node.key,
        label: node.label,
        values: this.measureService.measureGroup(node, {
          catalog,
          clipped: spanInfo.clipped,
          columns: parsed.selection.columns,
          index,
          metrics: parsed.selection.metrics,
          span: spanInfo.span,
          tags: parsed.selection.tags,
          timezone,
        }),
      })),
      pageInfo: { count: cut.count, limit: cut.limit, page: cut.page },
      totalCount: cut.total,
    };
  }

  /**
   * Loads the tag index, metric catalog and dataset timezone once.
   */
  private async loadContext(): Promise<{
    catalog: MetricCatalog;
    index: TagIndex;
    timezone: string;
  }> {
    const [index, catalog, dataset] = await Promise.all([
      this.tagsService.index(),
      this.measuresService.getCatalog(),
      this.eventsService.describeDataset(),
    ]);

    return {
      catalog,
      index,
      timezone: dataset?.timezone ?? DEFAULT_TIMEZONE,
    };
  }

  /**
   * Loads filtered events and applies event-level sorting for ungrouped queries.
   */
  private async loadEvents(
    parsed: ParsedCalendarEventsInput,
    index: TagIndex,
  ): Promise<EventRecord[]> {
    const found = await this.eventsService.findEvents(
      { dates: parsed.dates },
      parsed.filter,
      { grouping: parsed.firstLevel, index },
    );

    return !parsed.grouped && parsed.sort.eventLevels.length > 0
      ? this.eventsService.orderEvents(found, parsed.sort.eventLevels, index)
      : found;
  }

  // 🌎 Public Methods

  /**
   * Evaluates one calendarEvents query and returns its paged groups or events.
   */
  public async read(input: CalendarEventsInput): Promise<CalendarEventsAnswer> {
    const { catalog, index, timezone } = await this.loadContext();
    const parsed = this.inputService.parse(input, index, catalog);
    const events = await this.loadEvents(parsed, index);
    const spanInfo = this.measureService.resolveSpan(
      parsed.overlapDates,
      events,
      timezone,
    );
    const values = this.measureService.measureEvents(events, {
      catalog,
      index,
      metrics: parsed.selection.metrics,
      span: spanInfo.span,
    });

    return parsed.grouped
      ? {
          eventPage: null,
          groupPage: this.buildGroupPage(events, {
            catalog,
            index,
            parsed,
            spanInfo,
            timezone,
          }),
          timezone,
          values,
        }
      : {
          eventPage: this.buildEventPage(events, parsed),
          groupPage: null,
          timezone,
          values,
        };
  }
}
