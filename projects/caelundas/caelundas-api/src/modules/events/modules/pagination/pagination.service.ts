import { BadRequestException, Injectable } from "@nestjs/common";

import { DEFAULT_PAGE_SIZE, pageSchema } from "./pagination.constants";

import type { Page, PageInput } from "./pagination.types";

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
   * Where a page of a list of `total` rows falls, one past the end reading as
   * the last.
   */
  public place(
    total: number,
    page: Page,
  ): { info: Page & { count: number }; offset: number } {
    const count = Math.max(1, Math.ceil(total / page.size));
    const place = Math.min(page.page, count);

    return {
      info: { count, page: place, size: page.size },
      offset: (place - 1) * page.size,
    };
  }

  /**
   * The page a query asked for: the first, of the default size, for any it
   * leaves out. A place or size out of range is rejected.
   */
  public sanitize(input: null | PageInput | undefined, maximum: number): Page {
    const result = pageSchema.safeParse({
      ...input,
      page: input?.page ?? 1,
      size: input?.size ?? DEFAULT_PAGE_SIZE,
    });

    if (!result.success || result.data.size > maximum) {
      throw new BadRequestException(
        `A page starts at 1 and holds 1 to ${String(maximum)} rows.`,
      );
    }

    return result.data;
  }
}
