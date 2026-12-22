import { Injectable } from "@nestjs/common";

import {
  EMPTY_VALUES,
  PERIOD_AGGREGATES,
} from "../../../../../metrics/modules/measures/measures.constants";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import {
  ALL_TAGS_FIELD,
  DURING_FIELD_PREFIX,
} from "../../../grouping/grouping.constants";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { SORT_SIGNS } from "../../../sorting/sorting.constants";
import { SortingService } from "../../../sorting/sorting.service";
import {
  COLUMN_METRIC_PREFIX,
  DAY_METRIC_PREFIX,
  SPAN_METRIC_PREFIX,
  TAG_METRIC_PREFIX,
} from "../../calendar-events.constants";

import type { MetricValueEntity } from "../../../../../metrics/metrics.entities";
import type {
  CatalogMeasure,
  CatalogMetric,
} from "../../../../../metrics/modules/measures/measures.types";
import type { EventsRow } from "../../../events-query/events-query.types";
import type {
  EventGroupLevel,
  GroupMeasures,
  GroupNode,
} from "../../../grouping/grouping.types";
import type { TagRanks } from "../../../sorting/sorting.types";
import type {
  CalendarSortLevel,
  MeasureContext,
  MeasuredRows,
  ParsedCalendarSort,
} from "../../calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the measured rows of a calendar events statement into the whole set's
 * and each first-level group's numbers, and orders the groups.
 */
@Injectable()
export class CalendarEventsMeasureService {
  // 🏗 Dependency Injection

  constructor(
    private readonly measuresService: MeasuresService,
    private readonly periodsService: GroupingPeriodsService,
    private readonly sortingService: SortingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Appends to each group its events per day, in day order. */
  private appendDays(
    groups: ReadonlyMap<string, GroupMeasures>,
    rows: readonly EventsRow[],
  ): void {
    const prefix = `${DURING_FIELD_PREFIX}day_`;
    const days = rows.filter((row) => row["part"] === "day");

    for (const row of days.toSorted((left, right) =>
      String(left["day"]).localeCompare(String(right["day"])),
    )) {
      groups.get(this.toKey(row))?.values.push({
        metric: `${DAY_METRIC_PREFIX}${String(row["day"]).slice(prefix.length).replaceAll("_", "-")}`,
        previous: null,
        value: Number(row["n"]),
      });
    }
  }

  /**
   * Compares two groups across mixed catalog-metric and standard sort levels.
   */
  private compareGroupNodes(
    pair: readonly [GroupNode, GroupNode],
    levels: readonly CalendarSortLevel[],
    ranks: TagRanks,
  ): number {
    const [left, right] = pair;

    for (const level of levels) {
      const result =
        level.kind === "catalog-metric"
          ? this.compareMetricValues(
              left.sortValues.get(level.metric.slug) ?? null,
              right.sortValues.get(level.metric.slug) ?? null,
              SORT_SIGNS[level.direction],
            )
          : this.sortingService.compareGroup(level.level, pair, ranks);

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

  /** A row's group key: its `k` less the mark that tells it from the whole. */
  private toKey(row: EventsRow): string {
    return String(row["k"]).slice(1);
  }

  /** One group's numbers from its row of the statement. */
  private toMeasures(
    row: EventsRow | undefined,
    context: MeasureContext,
  ): GroupMeasures {
    const { catalog, span } = context;
    const isPeriod =
      row !== undefined &&
      context.isSpanned &&
      this.toKey(row).startsWith(DURING_FIELD_PREFIX);
    const read = (name: string): null | number => {
      const column = context.statementColumns.get(name);
      const value = column === undefined ? null : (row?.[column] ?? null);

      return value === null ? null : Number(value);
    };
    const readMeasure = (measure: CatalogMeasure): null | number => {
      const variant = isPeriod ? PERIOD_AGGREGATES[measure.slug] : undefined;
      const kind = variant ?? measure.aggregate;

      if (kind === "period" && row === undefined) {
        return (span.end - span.start) / 60_000;
      }

      const value = read(
        variant === undefined ? measure.slug : `period:${measure.slug}`,
      );

      return value ?? EMPTY_VALUES[kind];
    };
    const evaluate = (
      metric: CatalogMetric,
    ): GraphQLData<MetricValueEntity> => ({
      metric: metric.slug,
      previous: null,
      value: this.measuresService.evaluate(
        metric.expression,
        catalog,
        readMeasure,
      ),
    });
    const counts = [
      ...context.columns.map((column) => `${COLUMN_METRIC_PREFIX}${column}`),
      ...context.tags.map((tag) => `${TAG_METRIC_PREFIX}${tag}`),
      ...context.spans.map(
        ({ first, last }) => `${SPAN_METRIC_PREFIX}${first}:${last}`,
      ),
    ].map((metric) => ({
      metric,
      previous: null,
      value: read(metric) ?? 0,
    }));

    return {
      count: Number(row?.["events"] ?? 0),
      duration: Number(row?.["minutes"] ?? 0),
      end: Number(row?.["first_end"] ?? 0),
      places: new Map(
        context.sortTags.flatMap((tag) => {
          const place = read(`place:${tag}`);

          return place === null ? [] : [[tag, place] as const];
        }),
      ),
      sortValues: new Map(
        context.sortMetrics.map((metric) => [
          metric.slug,
          evaluate(metric).value,
        ]),
      ),
      start: Number(row?.["first_start"] ?? 0),
      values: [...context.metrics.map((metric) => evaluate(metric)), ...counts],
    };
  }

  // 🌎 Public Methods

  /**
   * Whether a level can give During keys, whose groups are measured over their
   * own periods.
   */
  public isSpanned(level: EventGroupLevel): boolean {
    const during = (entry: string): boolean =>
      this.periodsService.normalizeField(entry).startsWith(DURING_FIELD_PREFIX);

    return (
      this.periodsService.periodOf(level.field) !== null ||
      ((level.field === "" || level.field === ALL_TAGS_FIELD) &&
        level.tags.some((entry) => during(entry)))
    );
  }

  /**
   * The whole set's numbers, over no events when none matched, and each
   * group's by its key. The whole has no counts and no period of its own.
   */
  public measure(
    rows: readonly EventsRow[],
    context: MeasureContext,
  ): MeasuredRows {
    const measured = rows.filter((row) => row["part"] === "group");
    const whole = this.toMeasures(
      measured.find((row) => row["k"] === ""),
      { ...context, columns: [], isSpanned: false, spans: [], tags: [] },
    );
    const groups = new Map(
      measured
        .filter((row) => row["k"] !== "")
        .map((row) => [this.toKey(row), this.toMeasures(row, context)]),
    );

    this.appendDays(groups, rows);

    return { groups, whole };
  }

  /**
   * Orders first-level groups using standard sort levels and any catalog metric levels.
   */
  public orderGroups(
    nodes: readonly GroupNode[],
    sort: ParsedCalendarSort,
    ranks: TagRanks,
  ): GroupNode[] {
    if (sort.groupLevels.length === 0) {
      return [...nodes];
    }

    const levels: readonly CalendarSortLevel[] =
      sort.sortMetrics.length === 0
        ? sort.eventLevels.map((level) => ({ kind: "standard", level }))
        : sort.groupLevels;

    return nodes.toSorted((left, right) =>
      this.compareGroupNodes([left, right], levels, ranks),
    );
  }
}
