import { GroupPagesDocument } from "../../../../../../graphql/generated/operations";
import {
  queryApi,
  toEventPageRead,
  toEventRecord,
  withDateRule,
} from "../../../../../calendar-frame/events-api.utilities";
import { toSortLevelInputs } from "../../../../../query-bar/components/sort-strip/sort-strip.utilities";

import type {
  CalendarEventRecord,
  EventPageRead,
  EventsReadQuery,
  GroupNodeAnswered,
  GroupNodeRead,
  GroupPageAnswered,
  GroupPageRead,
  GroupPagesOptions,
} from "../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/**
 * Reads the groups beneath each parent, or the top level when none, each opened `depth` levels; one list, the opened levels last.
 */
export async function findGroupPages(
  query: EventsReadQuery,
  options: GroupPagesOptions,
): Promise<GroupPageRead[]> {
  const { eventGroupPages } = await queryApi(GroupPagesDocument, {
    depth: options.depth,
    extras: options.extras,
    filter: withDateRule(query.filter, query.days),
    grouping: query.grouping,
    page: options.page,
    parents: [...options.parents],
    select: query.select,
    sort: toSortLevelInputs(query.sort ?? []),
  });
  const pages: GroupPageRead[] = [];
  const queue: GroupPageAnswered[] = [...eventGroupPages];

  // A queue rather than a recursion keeps the call stacks shallow: a page's next levels are read after it.
  for (const answered of queue) {
    const nodes: GroupNodeRead[] = [];

    for (const node of answered.nodes) {
      const records: CalendarEventRecord[] = [];

      // The events are read here, not beneath the node, to keep the call stacks shallow.
      for (const event of node.eventPage === null ? [] : node.eventPage.nodes) {
        records.push(toEventRecord(event));
      }

      nodes.push(
        toGroupNode(
          node,
          node.eventPage === null
            ? null
            : toEventPageRead(node.eventPage, records),
        ),
      );

      if (node.childPage) {
        queue.push(node.childPage);
      }
    }

    pages.push(toGroupPage(answered, nodes));
  }

  return pages;
}

// 🔏 Private Functions

/**
 * Reads one group: its counts and values when the query asked for them, and its events when the depth reached them.
 */
function toGroupNode(
  node: GroupNodeAnswered,
  events: EventPageRead | null,
): GroupNodeRead {
  const read: GroupNodeRead = {
    count: node.count,
    events,
    hasChildren: node.hasChildren,
    id: node.id,
    key: node.key,
    label: node.label,
    level: node.level,
  };

  if (node.columnCounts !== null) {
    read.columnCounts = node.columnCounts;
  }

  if (node.dayCounts !== null) {
    read.dayCounts = node.dayCounts;
  }

  if (node.previews !== null) {
    read.previews = node.previews;
  }

  if (node.values !== null) {
    read.values = node.values;
  }

  return read;
}

/**
 * Reads the page of groups an answer holds, with the groups it read.
 */
function toGroupPage(
  answered: GroupPageAnswered,
  nodes: GroupNodeRead[],
): GroupPageRead {
  return {
    nodes,
    page: { ...answered.pageInfo, total: answered.totalCount },
    parent: answered.parent ?? "",
  };
}
