import { describe, expect, it } from "vitest";

import { createTags } from "../../../../../testing/tag-index";
import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { FilterOperator } from "../rules/event-filter-rule.entities";

import { FilterableService } from "./filterable.service";

import type { TagSpec } from "../../../../../testing/tag-index";
import type { TagsService } from "../../../tags/tags.service";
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
  it("reads no flag when there is no filter to clean", async () => {
    expect.hasAssertions();

    const { index, service } = await build([]);

    expect(service.sanitize(null, index)).toBeNull();
    expect(service.sanitize(undefined, index)).toBeUndefined();
  });

  it("splits an any-of rule by branch after reading the tag graph", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        children: [
          { id: "transit", name: "Transit", rank: 1 },
          {
            children: [{ id: "aries", name: "Aries" }],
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
            operator: "is_any_of",
            path: ["tag:root"],
            values: ["transit", "aries"],
          },
        ],
      },
      index,
    );

    expect(filter?.groups?.[0]?.rules).toStrictEqual([
      { operator: "is_any_of", path: ["tag:root"], values: ["transit"] },
      { operator: "is_any_of", path: ["tag:root"], values: ["aries"] },
    ]);
  });

  it("reads the enum filter operator as the string one", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        children: [
          { id: "transit", name: "Transit", rank: 1 },
          {
            children: [{ id: "aries", name: "Aries" }],
            id: "zodiac",
            name: "Zodiac",
            rank: 2,
          },
        ],
        id: "root",
        name: "Root",
      },
    ]);
    const byString = service.sanitize(
      {
        combinator: "and",
        rules: [
          {
            operator: "is_any_of",
            path: ["tag:root"],
            values: ["transit", "aries"],
          },
        ],
      },
      index,
    );
    const byEnum = service.sanitize(
      {
        combinator: "and",
        rules: [
          {
            filterOperator: FilterOperator.IS_ANY_OF,
            path: ["tag:root"],
            values: ["transit", "aries"],
          },
        ],
      },
      index,
    );

    expect(byEnum).toStrictEqual(byString);
    expect(byEnum?.groups?.[0]?.rules).toStrictEqual([
      { operator: "is_any_of", path: ["tag:root"], values: ["transit"] },
      { operator: "is_any_of", path: ["tag:root"], values: ["aries"] },
    ]);
  });

  it("reads the enum filter operator over the string one when both are sent", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        children: [{ id: "transit", name: "Transit", rank: 1 }],
        id: "root",
        name: "Root",
      },
    ]);
    const filter = service.sanitize(
      {
        combinator: "and",
        rules: [
          {
            filterOperator: FilterOperator.HAS_ANY_OF,
            operator: "is_any_of",
            path: ["tag:root"],
            values: ["transit"],
          },
        ],
      },
      index,
    );

    expect(filter?.groups ?? []).toStrictEqual([]);
    expect(filter?.rules).toStrictEqual([
      { operator: "has_any_of", path: ["tag:root"], values: ["transit"] },
    ]);
  });

  it("reads the enum filter operators of nested groups", async () => {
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
      { operator: "is_any_of", path: ["tag:root"], values: ["transit"] },
      { operator: "is_any_of", path: ["tag:root"], values: ["aries"] },
    ]);
  });

  it("rejects a rule that names neither a filter operator nor an operator, at any depth", async () => {
    expect.hasAssertions();

    const { index, service } = await build([]);

    expect(() =>
      service.sanitize(
        {
          combinator: "and",
          rules: [{ path: ["tag:root"], values: ["transit"] }],
        },
        index,
      ),
    ).toThrow("filterOperator");
    expect(() =>
      service.sanitize(
        {
          combinator: "and",
          groups: [
            {
              combinator: "or",
              rules: [{ path: ["date"], values: ["2026-03-01"] }],
            },
          ],
        },
        index,
      ),
    ).toThrow("filterOperator");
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
            operator: "has_any_of",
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
        operator: "has_any_of",
        path: ["tag:root"],
        values: ["transit", "aries"],
      },
    ]);
  });

  it("drops silently what the flag keeps out of the filter", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      { flags: { isFilterable: false }, id: "no-filter", name: "Hidden" },
      { id: "kept", name: "Kept" },
    ]);

    expect(
      service.sanitize(
        {
          combinator: "and",
          rules: [
            {
              operator: "is_any_of",
              path: ["tag:root"],
              values: ["no-filter", "kept"],
            },
          ],
        },
        index,
      ),
    ).toStrictEqual({
      combinator: "and",
      groups: [],
      rules: [{ operator: "is_any_of", path: ["tag:root"], values: ["kept"] }],
    });
  });

  it("keeps the negation of a rule, splits rules in nested groups, and joins unknown tags to the first branch", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      {
        children: [
          { id: "transit", name: "Transit", rank: 1 },
          {
            children: [{ id: "aries", name: "Aries" }],
            id: "zodiac",
            name: "Zodiac",
            rank: 2,
          },
          {
            children: [{ id: "aries", name: "Aries" }],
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
                negated: false,
                operator: "is_any_of",
                path: ["tag:root"],
                values: ["transit", "aries", "stranger"],
              },
              {
                operator: "is_any_of",
                path: ["tag:root"],
                values: ["gone", "stranger"],
              },
              {
                negated: true,
                operator: "is_any_of",
                path: ["tag:root"],
                values: ["transit", "aries"],
              },
              {
                operator: "is_any_of",
                path: ["tag:other"],
                values: ["x", "y"],
              },
              { operator: "between", path: ["date"], values: ["a", "b"] },
              { operator: "is_any_of", path: ["tag:root"] },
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
        negated: false,
        operator: "is_any_of",
        path: ["tag:root"],
        values: ["transit", "stranger"],
      },
      {
        negated: false,
        operator: "is_any_of",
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
      rules: [{ operator: "between", path: ["date"], values: ["a", "b"] }],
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

  it("offers the filter facets of the roots the flag allows", async () => {
    expect.hasAssertions();

    const { index, service, tags } = await build([
      { children: [{ id: "mars", name: "Mars" }], id: "body", name: "Body" },
      { flags: { isFilterable: false }, id: "hidden", name: "Hidden" },
    ]);
    const facets = service.facets(tags.toFacetRows(index));

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual(["Body"]);
    expect(facets[0]?.operation).toBe("filter");
    expect(facets[0]?.children.map((child) => child.tag.name)).toStrictEqual([
      "Mars",
    ]);
  });
});
