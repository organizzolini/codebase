import { Inject, Injectable } from "@nestjs/common";

import { TAG_FIELD_PREFIX } from "../../../filtering/modules/query-building/event-filter-fields.constants";
import { UUID_PATTERN } from "../../../filtering/modules/values/event-filter-values.constants";
import { EventMetricsMeasuresService } from "../measures/event-metrics-measures.service";

import {
  ROLLUP_CALENDAR_COLUMNS_SQL,
  ROLLUP_CALENDAR_KEYS,
  ROLLUP_CHILD_TARGET,
  ROLLUP_FACTS_SQL,
  ROLLUP_GUARD_SQL,
  ROLLUP_TAG_TARGET,
  ROLLUP_TOTAL_TARGET,
} from "./event-metrics-rollup.constants";

import type { EventGroupLevel } from "../../../grouping/event-grouping.types";
import type {
  CompiledEventMetricsQuery,
  EventMetricsQueryRequest,
} from "../../event-metrics.types";
import type { CatalogMeasure } from "../catalog/event-metrics-catalog.types";
import type {
  RollupCalendarKey,
  RollupTarget,
} from "./event-metrics-rollup.types";

/**
 * Compiles the statements that read a metrics request from the rollups, the
 * facts measured ahead of time, for the groups they can answer.
 */
