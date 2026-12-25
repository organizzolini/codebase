import { describe, expect, it } from "vitest";

import { ConditionOperator } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { FilteringSqlService } from "./filtering-sql.service";

import type {
  AttributeCatalog,
  FilterTreeNode,
  NamedAttribute,
} from "../query-lookup/query-lookup.types";

/** An attribute whose id is its slug. */
const attribute = (
  slug: string,
  overrides: Partial<NamedAttribute> = {},
): NamedAttribute => ({
  id: slug,
  isFilterable: true,
  isGroupable: true,
  isRequired: false,
  isSelectable: true,
  isSortable: true,
  level: "attribute",
  parentId: null,
  slug,
  valueType: null,
  ...overrides,
});

const ROWS = attribute("rows", { isRequired: true });
const ATTRIBUTES = [
  ROWS,
  attribute("rows-2", { level: "value", parentId: "rows" }),
  attribute("rows-4", { level: "value", parentId: "rows" }),
  attribute("trait"),
  attribute("loop", { level: "value", parentId: "trait" }),
  attribute("hidden", { isFilterable: false }),
  // Every flag set, so only its level refuses it.
  attribute("size", { level: "root" }),
];
const CATALOG: AttributeCatalog = {
  bySlug: new Map(ATTRIBUTES.map((entry) => [entry.slug, entry])),
  required: [ROWS],
};

const is = (field: string, ...values: string[]): FilterTreeNode => ({
  condition: { field, operator: ConditionOperator.IS, values },
});
const loop = is("trait", "loop");
const rows = is("rows", "rows-4");

const build = async (): Promise<FilteringSqlService> => {
  const { instance } = await buildTestingModule(FilteringSqlService);

  return instance;
};

