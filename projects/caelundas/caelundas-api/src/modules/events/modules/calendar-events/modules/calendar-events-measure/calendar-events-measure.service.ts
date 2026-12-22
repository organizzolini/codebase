import { Injectable } from "@nestjs/common";

import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { PATH_SEPARATOR } from "../../../../../tags/tags.constants";
import {
  DURATION_COLUMN_ID,
  END_COLUMN_ID,
  NAME_COLUMN_ID,
  START_COLUMN_ID,
  TAG_PREFIX,
} from "../../../grouping/grouping.constants";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { SORT_SIGNS } from "../../../sorting/sorting.constants";
import { SortingService } from "../../../sorting/sorting.service";
import {
  COLUMN_METRIC_PREFIX,
  DEFAULT_TIMEZONE,
  SPAN_METRIC_PREFIX,
  TAG_METRIC_PREFIX,
} from "../../calendar-events.constants";

import { ZonedDaysService } from "./modules/zoned-days/zoned-days.service";

import type { DateRange } from "../../../../../filtering/filtering.types";
import type { MetricValueEntity } from "../../../../../metrics/metrics.entities";
import type { MeasuredSpan } from "../../../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type { EventRecord } from "../../../../events.types";
import type { GroupNode } from "../../../grouping/grouping.types";
import type { TagRanks } from "../../../sorting/sorting.types";
import type {
  CalendarSortLevel,
  DaySpan,
  MeasureEventsContext,
  MeasureGroupContext,
  OrderGroupsContext,
  ResolvedSpan,
} from "../../calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Measures catalog metrics and distinct column/tag counts over calendar events
 * and first-level groups, and orders groups including by catalog metrics.
 */
@Injectable()
export class CalendarEventsMeasureService {
  // 🏗 Dependency Injection

  constructor(
    private readonly groupingPeriodsService: GroupingPeriodsService,
    private readonly measuresService: MeasuresService,
    private readonly sortingService: SortingService,
    private readonly zonedDaysService: ZonedDaysService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Resolves a during-group's day range into epoch milliseconds, clamped when bounded.
   */
  private clipDays(
    days: DateRange,
    options: Readonly<{
      clipped: boolean;
      span: MeasuredSpan;
      timezone: string;
    }>,
  ): MeasuredSpan {
    const rawStart = this.zonedDaysService.readZonedStart(
      days[0],
      options.timezone,
    );
    const rawEnd = this.zonedDaysService.readZonedStart(
      this.zonedDaysService.shiftDay(days[1], 1),
      options.timezone,
    );

    if (!options.clipped) {
      return { end: Math.max(rawStart, rawEnd), start: rawStart };
    }

    const start = Math.max(options.span.start, rawStart);
    const end = Math.min(options.span.end, rawEnd);

    return { end: Math.max(start, end), start };
  }

  /**
   * Compares two groups across mixed catalog-metric and standard sort levels.
   */
  private compareGroupNodes(
    pair: readonly [GroupNode, GroupNode],
    levels: readonly CalendarSortLevel[],
    context: Readonly<{
      ranks: TagRanks;
      valuesById: ReadonlyMap<string, ReadonlyMap<string, null | number>>;
    }>,
  ): number {
    const [left, right] = pair;

    for (const level of levels) {
      const result =
        level.kind === "catalog-metric"
          ? this.compareMetricValues(
              context.valuesById.get(left.id)?.get(level.metric.slug) ?? null,
              context.valuesById.get(right.id)?.get(level.metric.slug) ?? null,
              SORT_SIGNS[level.direction],
            )
          : this.sortingService.compareGroup(level.level, pair, context.ranks);

      if (result !== 0) {
        return result;
      }
    }

    return 0;
  }

  /**
   * Compares two nullable metric values, placing null last regardless of direction.
   */
  private compareMetricValues(
    left: null | number,
    right: null | number,
    sign: number,
  ): number {
    if (left === null || right === null) {
      return Number(left === null) - Number(right === null);
    }

    return sign * (left - right);
  }

  /**
   * Counts distinct values of one column within a group: the group's own count for the name column.
   */
  private countColumn(
    node: GroupNode,
    column: string,
    format: Intl.DateTimeFormat,
  ): number {
    if (column === NAME_COLUMN_ID) {
      return node.count;
    }

    const distinct = new Set<string>();

    for (const event of node.events) {
      const value = this.readColumnValue(event, column, format);

      if (value !== undefined) {
        distinct.add(value);
      }
    }

    return distinct.size;
  }

  /**
   * Counts distinct column and tag values shown by a closed group.
   */
  private countDistinctValues(
    node: GroupNode,
    selection: Readonly<{
      columns: readonly string[];
      tags: readonly string[];
    }>,
    options: Readonly<{ index: TagIndex; timezone: string }>,
  ): GraphQLData<MetricValueEntity>[] {
    if (selection.columns.length === 0 && selection.tags.length === 0) {
      return [];
    }

    const format = new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: options.timezone,
    });
    const counts: GraphQLData<MetricValueEntity>[] = [];

