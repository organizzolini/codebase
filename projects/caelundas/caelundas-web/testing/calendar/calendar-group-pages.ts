import type { EventGroupNode } from "../../src/components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  EventPageQueryVariables,
  EventsQuery,
  GroupPagesQueryVariables,
} from "../../src/graphql/generated/operations";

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
 * One group of a level as the API answers it, with the level or the events its depth opened.
 */
interface AnsweredNode {
  childPage: AnsweredPage | null;
  columnCounts: null | number[];
  count: number;
  dayCounts: null;
  eventPage: AnsweredEvents | null;
  hasChildren: boolean;
  id: string;
  key: null | string;
  label: string;
  level: number;
  previews: null;
  values: null;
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
): AnsweredPage[] {
  const index = indexGroups(tree);
  const columns = [variables.extras?.columns ?? []].flat();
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
          dayCounts: null,
          eventPage:
            left > 1 && !hasChildren
              ? pageEvents(listEvents(group, events), { limit: page.limit })
              : null,
          hasChildren,
          id: group.id,
          key: group.key,
          label: group.label,
          level: group.level,
          previews: null,
          values: null,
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
 * How many distinct values a group shows in each column: its count for the name, none for a position, the distinct times, lengths or tags beneath for the rest.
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
 * Where a page sits among the rows: the first row, the rows a page holds, and the page's info; a page past the last is the last.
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
