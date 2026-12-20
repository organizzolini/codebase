import { Injectable } from "@nestjs/common";

import { MILLISECONDS_PER_DAY } from "../../../events/modules/grouping/grouping.constants";

import type { DateRange } from "../../../events/modules/filtering/filtering.types";
import type { GroupNode } from "../../../events/modules/grouping/grouping.types";
import type { TagIndex } from "../../../events/modules/tags/tags.types";
import type {
  MetricsMeasurer,
  MetricsRow,
  MetricsRows,
  MetricsSpan,
  MetricsSpans,
} from "./metrics-rows.types";

/**
 * Reads the events of a metrics query into rows, over the spans of its days and the span before.
 */
@Injectable()
export class MetricsRowsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The child tags a tag group's events carry, each measured, as previews of the group.
   */
  private listPreviews(
    node: GroupNode,
    options: Readonly<{
      index: TagIndex;
      measure: MetricsMeasurer;
      slot: number;
    }>,
  ): MetricsRow[] {
    const parentId =
      node.key === null ? undefined : options.index.idByKey.get(node.key);

    if (parentId === undefined || typeof node.tagPath !== "string") {
      return [];
    }

    const rows: MetricsRow[] = [];

    for (const child of options.index.children.get(parentId) ?? []) {
      const events = node.events.filter((event) => event.allTagIds.has(child));
      const path = options.index.paths
        .get(child)
        ?.find((candidate) => candidate.parentId === parentId);

      if (events.length > 0 && path !== undefined) {
        rows.push({
          id: "",
          key: path.tagKey,
          label: path.name,
          parentId: node.id,
          path: path.path,
          rank: path.rankPath,
          slot: options.slot,
          values: options.measure(events, node.days),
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
   * A group as one slot's row, labelled as the event tree labels it.
   */
  private toRow(
    node: GroupNode,
    parent: string,
    options: Readonly<{ measure: MetricsMeasurer; slot: number }>,
  ): MetricsRow {
    const { tagPath } = node;
    const isTag = typeof tagPath === "string";

    return {
      id: node.id,
      key: node.key,
      label: node.label,
      parentId: parent,
      path: isTag ? tagPath : null,
      rank: isTag ? node.rank : null,
      slot: options.slot,
      values: options.measure(node.events, node.days),
    };
  }

  // 🌎 Public Methods

  /**
   * Every level's rows, and the child tags of each tag group the grouping does
   * not split, for one slot (0 the measured one, 1 the one before).
   */
  public collectRows(
    tree: readonly GroupNode[],
    options: Readonly<{
      index: TagIndex;
      levels: number;
      measure: MetricsMeasurer;
      slot: number;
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
   * The span the date filter names, and the span of equal length right before
   * it when comparing. None when no date filter is given.
   */
  public toSpans(
    dates: DateRange | null,
    timezone: string,
    compare: boolean,
  ): MetricsSpans | null {
    return dates === null ? null : this.spanDays(dates, timezone, compare);
  }
}
