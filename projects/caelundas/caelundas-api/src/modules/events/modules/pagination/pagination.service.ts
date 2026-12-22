import { BadRequestException, Injectable } from "@nestjs/common";

import {
  DEFAULT_PAGE_SIZE,
  MAXIMUM_PAGE_SIZE,
  pageSchema,
} from "./pagination.constants";

import type { CutRows, Page, PageInput } from "./pagination.types";

/**
 * Pages the list a query reads, counting its top-level rows: the groups when
 * the events are grouped, the events otherwise. It works after filter, sort
 * and group, so the sort decides which rows each page holds.
 */
@Injectable()
export class PaginationService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * One page of rows in their order, with the whole list's counts; a place
   * past the last page reads as the last.
   */
  public cut<Row>(rows: readonly Row[], page: Page): CutRows<Row> {
    const placed = this.place(rows.length, page);

    return {
      ...placed.info,
      rows: rows.slice(placed.offset, placed.offset + page.limit),
      total: rows.length,
    };
  }

  /**
   * Where a page of a list of `total` rows falls, one past the end reading as
   * the last.
   */
  public place(
    total: number,
    page: Page,
  ): { info: Page & { count: number }; offset: number } {
    const count = Math.max(1, Math.ceil(total / page.limit));
    const place = Math.min(page.page, count);

    return {
      info: { count, limit: page.limit, page: place },
      offset: (place - 1) * page.limit,
    };
  }

  /**
   * The page a query asked for: the first, of the default limit, for any it
   * leaves out. A place or limit out of range is rejected.
   */
  public sanitize(input: null | PageInput | undefined): Page {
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
