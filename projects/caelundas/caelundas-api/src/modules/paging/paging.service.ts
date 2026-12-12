import { BadRequestException, Injectable } from "@nestjs/common";

import {
  DEFAULT_PAGE_SIZE,
  MAXIMUM_PAGE_SIZE,
  pageSchema,
} from "./paging.constants";

import type { CalendarEventEntity } from "../events/events.entities";
import type { GroupNode } from "../grouping/grouping.types";
import type { EventPageInputEntity } from "./event-page-input.entities";
import type { Page, PagedRows } from "./paging.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Pages the list a query reads, counting its top-level rows: the groups when
 * the events are grouped, the events otherwise. It works after filter, sort
 * and group, so the sort decides which rows each page holds.
 */
@Injectable()
export class PagingService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The rows of one page and the counts of the whole list; events and groups
   * come ordered, and a grouped page keeps its groups' events in that order.
   */
  public apply(
    events: readonly GraphQLData<CalendarEventEntity>[],
    groups: readonly GroupNode[],
    page: Page,
  ): PagedRows {
    const total = groups.length > 0 ? groups.length : events.length;
    const count = Math.max(1, Math.ceil(total / page.limit));
    const place = Math.min(page.page, count);
    const start = (place - 1) * page.limit;
    const end = start + page.limit;

    if (groups.length === 0) {
      return {
        count,
        events: events.slice(start, end),
        groups: [],
        limit: page.limit,
        page: place,
        total,
      };
    }

    const shown = groups.slice(start, end);
    const ids = new Set<string>();

    for (const group of shown) {
      for (const event of group.events) {
        ids.add(event.id);
      }
    }

    return {
      count,
      events: events.filter((event) => ids.has(event.id)),
      groups: shown,
      limit: page.limit,
      page: place,
      total,
    };
  }

  /**
   * The page a query asked for: the first, of the default limit, for any it
   * leaves out; the deprecated number and size stand in for page and limit.
   * A place or limit out of range is rejected.
   */
  public sanitize(
    input: GraphQLData<EventPageInputEntity> | null | undefined,
  ): Page {
    const result = pageSchema.safeParse({
      ...input,
      limit: input?.limit ?? input?.size ?? DEFAULT_PAGE_SIZE,
      page: input?.page ?? input?.number ?? 1,
    });

    if (!result.success) {
      throw new BadRequestException(
        `A page starts at 1 and holds 1 to ${String(MAXIMUM_PAGE_SIZE)} rows.`,
      );
    }

    return result.data;
  }
}
