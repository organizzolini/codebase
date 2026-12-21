import type { MetricValueFieldsFragment } from "../../src/graphql/generated/operations";

// A small consistent tree for the mocked API: groups of 6 and 4 events, each split in two (4 and 2, 3 and 1), and Alpha's first group in two more (3 and 1).

/**
 * A group of the tree and its share of ten events.
 */
interface Share {
  id: string;
  label: string;
  parts: readonly Share[];
  /** The share of the days before, for a group only they had. */
  previousShare?: number;
  share: number;
}

const FIRST_START_MILLISECONDS = Date.UTC(2026, 2, 1, 12);

const TREE: readonly Share[] = [
  {
    id: "/0:alpha",
    label: "Alpha",
    parts: [
      {
        id: "/0:alpha/1:one",
        label: "One",
        parts: [
          { id: "/0:alpha/1:one/2:deep", label: "Deep", parts: [], share: 3 },
          { id: "/0:alpha/1:one/2:more", label: "More", parts: [], share: 1 },
        ],
        share: 4,
      },
      { id: "/0:alpha/1:two", label: "Two", parts: [], share: 2 },
    ],
    share: 6,
  },
  {
    id: "/0:beta",
    label: "Beta",
    parts: [
      { id: "/0:beta/1:one", label: "One", parts: [], share: 3 },
      { id: "/0:beta/1:two", label: "Two", parts: [], share: 1 },
    ],
    share: 4,
  },
];

// The same tree with groups that hold no events: Void beneath Alpha, Zero, and Hollow whose subgroups are all empty, as the previous period's groups are when compared.
const WITH_EMPTY_GROUPS: readonly Share[] = [
  ...TREE.map((part) =>
    part.id === "/0:alpha"
      ? {
          ...part,
          parts: [
            ...part.parts,
            { id: "/0:alpha/1:void", label: "Void", parts: [], share: 0 },
          ],
        }
      : part,
  ),
  { id: "/0:zero", label: "Zero", parts: [], share: 0 },
  {
    id: "/0:hollow",
    label: "Hollow",
    parts: [
      { id: "/0:hollow/1:left", label: "Left", parts: [], share: 0 },
      { id: "/0:hollow/1:right", label: "Right", parts: [], share: 0 },
    ],
    share: 0,
  },
];

// The tree with a group only the previous period had, Azure, which the API places among the groups by key, as it does every group.
const WITH_COMPARE_ONLY: readonly Share[] = [
  ...TREE.filter((part) => part.id === "/0:alpha"),
  { id: "/0:azure", label: "Azure", parts: [], previousShare: 3, share: 0 },
  ...TREE.filter((part) => part.id === "/0:beta"),
];

/**
 * The parts the mocked API groups by, with the empty groups among them if asked.
 */
export function listMetricParts(
  withEmptyGroups = false,
  withCompareOnly = false,
): readonly Share[] {
  if (withCompareOnly) {
    return WITH_COMPARE_ONLY;
  }

  return withEmptyGroups ? WITH_EMPTY_GROUPS : TREE;
}

/**
 * The share of the days before that only they had, for a group of the tree; none for any other.
 */
export function readPreviousShare(id: string): number | undefined {
  return WITH_COMPARE_ONLY.find((part) => part.id === id)?.previousShare;
}

/**
 * The values of every metric asked for a share of the events.
 */
export function toValues(
  metrics: readonly string[],
  options: Readonly<{
    compare: boolean;
    previousShare?: number | undefined;
    share: number;
  }>,
): MetricValueFieldsFragment[] {
  return metrics.map((metric) => toValue(metric, options));
}

/**
 * A metric's number over a share of the events.
 */
function measure(metric: string, share: number): number {
  if (metric === "first-start") {
    return FIRST_START_MILLISECONDS;
  }

  return metric === "last-start"
    ? FIRST_START_MILLISECONDS + 86_400_000
    : share * (metric === "events" ? 1 : 2);
}

/**
 * A metric's number for a share of the events; a group of only the days before reads none now.
 */
function toValue(
  metric: string,
  options: Readonly<{
    compare: boolean;
    previousShare?: number | undefined;
    share: number;
  }>,
): MetricValueFieldsFragment {
  if (options.previousShare !== undefined) {
    return {
      metric,
      previous: options.compare ? measure(metric, options.previousShare) : null,
      value: metric === "events" ? 0 : null,
    };
  }

  const value = measure(metric, options.share);

  return {
    metric,
    previous: options.compare ? Math.max(0, value - 1) : null,
    value,
  };
}
