import { BadRequestException, Injectable } from "@nestjs/common";

import {
  DEFAULT_PAGE_SIZE,
  MAXIMUM_PAGE_SIZE,
  pageSchema,
} from "./paging.constants";

import type { CalendarEventEntity } from "../events/events.entities";
import type { GroupNode } from "../grouping/grouping.types";
import type { EventPageInputEntity } from "./event-page-input.entities";
import type { CutRows, Page, PagedRows } from "./paging.types";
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
    if (groups.length === 0) {
      const cut = this.cut(events, page);

      return {
        count: cut.count,
        events: cut.rows,
        groups: [],
        limit: cut.limit,
        page: cut.page,
        total: cut.total,
      };
    }

    const cut = this.cut(groups, page);
    const ids = new Set<string>();

    for (const group of cut.rows) {
      for (const event of group.events) {
        ids.add(event.id);
      }
    }

    return {
      count: cut.count,
      events: events.filter((event) => ids.has(event.id)),
      groups: cut.rows,
      limit: cut.limit,
      page: cut.page,
      total: cut.total,
    };
  }

  /**
   * One page of any list of rows, in the order they came in, with the counts
   * of the whole list; a place past the last page is read as the last.
   */
  public cut<Row>(rows: readonly Row[], page: Page): CutRows<Row> {
    const count = Math.max(1, Math.ceil(rows.length / page.limit));
    const place = Math.min(page.page, count);
    const start = (place - 1) * page.limit;

    return {
      count,
      limit: page.limit,
      page: place,
      rows: rows.slice(start, start + page.limit),
      total: rows.length,
    };
  }

  /**
   * The page a query asked for: the first, of the default limit, for any it
   * leaves out. A place or limit out of range is rejected.
   */
  public sanitize(
    input: GraphQLData<EventPageInputEntity> | null | undefined,
  ): Page {
    const result = pageSchema.safeParse({
      ...input,
      limit: input?.limit ?? DEFAULT_PAGE_SIZE,
      page: input?.page ?? 1,
    });

    if (!result.success) {
      throw new BadRequestException(
        `A page starts at 1 and holds 1 to ${String(MAXIMUM_PAGE_SIZE)} rows.`,
      );
    }

    return result.data;
  }
}
