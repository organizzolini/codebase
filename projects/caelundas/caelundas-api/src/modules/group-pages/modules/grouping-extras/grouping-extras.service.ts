import { Injectable } from "@nestjs/common";

import {
  DURATION_COLUMN_ID,
  END_COLUMN_ID,
  NAME_COLUMN_ID,
  POSITION_COLUMN_IDS,
  START_COLUMN_ID,
  TAG_PATH_SEPARATOR,
  TAG_PREFIX,
} from "../../../events/modules/grouping/grouping.constants";
import { GroupingPeriodsService } from "../../../events/modules/grouping/modules/grouping-periods/grouping-periods.service";

import type { EventRecord } from "../../../events/events.types";
import type {
  CellReader,
  DayCount,
  GroupNode,
} from "../../../events/modules/grouping/grouping.types";
import type { TagIndex } from "../../../events/modules/tags/tags.types";

/**
 * Counts what a closed group's table and calendar show of its events: the
 * distinct values of each column, and the events on each day they cover.
 */
@Injectable()
export class GroupingExtrasService {
  // 🏗 Dependency Injection

  constructor(private readonly periodsService: GroupingPeriodsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The distinct values of one column among a group's events: the group's own
   * count for the name column, none for a position column.
   */
  private countColumn(
    node: GroupNode,
    column: string,
    reader: CellReader,
  ): number {
    if (POSITION_COLUMN_IDS.includes(column)) {
      return 0;
    }

    if (column === NAME_COLUMN_ID) {
      return node.count;
    }

    const values = new Set<string>();

    // A loop rather than a mapping callback keeps the call stacks shallow.
    for (const event of node.events) {
      for (const value of this.valuesOf(event, column, reader)) {
        values.add(value);
      }
    }

    return values.size;
  }

  /**
   * What an event shows in a column: its start, end or duration, or its tags'
   * labels beneath the column's path; none if absent.
   */
  private valuesOf(
    event: EventRecord,
    column: string,
    reader: CellReader,
  ): string[] {
    if (column === START_COLUMN_ID) {
      return [reader.format.format(event.start)];
    }

    if (column === END_COLUMN_ID) {
      return [reader.format.format(event.end)];
    }

    if (column === DURATION_COLUMN_ID) {
      return [String(event.durationMinutes)];
    }

    const id = reader.index.idByKey.get(column.replace(TAG_PREFIX, ""));
    const prefix =
      id === undefined ? undefined : reader.index.primary.get(id)?.path;

    if (prefix === undefined) {
      return [];
    }

    const beneath = `${prefix}${TAG_PATH_SEPARATOR}`;

    return event.tags
      .filter((tag) => tag.path.startsWith(beneath))
      .map((tag) => tag.path.slice(beneath.length));
  }

  // 🌎 Public Methods

  /**
   * How many distinct values a group shows in each column, in the columns'
   * order, with the times written in the table's zone.
   */
  public countColumns(
    node: GroupNode,
    columns: readonly string[],
    options: Readonly<{ index: TagIndex; timeZone: string }>,
  ): number[] {
    const reader: CellReader = {
      format: new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: options.timeZone,
      }),
      index: options.index,
    };

    return columns.map((column) => this.countColumn(node, column, reader));
  }

  /**
   * How many of a group's events fall on each local day, days ascending: an
   * event that spans several days counts once on each.
   */
  public countDays(node: GroupNode): DayCount[] {
    const counts = new Map<string, number>();

    for (const event of node.events) {
      for (const day of this.periodsService.listKeys("day", [
        event.startLocalDay,
        event.endLocalDay,
      ])) {
        counts.set(day, (counts.get(day) ?? 0) + 1);
      }
    }

    return [...counts]
      .toSorted(([left], [right]) => left.localeCompare(right))
      .map(([day, count]) => ({ count, day }));
  }
}
