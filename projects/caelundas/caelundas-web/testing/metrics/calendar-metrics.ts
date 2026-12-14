import type { EventGroupNode } from "../../src/components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  MetricsInput,
  MetricsQuery,
} from "../../src/graphql/generated/operations";

// A small consistent tree for the mocked API: groups of 6 and 4 events, each split in two (4 and 2, 3 and 1); two levels answer the first two, and a grouping of exactly three levels also splits Alpha's first group (3 and 1).

/**
 * What the metrics query answers.
 */
type Answer = MetricsQuery["metrics"];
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

/**
 * One metric's value in the answer.
 */
type Value = Answer["total"][number];

const DEEP_GROUPING = 3;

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

/**
 * The tree as the nodes the group pages answer, so the groups an open id names are found there as they are in the metrics' answers.
 */
export function toMetricGroupNodes(
  parts: readonly Share[] = TREE,
): EventGroupNode[] {
  return parts.map((part) => ({
    children: toMetricGroupNodes(part.parts),
    count: part.share,
    events: [],
    id: part.id,
    key: part.id.split(":").at(-1) ?? "",
    label: part.label,
    level: part.id.split("/").length - 2,
    path: [part.label],
  }));
}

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
 * The metrics the mocked API answers for a request: the total and a group per level asked, with empty groups among them if asked.
 */
export function findMetrics(
  input: MetricsInput,
  withEmptyGroups = false,
  withCompareOnly = false,
): Answer {
  const asked = input.grouping?.length ?? 0;
  const levels = asked === DEEP_GROUPING ? DEEP_GROUPING : Math.min(asked, 2);
  const compare = input.compareToPrevious === true;
  const tree = listMetricParts(withEmptyGroups, withCompareOnly);

  return {
    groups:
      levels === 0 ? [] : tree.map((part) => toGroup(part, input, levels)),
    timezone: "America/New_York",
    total: toValues(input.metrics, { compare, share: 10 }),
  };
}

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
): Value[] {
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
 * A group of the tree and the subgroups beneath it down to the levels asked.
 */
function toGroup(
  part: Share,
  input: MetricsInput,
  levels: number,
): Answer["groups"][number] {
  const compare = input.compareToPrevious === true;
  const level = part.id.split("/").length - 2;
  const key = part.id.split(":").at(-1) ?? "";

  return {
    // A group the levels asked do not split carries its subgroups one level, as previews.
    children:
      level + 1 < levels
        ? part.parts.map((child) => toGroup(child, input, levels))
        : part.parts.map((child) => toPreview(child, input)),
    id: part.id,
    isPreview: false,
    key,
    label: part.label,
    level,
    path: null,
    rank: key,
    values: toValues(input.metrics, {
      compare,
      previousShare: part.previousShare,
      share: part.share,
    }),
  };
}

/**
 * A group's subgroup as the preview the API adds beneath it: no subgroups of its own.
 */
function toPreview(part: Share, input: MetricsInput): Answer["groups"][number] {
  return {
    ...toGroup({ ...part, parts: [] }, input, 0),
    children: [],
    isPreview: true,
  };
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
): Value {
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
