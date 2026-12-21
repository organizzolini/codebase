import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTags } from "../../../../../testing/tags/tag-index";
import { TagsService } from "../../../tags/tags.service";

import { FilterOperator } from "./event-filter-rule.entities";
import { FilterableService } from "./filterable.service";

import type { TagSpec } from "../../../../../testing/tags/tag-index";
import type { TagIndex } from "../../../tags/tags.types";

/** The service over a graph of the given roots. */
async function build(roots: readonly TagSpec[]): Promise<{
  index: TagIndex;
  service: FilterableService;
  tags: TagsService;
}> {
  const { index, service: tags } = await createTags(roots);

  return {
    index,
    service: new FilterableService(tags),
    tags,
  };
}

describe(FilterableService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(FilterableService, {
      mocks: [TagsService],
    });

    expect(instance).toBeInstanceOf(FilterableService);
  });

  it("reads no flag when there is no filter to clean", async () => {
    expect.hasAssertions();

    const { index, service } = await build([]);

    expect(service.sanitize(null, index)).toBeNull();
    expect(service.sanitize(undefined, index)).toBeUndefined();
  });

  it("reads the enum filter operators of nested groups", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        children: [
          {
            flags: { isFilterable: false },
            id: "transit",
            name: "Transit",
            rank: 1,
          },
          {
            flags: { isFilterable: false },
            id: "aries",
            name: "Aries",
            rank: 2,
          },
        ],
        id: "root",
        name: "Root",
      },
    ]);
    const filter = service.sanitize(
      {
        combinator: "and",
        groups: [
          {
            combinator: "or",
            rules: [
              {
                filterOperator: FilterOperator.IS_ANY_OF,
                path: ["tag:root"],
                values: ["transit", "aries"],
              },
            ],
          },
        ],
      },
      index,
    );

    expect(filter?.groups?.[0]?.combinator).toBe("or");
    expect(filter?.groups?.[0]?.rules).toStrictEqual([
      {
        filterOperator: "is_any_of",
        path: ["tag:root"],
        values: ["transit", "aries"],
      },
    ]);
  });

  it("keeps a multi-branch is_any_of rule whole", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        children: [
          {
            flags: { isFilterable: false },
            id: "transit",
            name: "Transit",
            rank: 1,
          },
          {
            children: [{ id: "aries", name: "Aries" }],
            flags: { isFilterable: false },
            id: "zodiac",
            name: "Zodiac",
            rank: 2,
          },
        ],
        id: "root",
        name: "Root",
      },
    ]);
    const filter = service.sanitize(
      {
        combinator: "and",
        rules: [
          {
            filterOperator: "is_any_of",
            path: ["tag:root"],
            values: ["transit", "aries"],
          },
        ],
      },
      index,
    );

    expect(filter?.groups ?? []).toStrictEqual([]);
    expect(filter?.rules).toStrictEqual([
      {
        filterOperator: "is_any_of",
        path: ["tag:root"],
        values: ["transit", "aries"],
      },
    ]);
  });

  it("rejects a rule naming a tag with neither isFilterable nor isGroupable, naming its key and the flags", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        flags: { isFilterable: false, isGroupable: false },
        id: "0199b1a0-0000-7000-8000-000000000001",
        key: "no_filter",
        name: "Hidden",
      },
      {
        id: "0199b1a0-0000-7000-8000-000000000002",
        key: "kept_key",
        name: "Kept",
      },
    ]);

    expect(() =>
      service.sanitize(
        {
          combinator: "and",
          rules: [
            {
              filterOperator: "is_any_of",
              path: ["tag:root"],
              values: ["no_filter", "kept_key"],
            },
          ],
        },
        index,
      ),
    ).toThrow(/no_filter.*isFilterable.*isGroupable/u);
  });

  it("rejects a tag number rule naming a blocked root tag, while keeping tag-list rules for permitted children under a blocked root", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        flags: { isFilterable: false, isGroupable: false },
        id: "0199b1a0-0000-7000-8000-000000000004",
        key: "harmonic",
        name: "Harmonic",
      },
      {
        children: [
          {
            flags: { isFilterable: false, isGroupable: true },
            id: "0199b1a0-0000-7000-8000-000000000006",
            key: "group_child",
            name: "GroupChild",
          },
        ],
        flags: { isFilterable: false, isGroupable: false },
        id: "0199b1a0-0000-7000-8000-000000000005",
        key: "blocked_root",
        name: "BlockedRoot",
      },
      {
        flags: { isFilterable: false, isGroupable: true },
        id: "0199b1a0-0000-7000-8000-000000000007",
        key: "group_harmonic",
        name: "GroupHarmonic",
      },
    ]);

    expect(() =>
      service.sanitize(
        {
          combinator: "and",
          rules: [
            {
              filterOperator: "gt",
              path: ["tag:harmonic"],
              values: ["6"],
            },
          ],
        },
        index,
      ),
    ).toThrow(/harmonic.*isFilterable.*isGroupable/u);

    expect(() =>
      service.sanitize(
        {
          combinator: "and",
          rules: [
            {
              filterOperator: "gt",
              path: ["harmonic"],
              values: ["6"],
            },
          ],
        },
        index,
      ),
    ).toThrow(/harmonic.*isFilterable.*isGroupable/u);

    expect(
      service.sanitize(
        {
          combinator: "and",
          rules: [
            {
              filterOperator: "is_any_of",
              path: ["tag:blocked_root"],
              values: ["group_child"],
            },
            {
              filterOperator: "gt",
              path: ["tag:group_harmonic"],
              values: ["6"],
            },
            {
              filterOperator: "between",
              path: ["tag:unknown_root"],
              values: ["1", "6"],
            },
          ],
        },
        index,
      ),
    ).toStrictEqual({
      combinator: "and",
      groups: [],
      rules: [
        {
          filterOperator: "is_any_of",
          path: ["tag:blocked_root"],
          values: ["group_child"],
        },
        {
          filterOperator: "gt",
          path: ["tag:group_harmonic"],
          values: ["6"],
        },
        {
          filterOperator: "between",
          path: ["tag:unknown_root"],
          values: ["1", "6"],
        },
      ],
    });
  });

  it("passes through a rule naming a groupable, non-filterable tag unchanged", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        flags: { isFilterable: false, isGroupable: true },
        id: "0199b1a0-0000-7000-8000-000000000003",
        key: "group_only",
        name: "GroupOnly",
      },
    ]);

    expect(
      service.sanitize(
        {
          combinator: "and",
          rules: [
            {
              filterOperator: "is_any_of",
              path: ["tag:root"],
              values: ["group_only"],
            },
          ],
        },
        index,
      ),
    ).toStrictEqual({
      combinator: "and",
      groups: [],
      rules: [
        {
          filterOperator: "is_any_of",
          path: ["tag:root"],
          values: ["group_only"],
        },
      ],
    });
  });

  it("reads a filter that names no rules or no groups", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      { children: [{ id: "a", name: "A" }], id: "root", name: "Root" },
    ]);
    const nested = {
      combinator: "and",
      rules: [
        { filterOperator: "between", path: ["date"], values: ["a", "b"] },
      ],
    };
    const filter = service.sanitize(
      {
        combinator: "or",
        groups: [nested],
      } as unknown as Parameters<typeof service.sanitize>[0],
      index,
    );

    expect(filter?.rules).toStrictEqual([]);
    expect(filter?.groups?.[0]?.groups).toStrictEqual([]);
    expect(service.sanitize({ combinator: "or" }, index)).toStrictEqual({
      combinator: "or",
      groups: [],
      rules: [],
    });
  });

  it("accepts time keys and period roots while rejecting blocked real tags on an empty path", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        flags: { isFilterable: false, isGroupable: false },
        id: "0199b1a0-0000-7000-8000-000000000099",
        key: "no_filter",
        name: "Hidden",
      },
    ]);

    expect(
      service.sanitize(
        {
          combinator: "and",
          rules: [
            {
              filterOperator: "is_any_of",
              path: [],
              values: [
                "month_2026_03",
                "end_month_2026_03",
                "during_month_2026_03",
              ],
            },
            {
              filterOperator: "is_any_of",
              path: ["month"],
              values: ["month_2026_03"],
            },
          ],
        },
        index,
      ),
    ).toStrictEqual({
      combinator: "and",
      groups: [],
      rules: [
        {
          filterOperator: "is_any_of",
          path: [],
          values: [
            "month_2026_03",
            "end_month_2026_03",
            "during_month_2026_03",
          ],
        },
        {
          filterOperator: "is_any_of",
          path: ["month"],
          values: ["month_2026_03"],
        },
      ],
    });

    expect(() =>
      service.sanitize(
        {
          combinator: "and",
          rules: [
            {
              filterOperator: "is_any_of",
              path: [],
              values: ["no_filter"],
            },
          ],
        },
        index,
      ),
    ).toThrow(/no_filter.*isFilterable.*isGroupable/u);
  });
});
