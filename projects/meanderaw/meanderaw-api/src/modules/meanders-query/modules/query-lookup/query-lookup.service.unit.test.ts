import { getDataSourceToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { QueryRootsService, SortOrder } from "@codebase/interface";
import { AnalyticalIngestService } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ATTRIBUTE_LEVEL_SQL } from "../../../../meanderaw-api.constants";

import { QueryLookupService } from "./query-lookup.service";

import type { AttributeCatalog, NamedAttribute } from "./query-lookup.types";

/** A lookup row: the required `rows` field. */
const ROW = {
  id: "r",
  is_filter_required: true,
  is_filterable: true,
  is_groupable: true,
  is_selectable: true,
  is_sortable: false,
  level: "attribute",
  name: "Rows",
  note: null,
  parent_id: null,
  slug: "rows",
  value: null,
  value_type: "number",
};

/** The value of a number, which is read apart. */
const VALUE_ROW = {
  ...ROW,
  id: "r4",
  is_filter_required: false,
  level: "value",
  parent_id: "r",
  slug: "rows-4",
  value: 4,
  value_type: null,
};

const ROWS: NamedAttribute = {
  id: "r",
  isFilterable: true,
  isGroupable: true,
  isRequired: true,
  isSelectable: true,
  isSortable: true,
  level: "attribute",
  name: "Rows",
  note: null,
  parentId: null,
  slug: "rows",
  valueType: null,
};

const FOURS: NamedAttribute = {
  ...ROWS,
  id: "4",
  level: "value",
  parentId: "r",
};

const CATALOG: AttributeCatalog = {
  bySlug: new Map([["rows", ROWS]]),
  numbers: new Map(),
  required: [ROWS],
};

