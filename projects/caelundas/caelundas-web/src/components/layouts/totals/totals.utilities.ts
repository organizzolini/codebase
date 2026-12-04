import { findMetricValue } from "../metrics/metrics.utilities";

import { FULL_PERCENT } from "./totals.constants";

import type {
  MetricFieldsFragment,
  MetricValueFieldsFragment,
} from "../../../graphql/generated/operations";
import type { MetricGroup, MetricNode } from "../metrics/metrics.types";
import type { TotalsCardEntry } from "./totals.types";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * A group's own color by its key, else its nearest colored ancestor's; none when colors are off.
 */
export function findGroupColor(
  node: MetricNode,
  colors: ReadonlyMap<string, string> | undefined,
): string | undefined {
  if (colors === undefined) {
    return undefined;
  }

  const chain = [node.group, ...node.ancestors.toReversed()];

  for (const group of chain) {
    const color = group.key === null ? undefined : colors.get(group.key);

    if (color !== undefined) {
      return color;
    }
  }

  return undefined;
}

/**
 * A group's value for a metric; none when the group lacks it.
 */
export function findGroupValue(
  group: MetricGroup,
  metric: string,
): null | number {
  return findMetricValue(group.values, metric)?.value ?? null;
}

/**
 * A group's share of the whole, in percent from 0 to 100; none when either is unknown or the whole is nothing.
 */
export function getSharePercent(
  value: null | number,
  total: null | number,
): null | number {
  if (value === null || total === null || total <= 0) {
    return null;
  }

  return Math.min(FULL_PERCENT, Math.max(0, (value / total) * FULL_PERCENT));
}

/**
 * Pairs each total with its metric, in order; a total the catalog lacks is left out.
 */
export function toTotalsCards(
  totals: readonly MetricValueFieldsFragment[],
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): TotalsCardEntry[] {
  const cards: TotalsCardEntry[] = [];

  for (const total of totals) {
    const metric = bySlug.get(total.metric);

    if (metric !== undefined) {
      cards.push({ metric, total });
    }
  }

  return cards;
}
