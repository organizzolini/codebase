import { Injectable } from "@nestjs/common";

import { Layout } from "./layout.entities";
import {
  BUFFER_DAYS,
  COLUMN_MINUTES,
  DAY_MILLISECONDS,
  DEFAULT_TIMELINE_SCALE,
  MONTH_LEADING_DAYS,
  MONTH_TRAILING_DAYS,
  WEEK_DAYS,
} from "./layouts.constants";
import { TimelineScale } from "./timeline-scale.entities";

import type { LayoutGridEntity } from "./layouts.entities";
import type { WindowsArguments } from "./layouts.inputs";
import type { Period, Windows } from "./layouts.types";

/**
 * Works out what a layout draws: the width of a timeline column and, for the
 * deprecated windows query, the days it shows around a day.
 */
@Injectable()
export class LayoutsService {
  // 🏗 Dependency Injection

  public constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The timeline axis span at a scale, with quarters widened to whole weeks.
   */
  private getTimelineDays(scale: TimelineScale, anchor: Date): Period {
    const year = anchor.getUTCFullYear();
    const month = anchor.getUTCMonth();
    const day = this.startOfDay(anchor);

    if (scale === TimelineScale.DAY) {
      return { end: this.shiftDays(day, 1), start: day };
    }

    if (scale === TimelineScale.WEEK) {
      return this.getWeek(day);
    }

    if (scale === TimelineScale.MONTH) {
      return {
        end: new Date(Date.UTC(year, month + 1, 1)),
        start: new Date(Date.UTC(year, month, 1)),
      };
    }

    if (scale === TimelineScale.QUARTER) {
      const first = new Date(Date.UTC(year, month - (month % 3), 1));
      const next = new Date(Date.UTC(year, month - (month % 3) + 3, 1));

      return {
        end: this.shiftDays(next, (WEEK_DAYS - next.getUTCDay()) % WEEK_DAYS),
        start: this.shiftDays(first, -first.getUTCDay()),
      };
    }

    return {
      end: new Date(Date.UTC(year + 1, 0, 1)),
      start: new Date(Date.UTC(year, 0, 1)),
    };
  }

  /**
   * The days a layout other than the timeline shows, from UTC midnight to UTC
   * midnight.
   */
  private getVisibleDays(
    layout: Exclude<Layout, "timeline">,
    anchor: Date,
  ): Period {
    const day = this.startOfDay(anchor);

    if (layout === Layout.MONTH) {
      const first = new Date(
        Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), 1),
      );
      const next = new Date(
        Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 1),
      );

      return {
        end: this.shiftDays(next, MONTH_TRAILING_DAYS),
        start: this.shiftDays(first, -MONTH_LEADING_DAYS),
      };
    }

    return layout === Layout.WEEK
      ? this.getWeek(day)
      : { end: this.shiftDays(day, 1), start: day };
  }

  /**
   * The week a day is in; weeks start on Sunday, as the calendar draws them.
   */
  private getWeek(day: Date): Period {
    const sunday = this.shiftDays(day, -day.getUTCDay());

    return { end: this.shiftDays(sunday, WEEK_DAYS), start: sunday };
  }

  /**
   * An instant a number of whole days later, or earlier for a negative one.
   */
  private shiftDays(date: Date, days: number): Date {
    return new Date(date.getTime() + days * DAY_MILLISECONDS);
  }

  /**
   * The UTC midnight that starts the day an instant falls on.
   */
  private startOfDay(anchor: Date): Date {
    return new Date(
      Date.UTC(
        anchor.getUTCFullYear(),
        anchor.getUTCMonth(),
        anchor.getUTCDate(),
      ),
    );
  }

  // 🌎 Public Methods

  /**
   * What a layout draws beyond its days: a timeline column's length.
   */
  public findGrid(
    layout: Layout,
    scale: null | TimelineScale | undefined,
  ): LayoutGridEntity {
    return {
      columnMinutes:
        layout === Layout.TIMELINE
          ? COLUMN_MINUTES[scale ?? DEFAULT_TIMELINE_SCALE]
          : null,
    };
  }

  /**
   * The days a layout shows around a day, and the period of events to read
   * for them, with a day's buffer either side.
   */
  public findWindows(args: WindowsArguments): Windows {
    const layout = args.layout ?? Layout.MONTH;
    const anchor = new Date(args.anchor);
    const scale = args.scale ?? DEFAULT_TIMELINE_SCALE;
    const visible =
      layout === Layout.TIMELINE
        ? this.getTimelineDays(scale, anchor)
        : this.getVisibleDays(layout, anchor);

    return {
      columnMinutes: this.findGrid(layout, scale).columnMinutes,
      read: {
        end: this.shiftDays(visible.end, BUFFER_DAYS),
        start: this.shiftDays(visible.start, -BUFFER_DAYS),
      },
      visible,
    };
  }
}
