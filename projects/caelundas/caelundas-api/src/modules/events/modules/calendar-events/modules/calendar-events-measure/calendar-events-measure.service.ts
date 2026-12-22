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
import type { EventGroupLevel } from "../../../grouping/grouping.types";
import type { MeasureContext, MeasuredRows } from "../../calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the measured rows of a calendar events statement into the values of the
 * whole set and of each first-level group of the page.
 */
@Injectable()
export class CalendarEventsMeasureService {
  // 🏗 Dependency Injection

  constructor(
    private readonly measuresService: MeasuresService,
    private readonly periodsService: GroupingPeriodsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Appends to each group its events per day, in day order. */
  private appendDays(
    groups: ReadonlyMap<string, GraphQLData<MetricValueEntity>[]>,
    rows: readonly EventsRow[],
  ): void {
    const prefix = `${DURING_FIELD_PREFIX}day_`;
    const days = rows.filter((row) => row["part"] === "day");

    for (const row of days.toSorted((left, right) =>
      String(left["day"]).localeCompare(String(right["day"])),
    )) {
      groups.get(this.toKey(row))?.push({
        metric: `${DAY_METRIC_PREFIX}${String(row["day"]).slice(prefix.length).replaceAll("_", "-")}`,
        previous: null,
        value: Number(row["n"]),
      });
    }
  }

  /** A row's group key: its `k` less the mark that tells it from the whole. */
  private toKey(row: EventsRow): string {
    return String(row["k"]).slice(1);
  }

  /** One group's values from its row of the statement. */
  private toValues(
    row: EventsRow | undefined,
    context: MeasureContext,
  ): GraphQLData<MetricValueEntity>[] {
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

    return [...context.metrics.map((metric) => evaluate(metric)), ...counts];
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
   * The whole set's values, over no events when none matched, and those of
   * each group of the page. The whole has no counts and no period of its own.
   */
  public measure(
    rows: readonly EventsRow[],
    context: MeasureContext,
  ): MeasuredRows {
    const measured = rows.filter((row) => row["part"] === "group");
    const whole = this.toValues(
      measured.find((row) => row["k"] === ""),
      { ...context, columns: [], isSpanned: false, spans: [], tags: [] },
    );
    const groups = new Map(
      measured
        .filter((row) => row["k"] !== "")
        .toSorted((left, right) => Number(left["n"]) - Number(right["n"]))
        .map((row) => [this.toKey(row), this.toValues(row, context)]),
    );

    this.appendDays(groups, rows);

    return { groups, whole };
  }
}