describe(FilteringSqlService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FilteringSqlService);

    expect(instance).toBeInstanceOf(FilteringSqlService);
  });

  it("reads every condition in one pass over the links the driver keeps", async () => {
    const service = await build();
    const statement = service.compile(
      { and: [rows, loop, { not: rows }] },
      CATALOG,
    );

    expect(statement.parameters).toStrictEqual(["rows-4", "loop"]);
    expect(statement.sql).toBe(
      `select "id" from (select "link".meander_id as "id", "wanted"."bits" from meander_attributes as "link" inner join (select distinct meander_id from meander_attributes where (attribute_id = $1)) as "driver" on "driver".meander_id = "link".meander_id inner join (select id, case when (id = $2) then 1 else 0 end + case when (id = $1) then 2 else 0 end as "bits" from attributes where (id = $2 or id = $1)) as "wanted" on "wanted".id = "link".attribute_id) as "links" group by "id" having (true and (bit_or("bits") & 1) <> 0 and not ((bit_or("bits") & 2) <> 0))`,
    );
  });

  it("reads the links no more often for more conditions", async () => {
    const service = await build();
    const reads = (root: FilterTreeNode): number =>
      service.compile(root, CATALOG).sql.split("from meander_attributes")
        .length;
    const added = [is("rows-2", "rows-2"), { or: [loop, { not: rows }] }];

    expect(reads({ and: [rows, loop, ...added] })).toBe(
      reads({ and: [rows, loop] }),
    );
  });

  it("tests two conditions on the same attributes with one bit", async () => {
    const service = await build();
    const { sql } = service.compile({ and: [rows, loop, loop] }, CATALOG);

    expect(sql).toContain(
      `having (true and (bit_or("bits") & 1) <> 0 and (bit_or("bits") & 1) <> 0)`,
    );
  });

  it("reads the plain links of a driver with no other condition", async () => {
    const service = await build();

    expect(service.compile(rows, CATALOG).sql).toBe(
      `select meander_id as "id" from meander_attributes where (attribute_id = $1)`,
    );
  });

  it("reads a field's values by their field, each meander once", async () => {
    const service = await build();
    const statement = service.compile(is("rows", "rows"), CATALOG);

    expect(statement.parameters).toStrictEqual(["rows"]);
    expect(statement.sql).toBe(
      `select distinct meander_id as "id" from meander_attributes where (attribute_id in (select id from attributes where parent_id = $1))`,
    );
  });

  it("reads every meander when nothing is required", async () => {
    const service = await build();
    const none = { ...CATALOG, required: [] };

    expect(service.compile(undefined, none).sql).toBe(
      `select id from meanders`,
    );
    expect(service.compile({ not: loop }, none).sql).toContain(
      `union all select id, 0 from meanders) as "links" group by "id" having not ((bit_or("bits") & 1) <> 0)`,
    );
  });

  it.each<[string, FilterTreeNode]>([
    ["the field itself", is("rows", "rows")],
    ["a value of it", is("rows-4", "rows-4")],
    ["is any of", is("rows", "rows-2", "rows-4")],
    ["is none of", { not: rows }],
    ["is none of beside another rule", { and: [loop, { not: rows }] }],
    ["a double exclusion", { not: { not: rows } }],
    ["a nested and", { and: [loop, { and: [rows] }] }],
    [
      "either of two rules on it",
      { or: [rows, { not: is("rows", "rows-2") }] },
    ],
    ["an or within every branch", { or: [{ and: [rows, loop] }, rows] }],
    ["an excluded or holding it", { not: { or: [loop, rows] } }],
    [
      "an excluded and of it alone",
      { not: { and: [rows, is("rows-2", "rows-2")] } },
    ],
  ])("accepts a filter with %s", async (_case, root) => {
    const service = await build();

    expect(() => service.compile(root, CATALOG)).not.toThrow();
  });

  it.each<[string, FilterTreeNode | undefined]>([
    ["no filter", undefined],
    ["another attribute only", loop],
    ["another attribute excluded", { not: loop }],
    ["it in one branch of an or", { or: [rows, loop] }],
    ["its exclusion in one branch of an or", { or: [{ not: rows }, loop] }],
    ["it in one side of an excluded and", { not: { and: [rows, loop] } }],
  ])("refuses a query with %s, naming the field", async (_case, root) => {
    const service = await build();

    expect(() => service.compile(root, CATALOG)).toThrow(
      "A query must filter by rows",
    );
  });

  it("tests the driver among the conditions when it keeps every value", async () => {
    const service = await build();
    const statement = service.compile({ not: rows }, CATALOG);

    expect(statement.parameters).toStrictEqual(["rows-4", "rows"]);
    expect(statement.sql).not.toContain(`as "driver"`);
    expect(statement.sql).toContain(
      `group by "id" having (bit_or("bits") & 2) <> 0 and not ((bit_or("bits") & 1) <> 0)`,
    );
  });

  it.each<[string, FilterTreeNode, string]>([
    ["an unknown field", is("nope", "rows"), "No attribute is named nope."],
    ["an unknown value", is("rows", "nope"), "No value is named nope."],
    ["a value elsewhere", is("rows", "loop"), "loop is not a value of rows."],
    [
      "an attribute not filterable",
      is("hidden", "hidden"),
      "hidden cannot be filtered by.",
    ],
    [
      "another operator",
      {
        condition: {
          field: "rows",
          operator: ConditionOperator.CONTAINS,
          values: ["rows"],
        },
      },
      "Only IS applies to rows.",
    ],
    [
      "another operator before its values",
      {
        condition: {
          field: "rows",
          operator: ConditionOperator.BETWEEN,
          values: ["2", ""],
        },
      },
      "Only IS applies to rows.",
    ],
    ["a root as the field", is("size", "size"), "size cannot be filtered by."],
    [
      "a root over an attribute",
      is("size", "rows"),
      "size cannot be filtered by.",
    ],
    ["an empty node", {}, "A filter node sets none"],
  ])("refuses %s", async (_case, node, message) => {
    const service = await build();

    expect(() => service.compile({ and: [rows, node] }, CATALOG)).toThrow(
      message,
    );
  });
});
