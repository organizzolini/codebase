import type { MetricFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { MetricGroup } from "../../../../../calendar-frame/events-api.types";
import type { MetricChange } from "../../layout-database-metrics.types";

// 🏷️ Types

/**
 * A value axis: its span, and a duration's ticks and unit.
 */
export interface ChartAxis {
  domain: [number, "auto" | number];
  ticks: number[] | undefined;
  unit: DurationUnit | undefined;
}

/**
 * A chart column: a group's value, plus the previous period's.
 */
export interface ChartBar {
  /**
   * What a screen reader hears: the group and its value.
   */
  ariaLabel: string;
  change: MetricChange | undefined;
  /**
   * The group's color; none when colors are off.
   */
  color: string | undefined;
  id: string;
  isExpandable: boolean;
  label: string;
  /**
   * Whether the group still waits for its contents, so the bar pulses.
   */
  pending: boolean;
  /**
   * The previous period's value; none when not compared.
   */
  previous: null | number;
  previousText: string;
  /**
   * The group's share of every bar shown; empty when not additive.
   */
  share: string;
  /**
   * The id of the group a click opens or closes; none when nothing can.
   */
  target: string | undefined;
  text: string;
  /**
   * The bar's height: the group's value, or none.
   */
  value: number;
}

/**
 * The inputs a chart's bars are drawn from.
 */
export interface ChartBarOptions {
  colors: ReadonlyMap<string, string> | undefined;
  compare: boolean;
  /**
   * Writes a metric's value as text, as the chart's bars and tooltip show it.
   */
  format: (metric: MetricFieldsFragment, value: null | number) => string;
}

/**
 * How a bar is painted: fill, opacity and border.
 */
export interface ChartPaint {
  fill: string;
  fillOpacity?: number;
  stroke?: string;
}

/**
 * A unit of time ticks fall on: label and minutes.
 */
export interface DurationUnit {
  label: string;
  minutes: number;
}

/**
 * A group awaiting a color, with its sibling position and parent's color.
 */
export interface PendingGroup {
  count: number;
  depth: number;
  group: MetricGroup;
  index: number;
  parent: string | undefined;
}