    for (const column of selection.columns) {
      counts.push({
        metric: `${COLUMN_METRIC_PREFIX}${column}`,
        previous: null,
        value: this.countColumn(node, column, format),
      });
    }

    for (const tag of selection.tags) {
      counts.push({
        metric: `${TAG_METRIC_PREFIX}${tag}`,
        previous: null,
        value: this.countTag(node, tag, options.index),
      });
    }

    return counts;
  }

  /**
   * Labels each span's event count as a group value keyed by its first and last day.
   */
  private countSpanValues(
    node: GroupNode,
    spans: readonly DaySpan[],
  ): GraphQLData<MetricValueEntity>[] {
    if (spans.length === 0) {
      return [];
    }

    const counts = this.countSpans(node, spans);

    return spans.map((span, index) => ({
      metric: `${SPAN_METRIC_PREFIX}${span.first}:${span.last}`,
      previous: null,
      value: counts[index] ?? 0,
    }));
  }

  /**
   * Counts distinct sub-paths beneath any path of a tag among a group's events.
   */
  private countTag(node: GroupNode, tag: string, index: TagIndex): number {
    const id = index.idByKey.get(tag.replace(TAG_PREFIX, ""));
    const paths = id === undefined ? [] : (index.paths.get(id) ?? []);

    if (paths.length === 0) {
      return 0;
    }

    const prefixes = paths.map(({ path }) => `${path}${PATH_SEPARATOR}`);
    const distinct = new Set<string>();

    for (const event of node.events) {
      for (const eventTag of event.tags) {
        for (const beneath of prefixes) {
          if (eventTag.path.startsWith(beneath)) {
            distinct.add(eventTag.path.slice(beneath.length));
          }
        }
      }
    }

    return distinct.size;
  }

  /**
   * How many of the given event day ranges run through a span.
   */
  private countThrough(days: readonly DaySpan[], span: DaySpan): number {
    return days.filter(
      (eventDays) =>
        eventDays.first <= span.first && eventDays.last >= span.last,
    ).length;
  }

  /**
   * Evaluates a list of catalog metrics over events, clipping to a group's days when present.
   */
  private evaluateMetrics(
    events: readonly EventRecord[],
    context: MeasureEventsContext &
      Readonly<{ clipped: boolean; timezone: string }>,
    days?: DateRange,
  ): GraphQLData<MetricValueEntity>[] {
    if (context.metrics.length === 0) {
      return [];
    }

    const span =
      days === undefined
        ? context.span
        : this.clipDays(days, {
            clipped: context.clipped,
            span: context.span,
            timezone: context.timezone,
          });
    const aggregateContext = {
      index: context.index,
      isPeriod: days !== undefined,
      span,
      tagRoot: null,
    };

    return context.metrics.map((metric) => ({
      metric: metric.slug,
      previous: null,
      value: this.measuresService.evaluate(
        metric.expression,
        context.catalog,
        (measure) =>
          this.measuresService.aggregate(measure, events, aggregateContext),
      ),
    }));
  }

  /**
   * Measures sort-only catalog metrics for each group node, indexed by node id.
   */
  private measureSortMetrics(
    nodes: readonly GroupNode[],
    context: OrderGroupsContext,
  ): Map<string, Map<string, null | number>> {
    const byId = new Map<string, Map<string, null | number>>();

    for (const node of nodes) {
      const measured = this.evaluateMetrics(
        node.events,
        {
          catalog: context.catalog,
          clipped: context.clipped,
          index: context.index,
          metrics: context.sort.sortMetrics,
          span: context.span,
          timezone: context.timezone,
        },
        node.days,
      );
      const map = new Map<string, null | number>();

      for (const entry of measured) {
        map.set(entry.metric, entry.value);
      }

      byId.set(node.id, map);
    }

    return byId;
  }

  /**
   * One event's value in a column, "open" for an open edge, or undefined for other columns.
   */
  private readColumnValue(
    event: EventRecord,
    column: string,
    format: Intl.DateTimeFormat,
  ): string | undefined {
    if (column === DURATION_COLUMN_ID) {
      return String(event.durationMinutes ?? "open");
    }

    if (column !== END_COLUMN_ID && column !== START_COLUMN_ID) {
      return undefined;
    }

    const instant = column === END_COLUMN_ID ? event.end : event.start;

    return instant === null ? "open" : format.format(instant);
  }

  /**
   * The local days an event starts on and ends its last moment on, in its own zone: an open edge is the infinity it is stored as, which sorts outside every day.
   */
  private readEventDays(event: EventRecord): DaySpan {
    const { end, timezone } = event;
    const start = event.start?.getTime() ?? Number.NEGATIVE_INFINITY;

    return {
      first:
        event.start === null
          ? "-infinity"
          : this.zonedDaysService.readLocalDay(start, timezone),
      last:
        end === null
          ? "infinity"
          : this.zonedDaysService.readLocalDay(
              Math.max(start, end.getTime() - 1),
              timezone,
            ),
    };
  }

  /**
   * Converts a local date range to an epoch-millisecond span.
   */
  private toSpan(dates: DateRange, timezone: string): MeasuredSpan {
    const start = this.zonedDaysService.readZonedStart(dates[0], timezone);
    const end = this.zonedDaysService.readZonedStart(
      this.zonedDaysService.shiftDay(dates[1], 1),
      timezone,
    );

    return { end, start };
  }

  // 🌎 Public Methods

  /**
   * Counts a group's events running through each span, one value per span in the order asked.
   */
  public countSpans(node: GroupNode, spans: readonly DaySpan[]): number[] {
    if (spans.length === 0) {
      return [];
    }

    // Read once for all spans.
    const days = node.events.map((event) => this.readEventDays(event));

    return spans.map((span) => this.countThrough(days, span));
  }

  /**
   * Evaluates selected catalog metrics over the whole filtered event set.
   */
  public measureEvents(
    events: readonly EventRecord[],
    context: MeasureEventsContext,
  ): GraphQLData<MetricValueEntity>[] {
    return this.evaluateMetrics(events, {
      ...context,
      clipped: false,
      timezone: DEFAULT_TIMEZONE,
    });
  }

  /**
   * Evaluates selected catalog metrics plus distinct column/tag counts for one group.
   */
  public measureGroup(
    node: GroupNode,
    context: MeasureGroupContext,
  ): GraphQLData<MetricValueEntity>[] {
    return [
      ...this.evaluateMetrics(node.events, context, node.days),
      ...this.countDistinctValues(
        node,
        { columns: context.columns, tags: context.tags },
        { index: context.index, timezone: context.timezone },
      ),
      ...this.countSpanValues(node, context.spans),
    ];
  }

  /**
   * Orders first-level groups using standard sort levels and any catalog metric levels.
   */
  public orderGroups(
    nodes: readonly GroupNode[],
    context: OrderGroupsContext,
  ): GroupNode[] {
    if (context.sort.groupLevels.length === 0) {
      return [...nodes];
    }

    if (context.sort.sortMetrics.length === 0) {
      return this.sortingService.orderGroups(
        nodes,
        context.sort.eventLevels,
        context.ranks,
      );
    }

    const valuesById = this.measureSortMetrics(nodes, context);

    return nodes.toSorted((left, right) =>
      this.compareGroupNodes([left, right], context.sort.groupLevels, {
        ranks: context.ranks,
        valuesById,
      }),
    );
  }

  /**
   * Resolves the measurement span from the filter dates or the loaded events' day bounds.
   */
  public resolveSpan(
    dates: DateRange | null,
    events: readonly EventRecord[],
    timezone: string,
  ): ResolvedSpan {
    if (dates !== null) {
      return { clipped: true, span: this.toSpan(dates, timezone) };
    }

    const bounds = this.groupingPeriodsService.boundDays(events);

    return {
      clipped: false,
      span:
        bounds === null ? { end: 0, start: 0 } : this.toSpan(bounds, timezone),
    };
  }
}
