import { describe, expect, it, vi } from "vitest";

import { createTagIndex } from "../../../../../testing/tags/tag-index";
import { EventFilterCombinator } from "../../../filtering/modules/rules/event-filter-combinator.entities";
import { FilterOperator } from "../../../filtering/modules/rules/event-filter-rule.entities";

import { FilteringReadService } from "./filtering-read.service";

import type { FilteringService } from "../../../filtering/filtering.service";
import type { FilterableService } from "../../../filtering/modules/filterable/filterable.service";

const DATES: [string, string] = ["2026-03-01", "2026-03-02"];
const DATE_FILTER = {
  combinator: EventFilterCombinator.AND,
  rules: [
    { filterOperator: FilterOperator.BETWEEN, path: ["date"], values: DATES },
  ],
};

/** The service over a filtering service that reads the given days. */
function build(dates: [string, string] | null): FilteringReadService {
  return new FilteringReadService(
    {
      sanitize: vi.fn<(filter: unknown) => unknown>((filter) => filter),
    } as unknown as FilterableService,
    {
      parse: vi.fn<(filter: unknown) => unknown>((filter) => filter),
      readDateRange: vi.fn<(filter: unknown) => unknown>(() => dates),
    } as unknown as FilteringService,
  );
}

describe(FilteringReadService, () => {
  it("reads the days the date rule names", async () => {
    expect.hasAssertions();

    const index = await createTagIndex([]);
    const read = build(DATES).read({ filter: DATE_FILTER }, index, {
      required: true,
    });

    expect(read.dates).toStrictEqual(DATES);
    expect(read.filter).toBe(DATE_FILTER);
  });

  it("rejects a query with no date rule only when one is required", async () => {
    expect.hasAssertions();

    const index = await createTagIndex([]);
    const service = build(null);

    expect(() => service.read({}, index, { required: true })).toThrow(
      /date filter/u,
    );
    expect(service.read({}, index, { required: false }).dates).toBeNull();
  });
});
