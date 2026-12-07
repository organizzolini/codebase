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
    events: readonly CalendarEventEntity[],
    groups: readonly GroupNode[],
    page: Page,
  ): PagedRows {
    const total = groups.length > 0 ? groups.length : events.length;
    const count = Math.max(1, Math.ceil(total / page.size));
    const number = Math.min(page.number, count);
    const start = (number - 1) * page.size;
    const end = start + page.size;

    if (groups.length === 0) {
      return {
        count,
        events: events.slice(start, end),
        groups: [],
        number,
        size: page.size,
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
      number,
      size: page.size,
      total,
    };
  }

  /**
   * The page a query asked for, the first of the default size when it names
   * none; a place or size out of range is rejected.
   */
  public sanitize(page: EventPageInputEntity | null | undefined): Page {
    if (page === null || page === undefined) {
      return { number: 1, size: DEFAULT_PAGE_SIZE };
    }

    const result = pageSchema.safeParse(page);

    if (!result.success) {
      throw new BadRequestException(
        `A page starts at 1 and holds 1 to ${String(MAXIMUM_PAGE_SIZE)} rows.`,
      );
    }

    return {
      ...(result.data.flat === undefined ? {} : { flat: result.data.flat }),
      number: result.data.number,
      size: result.data.size,
    };
  }
}
