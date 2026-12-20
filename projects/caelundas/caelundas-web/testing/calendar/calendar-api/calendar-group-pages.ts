import { readPreviousShare, toValues } from "../../metrics/calendar-metrics";

import type { EventGroupNode } from "../../../src/components/query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type {
  EventPageQueryVariables,
  EventsQuery,
  GroupPagesQueryVariables,
} from "../../../src/graphql/generated/operations";

/**
 * The child tags a tag group's events carry, each with its events.
 */
export type PreviewReader = (
  group: EventGroupNode,
) => { key: string; label: string; path: string; share: number }[];

/**
 * An event the API answers with.
 */
type AnsweredEvent = EventsQuery["events"][number];

/**
 * A page of a group's events.
 */
interface AnsweredEvents {
  nodes: AnsweredEvent[];
  pageInfo: { count: number; limit: number; page: number };
  totalCount: number;
}

/**
 * One group of a level as the API answers it.
 */
interface AnsweredNode {
  childPage: AnsweredPage | null;
  columnCounts: null | number[];
  count: number;
  dayCounts: null | { count: number; day: string }[];
  eventPage: AnsweredEvents | null;
  hasChildren: boolean;
  id: string;
  key: null | string;
  label: string;
  level: number;
  previews: AnsweredPreview[] | null;
  values:
    | null
    | { metric: string; previous: null | number; value: null | number }[];
}

/**
 * One page of a level, the groups beneath a parent.
 */
interface AnsweredPage {
  nodes: AnsweredNode[];
  pageInfo: { count: number; limit: number; page: number };
  parent: null | string;
  totalCount: number;
}

/**
 * A child tag of a tag group, as previewed.
 */
interface AnsweredPreview {
  id: string;
  isPreview: true;
  key: string;
  label: string;
  level: number;
  path: null | string;
  rank: null | string;
  values: NonNullable<AnsweredNode["values"]>;
}

/**
 * The page of a group's events `eventPage` answers for a parent, or none when the parent names no group.
 */
export function answerGroupEvents(
  tree: readonly EventGroupNode[],
  events: readonly AnsweredEvent[],
  variables: EventPageQueryVariables,
): AnsweredEvents {
  const group = indexGroups(tree).get(variables.parent ?? "");

  return pageEvents(
    group === undefined ? [] : listEvents(group, events),
    variables.page ?? {},
  );
}

/**
 * The pages `eventGroupPages` answers: the top level for no parent, else each parent's children, every group opened `depth` levels.
 */
export function answerGroupPages(
  tree: readonly EventGroupNode[],
  events: readonly AnsweredEvent[],
  variables: GroupPagesQueryVariables,
  readPreviews: PreviewReader = () => [],
): AnsweredPage[] {
  const index = indexGroups(tree);
  const columns = [variables.extras?.columns ?? []].flat();
  const isCountingDays = variables.extras?.days === true;
  const isComparing = variables.extras?.compareToPrevious === true;
  const metrics = [variables.extras?.metrics ?? []].flat();
  const page = variables.page ?? {};
  const depth = variables.depth ?? 1;
  const toPage = (
    parent: EventGroupNode | null,
    id: null | string,
    left: number,
  ): AnsweredPage => {
    const groups =
      parent === null ? [...(id === null ? tree : [])] : parent.children;
    const { from, info, limit } = place(groups.length, page);
    const nodes: AnsweredNode[] = groups
      .slice(from, from + limit)
      .map((group) => {
        const hasChildren = group.children.length > 0;

        return {
          childPage:
            left > 1 && hasChildren ? toPage(group, group.id, left - 1) : null,
          columnCounts:
            columns.length === 0 ? null : countColumns(group, events, columns),
          count: group.count,
          dayCounts: isCountingDays ? countDays(group, events) : null,
          eventPage:
            left > 1 && !hasChildren
              ? pageEvents(listEvents(group, events), { limit: page.limit })
              : null,
          hasChildren,
          id: group.id,
          key: group.key,
          label: group.label,
          level: group.level,
          previews:
            metrics.length === 0
              ? null
              : toPreviews(readPreviews(group), group, {
                  compare: isComparing,
                  metrics,
                }),
          // The metrics asked are measured over the group's own events, as the real API's are.
          values:
            metrics.length === 0
              ? null
              : toValues(metrics, {
                  compare: isComparing,
                  previousShare: readPreviousShare(group.id),
                  share: group.count,
                }),
        };
      });

    return { nodes, pageInfo: info, parent: id, totalCount: groups.length };
  };

  if ([variables.parents ?? []].flat().length === 0) {
    return [toPage(null, null, depth)];
  }

  return [variables.parents ?? []]
    .flat()
    .map((id) => toPage(index.get(id) ?? null, id, depth));
}

