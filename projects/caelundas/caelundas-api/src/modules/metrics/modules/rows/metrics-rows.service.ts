import { Injectable } from "@nestjs/common";

import { MILLISECONDS_PER_DAY } from "../../metrics.constants";

import type { PeriodInput } from "../../../events/events.inputs";
import type { DateRange } from "../../../filtering/filtering.types";
import type { GroupNode } from "../../../grouping/grouping.types";
import type { TagIndex } from "../../../tags/tags.types";
import type {
  MetricsMeasurer,
  MetricsRow,
  MetricsRows,
  MetricsSpan,
  MetricsSpans,
} from "../../metrics.types";

/**
 * Reads the events of a metrics query into rows, over the spans of its period and the span before.
 */
@Injectable()
export class MetricsRowsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔏 Private Methods

  /**
   * The child tags a tag group's events carry, each measured, as previews of the group.
   */
  private listPreviews(
    node: GroupNode,
    options: Readonly<{
      index: TagIndex;
      measure: MetricsMeasurer;
      period: number;
    }>,
  ): MetricsRow[] {
    if (node.key === null || typeof node.tagPath !== "string") {
      return [];
    }

    const rows: MetricsRow[] = [];

    for (const child of options.index.children.get(node.key) ?? []) {
      const events = node.events.filter((event) => event.allTagIds.has(child));
      const path = options.index.paths
        .get(child)
        ?.find((candidate) => candidate.parentId === node.key);

      if (events.length > 0 && path !== undefined) {
        rows.push({
          id: "",
          key: child,
          label: path.name,
          parentId: node.id,
          path: path.path,
          period: options.period,
          rank: path.rankPath,
          values: options.measure(events),
        });
      }
    }

    return rows;
  }

  /**
   * The span of the days, and the days of equal length right before them.
   */
  private spanDays(
    dates: DateRange,
    timezone: string,
    compare: boolean,
  ): MetricsSpans {
    const [first, last] = dates;
    const start = this.readZonedStart(first, timezone);
    const current: MetricsSpan = {
      dates,
      end: this.readZonedStart(this.shiftDay(last, 1), timezone),
      start,
    };
    const length = Math.round(
      (Date.parse(`${last}T00:00:00Z`) - Date.parse(`${first}T00:00:00Z`)) /
        MILLISECONDS_PER_DAY +
        1,
    );
    const before: DateRange = [
      this.shiftDay(first, -length),
      this.shiftDay(first, -1),
    ];

    return {
      current,
      previous: compare
        ? {
            dates: before,
            end: start,
            start: this.readZonedStart(before[0], timezone),
          }
        : null,
    };
  }

  /**
   * A group as one period's row; a derived key has no label, a tag its own.
   */
  private toRow(
    node: GroupNode,
    parent: string,
    options: Readonly<{ measure: MetricsMeasurer; period: number }>,
  ): MetricsRow {
    const { tagPath } = node;
    const isTag = typeof tagPath === "string";

    return {
      id: node.id,
      key: node.key,
      label: isTag ? node.label : null,
      parentId: parent,
      path: isTag ? tagPath : null,
      period: options.period,
      rank: isTag ? node.rank : null,
      values: options.measure(node.events),
    };
  }

  // 🌎 Public Methods

  /**
   * Every level's rows, and the child tags of each tag group the grouping does
   * not split, for one period (0 the measured one, 1 the one before).
   */
  public collectRows(
    tree: readonly GroupNode[],
    options: Readonly<{
      index: TagIndex;
      levels: number;
      measure: MetricsMeasurer;
      period: number;
    }>,
  ): MetricsRows {
    const levels: MetricsRow[][] = Array.from(
      { length: options.levels },
      () => [],
    );
    const children: MetricsRow[] = [];
    // A stack rather than recursion, so the call stack stays flat.
    const pending = tree.map((node) => ({ node, parent: "" }));

    for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
      const { node, parent } = item;
      const level = Number(node.id.slice(parent.length + 1).split(":")[0]);

      levels[level]?.push(this.toRow(node, parent, options));

      if (node.children.length === 0) {
        children.push(...this.listPreviews(node, options));
      }

      for (const child of node.children) {
        pending.push({ node: child, parent: node.id });
      }
    }

    return { children, levels };
  }

  /**
   * The instant a local day starts at, in a zone, in epoch milliseconds.
   */
  public readZonedStart(day: string, timezone: string): number {
    const format = new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      hour: "numeric",
      hourCycle: "h23",
      minute: "numeric",
      month: "numeric",
      second: "numeric",
      timeZone: timezone,
      year: "numeric",
    });
    const offsetAt = (instant: number): number => {
      const parts = format.formatToParts(instant);
      const read = (type: string): number =>
        Number(parts.find((part) => part.type === type)?.value);

      return (
        Date.UTC(
          read("year"),
          read("month") - 1,
          read("day"),
          read("hour"),
          read("minute"),
          read("second"),
        ) -
        Math.floor(instant / 1000) * 1000
      );
    };
    const wall = Date.parse(`${day}T00:00:00Z`);

    return wall - offsetAt(wall - offsetAt(wall));
  }

  /**
   * The local day a number of days from another.
   */
  public shiftDay(day: string, days: number): string {
    return new Date(
      Date.parse(`${day}T00:00:00Z`) + days * MILLISECONDS_PER_DAY,
    )
      .toISOString()
      .slice(0, 10);
  }

  /**
   * The span the date filter names, else the deprecated period; and the span of
   * equal length right before it when comparing. None when neither is given.
   */
  public toSpans(
    range: Readonly<{
      dates: DateRange | null;
      period?: null | PeriodInput | undefined;
    }>,
    timezone: string,
    compare: boolean,
  ): MetricsSpans | null {
    if (range.dates !== null) {
      return this.spanDays(range.dates, timezone, compare);
    }

    if (range.period === null || range.period === undefined) {
      return null;
    }

    const start = new Date(range.period.start).getTime();
    const end = new Date(range.period.end).getTime();

    return {
      current: { dates: null, end, start },
      previous: compare
        ? { dates: null, end: start, start: start * 2 - end }
        : null,
    };
  }
}
