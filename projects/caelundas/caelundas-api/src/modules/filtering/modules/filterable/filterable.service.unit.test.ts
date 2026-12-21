import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTags } from "../../../../../testing/tags/tag-index";
import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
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
    service: new FilterableService(new NaturalOrderService(), tags),
    tags,
  };
}

describe(FilterableService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(FilterableService, {
      mocks: [NaturalOrderService, TagsService],
    });

    expect(instance).toBeInstanceOf(FilterableService);
  });

  it("reads no flag when there is no filter to clean", async () => {
    expect.hasAssertions();

    const { index, service } = await build([]);

    expect(service.sanitize(null, index)).toBeNull();
    expect(service.sanitize(undefined, index)).toBeUndefined();
  });

  it("splits an any-of rule by orthogonal structural branch after reading the tag graph", async () => {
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

    expect(filter?.groups?.[0]?.rules).toStrictEqual([
      { filterOperator: "is_any_of", path: ["tag:root"], values: ["transit"] },
      { filterOperator: "is_any_of", path: ["tag:root"], values: ["aries"] },
    ]);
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
    expect(filter?.groups?.[0]?.groups?.[0]?.rules).toStrictEqual([
      { filterOperator: "is_any_of", path: ["tag:root"], values: ["transit"] },
      { filterOperator: "is_any_of", path: ["tag:root"], values: ["aries"] },
    ]);
  });

  it("keeps a has-any-of rule whole across branches", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        children: [
          { id: "transit", name: "Transit", rank: 1 },
          { id: "aries", name: "Aries", rank: 2 },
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
            filterOperator: "has_any_of",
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
        filterOperator: "has_any_of",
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
              filterOperator: "has_any_of",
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
          filterOperator: "has_any_of",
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

  it("splits a multi-branch is_any_of rule inside a nested group and preserves negated", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        children: [
          {
            children: [
              { id: "aries", key: "sign_zodiac_aries", name: "Aries" },
            ],
            flags: { isFilterable: false },
            id: "zodiac",
            key: "sign_zodiac",
            name: "Zodiac",
          },
          {
            children: [{ id: "full", key: "sign_transit_full", name: "Full" }],
            flags: { isFilterable: false },
            id: "transit",
            key: "sign_transit",
            name: "Transit",
          },
        ],
        id: "sign",
        key: "sign",
        name: "Sign",
      },
    ]);

    expect(
      service.sanitize(
        {
          combinator: "and",
          groups: [
            {
              combinator: "or",
              rules: [
                {
                  filterOperator: "is_any_of",
                  negated: false,
                  path: ["tag:sign"],
                  values: ["sign_zodiac_aries", "sign_transit_full"],
                },
              ],
            },
          ],
          rules: [],
        },
        index,
      ),
    ).toStrictEqual({
      combinator: "and",
      groups: [
        {
          combinator: "or",
          groups: [
            {
              combinator: "and",
              groups: [],
              rules: [
                {
                  filterOperator: "is_any_of",
                  negated: false,
                  path: ["tag:sign"],
                  values: ["sign_zodiac_aries"],
                },
                {
                  filterOperator: "is_any_of",
                  negated: false,
                  path: ["tag:sign"],
                  values: ["sign_transit_full"],
                },
              ],
            },
          ],
          rules: [],
        },
      ],
      rules: [],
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
              filterOperator: "has_any_of",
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
          filterOperator: "has_any_of",
          path: ["tag:root"],
          values: ["group_only"],
        },
      ],
    });
  });

  it("splits an any-of rule by branch when roots and values are named by key", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        children: [
          {
            flags: { isFilterable: false },
            id: "0199b1a0-0000-7000-8000-000000000011",
            key: "sign_transit",
            name: "Transit",
            rank: 1,
          },
          {
            children: [
              {
                id: "0199b1a0-0000-7000-8000-000000000013",
                key: "sign_zodiac_aries",
                name: "Aries",
              },
            ],
            flags: { isFilterable: false },
            id: "0199b1a0-0000-7000-8000-000000000012",
            key: "sign_zodiac",
            name: "Zodiac",
            rank: 2,
          },
        ],
        id: "0199b1a0-0000-7000-8000-000000000010",
        key: "sign",
        name: "Sign",
      },
    ]);
    const filter = service.sanitize(
      {
        combinator: "and",
        rules: [
          {
            filterOperator: "is_any_of",
            path: ["tag:sign"],
            values: ["sign_transit", "sign_zodiac_aries"],
          },
        ],
      },
      index,
    );

    expect(filter?.groups?.[0]?.rules).toStrictEqual([
      {
        filterOperator: "is_any_of",
        path: ["tag:sign"],
        values: ["sign_transit"],
      },
      {
        filterOperator: "is_any_of",
        path: ["tag:sign"],
        values: ["sign_zodiac_aries"],
      },
    ]);
  });

  it("keeps the negation of a rule, splits rules in nested groups, and joins unknown tags to the first branch", async () => {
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
          {
            children: [{ id: "aries", name: "Aries" }],
            flags: { isFilterable: false },
            id: "other",
            name: "Other",
            rank: 3,
          },
        ],
        id: "root",
        name: "Root",
      },
    ]);
    const filter = service.sanitize(
      {
        combinator: "or",
        groups: [
          {
            combinator: "and",
            rules: [
              {
                filterOperator: "is_any_of",
                negated: false,
                path: ["tag:root"],
                values: ["transit", "aries", "stranger"],
              },
              {
                filterOperator: "is_any_of",
                path: ["tag:root"],
                values: ["gone", "stranger"],
              },
              {
                filterOperator: "is_any_of",
                negated: true,
                path: ["tag:root"],
                values: ["transit", "aries"],
              },
              {
                filterOperator: "is_any_of",
                path: ["tag:other"],
                values: ["x", "y"],
              },
              { filterOperator: "between", path: ["date"], values: ["a", "b"] },
              { filterOperator: "is_any_of", path: ["tag:root"] },
            ],
          },
        ],
      },
      index,
    );
    const [group] = filter?.groups ?? [];

    expect(filter?.rules).toStrictEqual([]);
    expect(group?.groups?.[0]?.rules).toStrictEqual([
      {
        filterOperator: "is_any_of",
        negated: false,
        path: ["tag:root"],
        values: ["transit", "stranger"],
      },
      {
        filterOperator: "is_any_of",
        negated: false,
        path: ["tag:root"],
        values: ["aries"],
      },
    ]);
    expect(group?.rules).toHaveLength(5);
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

  it("splits nested classifying branches under a depth-1 parent while keeping same-branch alternatives together", async () => {
    expect.hasAssertions();

    const aries: TagSpec = {
      id: "0199b1a0-0000-7000-8000-000000000101",
      key: "sign_zodiac_aries",
      name: "Aries",
      rank: 1,
    };
    const leo: TagSpec = {
      id: "0199b1a0-0000-7000-8000-000000000102",
      key: "sign_zodiac_leo",
      name: "Leo",
      rank: 2,
    };
    const cancer: TagSpec = {
      id: "0199b1a0-0000-7000-8000-000000000103",
      key: "sign_zodiac_cancer",
      name: "Cancer",
      rank: 3,
    };
    const { index, service } = await build([
      {
        id: "0199b1a0-0000-7000-8000-000000000098",
        key: "empty",
        name: "Empty",
      },
      {
        children: [
          {
            children: [
              aries,
              leo,
              cancer,
              {
                children: [
                  {
                    children: [aries, leo],
                    id: "0199b1a0-0000-7000-8000-000000000111",
                    key: "sign_zodiac_element_fire",
                    name: "Fire",
                  },
                  {
                    children: [cancer],
                    id: "0199b1a0-0000-7000-8000-000000000112",
                    key: "sign_zodiac_element_water",
                    name: "Water",
                  },
                ],
                id: "0199b1a0-0000-7000-8000-000000000110",
                key: "sign_zodiac_element",
                name: "Element",
              },
              {
                children: [
                  {
                    children: [aries, cancer],
                    id: "0199b1a0-0000-7000-8000-000000000121",
                    key: "sign_zodiac_modality_cardinal",
                    name: "Cardinal",
                  },
                ],
                id: "0199b1a0-0000-7000-8000-000000000120",
                key: "sign_zodiac_modality",
                name: "Modality",
              },
            ],
            id: "0199b1a0-0000-7000-8000-000000000100",
            key: "sign_zodiac",
            name: "Zodiac",
          },
        ],
        id: "0199b1a0-0000-7000-8000-000000000099",
        key: "sign",
        name: "Sign",
      },
    ]);

    const across = service.sanitize(
      {
        combinator: "and",
        rules: [
          {
            filterOperator: "is_any_of",
            path: ["tag:sign"],
            values: [
              "sign_zodiac_element_fire",
              "sign_zodiac_element_water",
              "sign_zodiac_modality_cardinal",
            ],
          },
        ],
      },
      index,
    );
    const sameSigns = service.sanitize(
      {
        combinator: "and",
        rules: [
          {
            filterOperator: "is_any_of",
            path: ["tag:sign"],
            values: ["sign_zodiac_aries", "sign_zodiac_leo"],
          },
        ],
      },
      index,
    );

    expect(across?.groups?.[0]?.rules).toStrictEqual([
      {
        filterOperator: "is_any_of",
        path: ["tag:sign"],
        values: ["sign_zodiac_element_fire", "sign_zodiac_element_water"],
      },
      {
        filterOperator: "is_any_of",
        path: ["tag:sign"],
        values: ["sign_zodiac_modality_cardinal"],
      },
    ]);
    expect(sameSigns?.groups ?? []).toStrictEqual([]);
    expect(sameSigns?.rules).toStrictEqual([
      {
        filterOperator: "is_any_of",
        path: ["tag:sign"],
        values: ["sign_zodiac_aries", "sign_zodiac_leo"],
      },
    ]);
  });

  it("keeps filterable kind branches as OR alternatives while splitting non-filterable orthogonal axes", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        children: [
          {
            children: [
              { id: "major", key: "aspect_simple_major", name: "Major" },
            ],
            flags: { isFilterable: true },
            id: "simple",
            key: "aspect_simple",
            name: "Simple",
            rank: 1,
          },
          {
            children: [
              { id: "yod", key: "aspect_compound_triple_yod", name: "Yod" },
            ],
            flags: { isFilterable: true },
            id: "compound",
            key: "aspect_compound",
            name: "Compound",
            rank: 2,
          },
          {
            children: [{ id: "hard", key: "aspect_nature_hard", name: "Hard" }],
            flags: { isFilterable: false },
            id: "nature",
            key: "aspect_nature",
            name: "Nature",
            rank: 3,
          },
        ],
        flags: { isFilterable: false },
        id: "aspect",
        key: "aspect",
        name: "Aspect",
      },
    ]);

    const kindsOnly = service.sanitize(
      {
        combinator: "and",
        rules: [
          {
            filterOperator: "is_any_of",
            path: ["tag:aspect"],
            values: ["aspect_simple", "aspect_compound"],
          },
        ],
      },
      index,
    );

    expect(kindsOnly?.groups ?? []).toStrictEqual([]);
    expect(kindsOnly?.rules).toStrictEqual([
      {
        filterOperator: "is_any_of",
        path: ["tag:aspect"],
        values: ["aspect_simple", "aspect_compound"],
      },
    ]);

    const kindsWithAxis = service.sanitize(
      {
        combinator: "and",
        rules: [
          {
            filterOperator: "is_any_of",
            path: ["tag:aspect"],
            values: [
              "aspect_simple_major",
              "aspect_compound",
              "aspect_nature_hard",
            ],
          },
        ],
      },
      index,
    );

    expect(kindsWithAxis?.groups?.[0]?.rules).toStrictEqual([
      {
        filterOperator: "is_any_of",
        path: ["tag:aspect"],
        values: ["aspect_simple_major", "aspect_compound"],
      },
      {
        filterOperator: "is_any_of",
        path: ["tag:aspect"],
        values: ["aspect_nature_hard"],
      },
    ]);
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
              filterOperator: "has_any_of",
              path: [],
              values: [
                "month_2026_03",
                "end_month_2026_03",
                "during_month_2026_03",
              ],
            },
            {
              filterOperator: "has_any_of",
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
          filterOperator: "has_any_of",
          path: [],
          values: [
            "month_2026_03",
            "end_month_2026_03",
            "during_month_2026_03",
          ],
        },
        {
          filterOperator: "has_any_of",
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
              filterOperator: "has_any_of",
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
