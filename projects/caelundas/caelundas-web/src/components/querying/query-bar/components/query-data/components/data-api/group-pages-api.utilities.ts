import { GroupPagesDocument } from "../../../../../../../graphql/generated/operations";
import { toSortLevelInputs } from "../../../sort-strip/sort-strip.utilities";

import { queryApi, toEventRecord, withDateRule } from "./events-api.utilities";

import type { GroupPagesQueryVariables } from "../../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../data-loader/calendar-records.types";
import type {
  EventPageRead,
  EventsReadQuery,
  GroupNodeAnswered,
  GroupNodeRead,
  GroupPageAnswered,
  GroupPageRead,
  GroupPagesOptions,
} from "./events-api.types";

// 🌎 Public Functions

/**
 * Reads the groups beneath each parent, or the top level when none is, each opened `depth` levels. Every page comes back in one list, the levels a depth opened after the ones asked for.
 */
export async function findGroupPages(
  query: EventsReadQuery,
  options: GroupPagesOptions,
): Promise<GroupPageRead[]> {
  const { eventGroupPages } = await queryApi(
    GroupPagesDocument,
    toVariables(query, options),
  );
  const pages: GroupPageRead[] = [];
  const queue: GroupPageAnswered[] = [...eventGroupPages];

  // A queue rather than a recursion keeps the call stacks shallow: a page's next levels are read after it.
  for (const answered of queue) {
    const nodes: GroupNodeRead[] = [];

    for (const node of answered.nodes) {
      nodes.push(toGroupNode(node, toEventsRead(node)));

      if (node.childPage !== null && node.childPage !== undefined) {
        queue.push(node.childPage);
      }
    }

    pages.push({
      nodes,
      page: { ...answered.pageInfo, total: answered.totalCount },
      parent: answered.parent ?? "",
    });
  }

  return pages;
}

// 🔏 Private Functions

/**
 * Reads a group's first page of events, when the answer holds one.
 */
function toEventsRead(node: GroupNodeAnswered): EventPageRead | null {
  const { eventPage } = node;

  if (eventPage === null) {
    return null;
  }

  const events: CalendarEventRecord[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const event of eventPage.nodes) {
    events.push(toEventRecord(event));
  }

  return {
    events,
    groupOrder: [],
    page: { ...eventPage.pageInfo, total: eventPage.totalCount },
  };
}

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
 * The variables of the query: the date rule in its filter, the sort as the API reads it.
 */
function toVariables(
  query: EventsReadQuery,
  options: GroupPagesOptions,
): GroupPagesQueryVariables {
  return {
    depth: options.depth,
    extras: options.extras ?? null,
    filter: withDateRule(query.filter ?? null, query.days),
    grouping: query.grouping ?? null,
    page: options.page,
    parents: [...options.parents],
    select: query.select ?? null,
    sort: toSortLevelInputs(query.sort ?? []),
  };
}