/**
 * How many distinct values a group shows in each column: its count for the name, none for a position, distinct values for the rest.
 */
function countColumns(
  group: EventGroupNode,
  events: readonly AnsweredEvent[],
  columns: readonly string[],
): number[] {
  const own = listEvents(group, events);

  return columns.map((column) => {
    if (column === "group" || column === "number") {
      return 0;
    }

    if (column === "name") {
      return group.count;
    }

    const values = new Set<string>();

    for (const event of own) {
      if (column === "start" || column === "end") {
        values.add(event[column]);
      } else if (column === "duration") {
        values.add(String(event.durationMinutes));
      } else {
        for (const tag of event.tags) {
          if (tag.id === column.replace("tag:", "")) {
            values.add(tag.id);
          }
        }
      }
    }

    return values.size;
  });
}

const DAY_FORMATS = new Map<string, Intl.DateTimeFormat>();

/**
 * How many of a group's events fall on each day they cover, days ascending, as the days of the events' own zones.
 */
function countDays(
  group: EventGroupNode,
  events: readonly AnsweredEvent[],
): { count: number; day: string }[] {
  const counts = new Map<string, number>();

  for (const event of listEvents(group, events)) {
    let format = DAY_FORMATS.get(event.timezone);

    if (format === undefined) {
      format = new Intl.DateTimeFormat("en-CA", {
        day: "2-digit",
        month: "2-digit",
        timeZone: event.timezone,
        year: "numeric",
      });
      DAY_FORMATS.set(event.timezone, format);
    }

    const last = format.format(new Date(event.end));

    for (
      let day = event.startLocalDay;
      day <= last;
      day = new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000)
        .toISOString()
        .slice(0, 10)
    ) {
      counts.set(day, (counts.get(day) ?? 0) + 1);
    }
  }

  return [...counts]
    .toSorted(([left], [right]) => left.localeCompare(right))
    .map(([day, count]) => ({ count, day }));
}

/**
 * Every group of the tree by its id.
 */
function indexGroups(
  tree: readonly EventGroupNode[],
): Map<string, EventGroupNode> {
  const index = new Map<string, EventGroupNode>();
  const queue = [...tree];

  for (let node = queue.shift(); node !== undefined; node = queue.shift()) {
    index.set(node.id, node);
    queue.push(...node.children);
  }

  return index;
}

/**
 * The events of a group, in the order the answer lists them.
 */
function listEvents(
  group: EventGroupNode,
  events: readonly AnsweredEvent[],
): AnsweredEvent[] {
  const ids = new Set(group.events.map((event) => event.id));

  return events.filter((event) => ids.has(event.id));
}

/**
 * One page of a list of events.
 */
function pageEvents(
  events: readonly AnsweredEvent[],
  page: Readonly<{
    limit?: null | number | undefined;
    page?: null | number | undefined;
  }>,
): AnsweredEvents {
  const { from, info, limit } = place(events.length, page);

  return {
    nodes: events.slice(from, from + limit),
    pageInfo: info,
    totalCount: events.length,
  };
}

/**
 * Where a page sits among the rows: the first row, its row count, and its info; a page past the last is the last.
 */
function place(
  rows: number,
  page: Readonly<{
    limit?: null | number | undefined;
    page?: null | number | undefined;
  }>,
): {
  from: number;
  info: { count: number; limit: number; page: number };
  limit: number;
} {
  const limit = page.limit ?? 100;
  const count = Math.max(1, Math.ceil(rows / limit));
  const number = Math.min(page.page ?? 1, count);

  return {
    from: (number - 1) * limit,
    info: { count, limit, page: number },
    limit,
  };
}

/**
 * A group's child tags as previews, measured as the group is; none without.
 */
function toPreviews(
  tags: ReturnType<PreviewReader>,
  group: EventGroupNode,
  options: Readonly<{ compare: boolean; metrics: readonly string[] }>,
): AnsweredPreview[] | null {
  if (tags.length === 0) {
    return null;
  }

  return tags.map((tag) => ({
    id: `${group.id}/${String(group.level + 1)}:${tag.key}`,
    isPreview: true,
    key: tag.key,
    label: tag.label,
    level: group.level + 1,
    path: tag.path,
    rank: tag.path,
    values: toValues(options.metrics, {
      compare: options.compare,
      share: tag.share,
    }),
  }));
}