describe(QueryLookupService, () => {
  let service: QueryLookupService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QueryLookupService, {
      providers: [
        { provide: getDataSourceToken(), useValue: {} },
        AnalyticalIngestService,
        QueryRootsService,
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QueryLookupService, {
      providers: [
        { provide: getDataSourceToken(), useValue: {} },
        AnalyticalIngestService,
        QueryRootsService,
      ],
    });

    expect(instance).toBeInstanceOf(QueryLookupService);
  });

  it("reads the named attributes, once each, and every required one", async () => {
    const query = vi.fn<(sql: string, parameters?: unknown[]) => object[]>(
      (sql) =>
        sql.includes("from attributes")
          ? [
              ROW,
              VALUE_ROW,
              { ...VALUE_ROW, id: "r5", slug: "rows-5", value: 5 },
            ]
          : [],
    );
    const runner = {
      commitTransaction: vi.fn<() => void>(),
      query,
      release: vi.fn<() => void>(),
      startTransaction: vi.fn<() => void>(),
    };
    const { instance } = await buildTestingModule(QueryLookupService, {
      providers: [
        {
          provide: getDataSourceToken(),
          useValue: {
            createQueryRunner: (): typeof runner => runner,
            options: { schema: "meanderaw", type: "postgres" },
          },
        },
        AnalyticalIngestService,
        QueryRootsService,
      ],
    });
    const catalog = await instance.readAttributes([
      "rows",
      "rows",
      "rows-5",
      "bad\0slug",
    ]);

    expect(catalog.bySlug.get("rows")).toMatchObject({
      id: "r",
      isRequired: true,
      level: "attribute",
      name: "Rows",
      note: null,
      parentId: null,
      valueType: "number",
    });
    expect(catalog.required.map(({ slug }) => slug)).toStrictEqual(["rows"]);
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining(`${ATTRIBUTE_LEVEL_SQL} as level`),
      ["rows", "rows-5"],
    );
    // A number's values are apart, but for one that is named.
    expect([...catalog.bySlug.keys()]).toStrictEqual(["rows", "rows-5"]);
    expect(catalog.numbers).toStrictEqual(
      new Map([
        [
          "r",
          new Map([
            ["r4", 4],
            ["r5", 5],
          ]),
        ],
      ]),
    );
    const [sql = ""] =
      query.mock.calls.find(([text]) => text.includes("from attributes")) ?? [];

    // Each named row, what is under it, and the values of a named root.
    for (const term of [
      "is_filter_required or slug = $1 or slug = $2 or ",
      "parent_id in (select id from attributes where (slug = $1 or slug = $2))",
      "parent_id in (select id from attributes where parent_id in (select id from attributes where (slug = $1 or slug = $2)))",
    ]) {
      expect(sql).toContain(term);
    }
    // Menu order.
    expect(sql).toContain(`order by rank, "value", slug, id`);
  });

  it("carries the message and BAD_USER_INPUT", () => {
    const error = service.badInput("No.");

    expect(error.message).toBe("No.");
    expect(error.extensions["code"]).toBe("BAD_USER_INPUT");
  });

  it("names the slug with NOT_FOUND", () => {
    const error = service.notFound("nope", "value");

    expect(error.message).toBe("No value is named nope.");
    expect(error.extensions["code"]).toBe("NOT_FOUND");
  });

  it("returns the attribute of a slug", () => {
    expect(service.attributeOf(CATALOG, "rows")).toBe(ROWS);
  });

  it("reads an attribute by its level, under a parent or not", () => {
    const bind = vi.fn<(id: string) => string>((id) => `$${id}`);
    const rooted = { ...ROWS, parentId: "size" };

    expect(service.namesSql(bind, [rooted, FOURS])).toBe(
      `(parent_id = $r or id = $4)`,
    );
  });

  it("writes a number as a heading's slug, and reads it back", () => {
    expect(service.headingSlug(4)).toBe("4");
    expect(service.headingSlug(0.125)).toBe("0-125");
    expect(service.headingNumber("0-125")).toBe(0.125);
    expect(service.headingNumber("4")).toBe(4);
    expect(service.headingNumber("rows-4")).toBeUndefined();
    // More digits than a number holds.
    expect(service.headingNumber("9".repeat(400))).toBeUndefined();
  });

  const field = (
    slug: string,
    overrides: Partial<NamedAttribute> = {},
  ): NamedAttribute => ({
    ...ROWS,
    id: slug,
    slug,
    ...overrides,
  });
  /** A root heading three fields, one of each only groupable or sortable. */
  const ROOTED: AttributeCatalog = {
    bySlug: new Map(
      [
        field("size", { level: "root" }),
        field("width", { isSortable: false, parentId: "size" }),
        field("height", { isGroupable: false, parentId: "size" }),
        field("area", { parentId: "size" }),
        // Under a root not read, so no root itself.
        field("trait", { parentId: "unread" }),
        field("loop", { level: "value", parentId: "trait" }),
      ].map((attribute) => [attribute.slug, attribute]),
    ),
    numbers: new Map(),
    required: [],
  };

  it("writes a root's groupable and sortable fields in its place", () => {
    expect(
      service.expandedQuery(
        {
          grouping: { levels: ["trait", "size"] },
          path: ["trait/loop"],
          sorting: { levels: [{ field: "size", order: SortOrder.DESCENDING }] },
        },
        ROOTED,
      ),
    ).toStrictEqual({
      grouping: { levels: ["trait", "width", "area"] },
      path: ["trait/loop"],
      sorting: {
        levels: [
          { field: "height", order: SortOrder.DESCENDING },
          { field: "area", order: SortOrder.DESCENDING },
        ],
      },
    });
  });

  it("sorts by each field once, in its first place", () => {
    const levels = ["area", "size"].map((slug) => ({
      field: slug,
      order: SortOrder.ASCENDING,
    }));

    expect(
      service.expandedQuery({ sorting: { levels } }, ROOTED),
    ).toStrictEqual({
      sorting: {
        levels: [
          { field: "area", order: SortOrder.ASCENDING },
          { field: "height", order: SortOrder.ASCENDING },
        ],
      },
    });
  });

  it("leaves levels naming no root as they are, repeats and all", () => {
    const levels = ["trait", "trait", "nope"];

    expect(
      service.expandedQuery({ grouping: { levels } }, ROOTED),
    ).toStrictEqual({
      grouping: { levels },
    });
  });
});
