import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTags } from "../../../../../../../testing/tags/tag-index";
import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../tags/tags.service";

import { FilterOperator } from "./event-filter-rule.entities";
import { FilterableService } from "./filterable.service";

import type { TagSpec } from "../../../../../../../testing/tags/tag-index";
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
              filterOperator: "is_any_of",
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
      rules: [
        { filterOperator: "is_any_of", path: ["tag:root"], values: ["kept"] },
      ],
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