@Injectable()
export class EventMetricsRollupService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(EventMetricsMeasuresService)
    private readonly measuresService: EventMetricsMeasuresService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Binds a value and answers the placeholder that stands for it.
   */
  private bind(values: unknown[], value: unknown): string {
    values.push(value);

    return `$${String(values.length)}`;
  }

  /**
   * The periods as the rows of a `values` list, numbered current then previous.
   */
  private bindPeriods(
    request: EventMetricsQueryRequest,
    values: unknown[],
  ): string {
    const rows: string[] = [];

    for (const [index, period] of [
      request.period,
      request.previous,
    ].entries()) {
      if (period !== null) {
        const start = this.bind(values, period.start);
        const end = this.bind(values, period.end);

        rows.push(
          `(${String(index)}, ${start}::timestamptz, ${end}::timestamptz)`,
        );
      }
    }

    return rows.join(", ");
  }

  /**
   * One column a measure, named `m_<slug>`, over the rollup rows `w`.
   */
  private compileColumns(measures: readonly CatalogMeasure[]): string {
    let sql = "";

    for (const measure of measures) {
      const rolled = this.measuresService.compileRolledMeasure(measure);

      if (rolled !== null) {
        sql += `,\n      ${rolled.sql} as "m_${measure.slug}"`;
      }
    }

    return sql;
  }

  /**
   * The target of a calendar field's groups.
   */
  private describeCalendar({
    column,
    key,
    source,
  }: RollupCalendarKey): RollupTarget {
    // Every row already carries its day.
    const own = column === "day";
    const read = (alias: string): string =>
      `, ${source.replaceAll("{r}", () => alias)} as "${column}"`;

    return {
      ...ROLLUP_TOTAL_TARGET,
      columns: ROLLUP_CALENDAR_COLUMNS_SQL.replaceAll("{key}", () => key),
      crossingExtra: `${ROLLUP_TOTAL_TARGET.crossingExtra}${own ? "" : read("x")}`,
      group: column,
      rollupExtra: `${ROLLUP_TOTAL_TARGET.rollupExtra}${own ? "" : read("r")}`,
    };
  }

  /**
   * The target of the tags beneath the children of a root, when that one level
   * is the grouping; none for any other.
   */
  private describeChildren(
    grouping: readonly EventGroupLevel[],
  ): null | RollupTarget {
    const level = grouping.length === 1 ? grouping[0] : undefined;
    const tag = level === undefined ? null : this.describeTag(level);

    return tag === null ? null : { ...ROLLUP_CHILD_TARGET, root: tag.root };
  }

  /**
   * The target of a level of a root's children, or none for any other tag level.
   */
  private describeTag(level: EventGroupLevel): null | RollupTarget {
    const root = level.field.slice(TAG_FIELD_PREFIX.length);
    const plain =
      level.field.startsWith(TAG_FIELD_PREFIX) &&
      level.parent === undefined &&
      level.tags.length === 0 &&
      (level.depth ?? 1) === 1 &&
      UUID_PATTERN.test(root) &&
      root === root.toLowerCase();

    return plain ? { ...ROLLUP_TAG_TARGET, root } : null;
  }

  /**
   * Replaces each token with its text, in order, so a text may bring tokens
   * for a later one.
   */
  private fill(
    sql: string,
    replacements: readonly (readonly [string, string])[],
  ): string {
    let filled = sql;

    for (const [token, text] of replacements) {
      filled = filled.replaceAll(token, () => text);
    }

    return filled;
  }

  // 🌎 Public Methods

  /**
   * The statement that checks the zone and the periods suit the rollups.
   */
  public compileRollupGuard(
    request: EventMetricsQueryRequest,
  ): CompiledEventMetricsQuery {
    const parameters: unknown[] = [];
    const periods = this.bindPeriods(request, parameters);

    return {
      parameters,
      sql: this.fill(ROLLUP_GUARD_SQL, [["{periods}", periods]]),
    };
  }

  /**
   * The statement that reads the request from the rollups, or none for a level
   * they cannot answer.
   */
  public compileRollupRead(
    request: EventMetricsQueryRequest,
    zone: string,
  ): CompiledEventMetricsQuery | null {
    const target = this.findRollupTarget(request);

    if (target === null) {
      return null;
    }

    const parameters: unknown[] = [];
    const periods = this.bindPeriods(request, parameters);
    const bound = this.bind(parameters, zone);
    const root = target.root === null ? "" : this.bind(parameters, target.root);
    const measures = this.measuresService.collectMeasures(
      request.metrics,
      request.catalog,
    );
    const group = target.group === null ? "" : `, w.${target.group}`;

    return {
      parameters,
      sql: this.fill(ROLLUP_FACTS_SQL, [
        ["{cells}", target.cells],
        ["{untagged}", target.untagged],
        ["{untaggedRows}", target.untaggedRows],
        ["{totals}", this.compileColumns(measures)],
        ["{rollupExtra}", target.rollupExtra],
        ["{crossingExtra}", target.crossingExtra],
        ["{crossingJoin}", target.crossingJoin],
        ["{group}", group],
        ["{columns}", target.columns],
        [
          "{metrics}",
          this.measuresService.compileMetricColumns(request.metrics, {
            catalog: request.catalog,
            resolve: (measure) => `(t."m_${measure.slug}")::float8`,
          }),
        ],
        ["{joins}", target.join],
        ["{periods}", periods],
        ["{zone}", `${bound}::text`],
        ["{root}", root],
      ]),
    };
  }

  /**
   * What a request groups by in the rollups: the whole set, a calendar field or
   * a tag's children at the first level; else none.
   */
  public findRollupTarget(
    request: EventMetricsQueryRequest,
  ): null | RollupTarget {
    if (request.children === true) {
      return this.describeChildren(request.grouping);
    }

    if (request.level === undefined) {
      return ROLLUP_TOTAL_TARGET;
    }

    const level = request.level === 0 ? request.grouping[0] : undefined;
    const calendar = ROLLUP_CALENDAR_KEYS.get(level?.field ?? "");

    if (level === undefined) {
      return null;
    }

    return calendar === undefined
      ? this.describeTag(level)
      : this.describeCalendar(calendar);
  }

  /**
   * Whether the rollups answer the request: no filter and metrics that merge.
   */
  public isRollupRequest(request: EventMetricsQueryRequest): boolean {
    return (
      request.filter === null &&
      this.measuresService
        .collectMeasures(request.metrics, request.catalog)
        .every((measure) => this.measuresService.isRolledMeasure(measure))
    );
  }
}
