import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import {
  ConditionOperator,
  QueryPathsService,
  QueryRootsService,
  SortOrder,
} from "@codebase/interface";
import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../attributes/attributes.service";

import { MeandersQueryService } from "./meanders-query.service";
import { MeandersCheckService } from "./modules/meanders-check/meanders-check.service";
import { MeandersHeadingsService } from "./modules/meanders-headings/meanders-headings.service";
import { MeandersMapService } from "./modules/meanders-map/meanders-map.service";
import { QueryLookupService } from "./modules/query-lookup/query-lookup.service";

import type { AnalyticalStatement } from "@codebase/persistence";

/** A lookup row for a field, or a value of `parent_id`. */
const lookup = (slug: string, overrides: object = {}): object => ({
  id: slug,
  is_filter_required: false,
  is_filterable: true,
  is_groupable: true,
  is_selectable: true,
  is_sortable: true,
  kind: "attribute",
  name: slug,
  note: null,
  parent_id: null,
  slug,
  value_type: "category",
  ...overrides,
});

const LOOKUP = [
  lookup("rows", { is_filter_required: true, value_type: "number" }),
  lookup("dot-count"),
  lookup("mute", { is_selectable: false, is_sortable: false }),
  // Every flag set, so only its kind refuses it.
  lookup("size", { kind: "root" }),
  lookup("crowd", { kind: "root" }),
  ...Array.from({ length: 13 }, (_unused, index) =>
    lookup(`crowd-${String(index)}`, { parent_id: "crowd" }),
  ),
];

/** The columns of two meanders, in another order than their page's. */
const MEANDERS = ["4", "9"].map((id) => ({
  code: `code-${id}`,
  columns: "1",
  id,
  is_hardcoded: false,
  lattice: "square",
  repeats: "1",
  rows: "2",
  symmetrical_codes: "",
}));

/** What the statement with this SQL answers. */
const answerTo = (sql: string): object[] => {
  if (sql.includes("is_filter_required or")) return LOOKUP;
  if (sql.includes('"sorting" as')) {
    return ["9", "4"].map((id) => ({ id, path: 0, total: 2 }));
  }
  if (sql.includes('"meander".code, ')) return MEANDERS;
  if (sql.includes('"option"."value" from')) {
    return [
      {
        id: "r2",
        meander_id: "4",
        parent_id: "rows",
        slug: "rows-2",
        value: 2,
      },
    ];
  }

  return [];
};

const query =
  vi.fn<(sql: string, parameters: readonly unknown[]) => object[]>(answerTo);

/** Answers each statement as `AnalyticalIngestService.query` sends it, sorted. */
const analyticalIngestService = {
  query: (
    _dataSource: unknown,
    { sort, sql }: AnalyticalStatement,
    parameters: readonly unknown[],
  ): object[] => query(`${sql}\norder by ${sort.join(", ")}`, parameters),
  readSnapshot: vi.fn<() => Promise<string>>().mockResolvedValue("1"),
};

const ROWS = {
  root: {
    condition: {
      field: "rows",
      operator: ConditionOperator.ANY,
      values: [],
    },
  },
};
const pagination = { page: 1, size: 10 };

const providers = [
  MeandersCheckService,
  MeandersHeadingsService,
  MeandersMapService,
  QueryLookupService,
  { provide: getDataSourceToken(), useValue: {} },
  { provide: AnalyticalIngestService, useValue: analyticalIngestService },
  AnalyticalAnswersService,
  QuerySqlGroupingService,
  QuerySqlFilteringService,
  QuerySqlPaginationService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
  QuerySqlEntityService,
  QuerySqlPropertiesService,
  QueryPathsService,
  QueryRootsService,
];

const build = async (): Promise<MeandersQueryService> => {
  query.mockClear();
  const { instance } = await buildTestingModule(MeandersQueryService, {
    providers,
  });

  return instance;
};

/** The columns that alone name a row of the statement they end. */
const UNIQUE_TERMS = [
  `"meander".id`,
  `"option".slug`,
  `p."id"`,
  `p."slug"`,
  "id",
  "attribute.slug",
];

describe(MeandersQueryService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeandersQueryService, {
      providers,
    });

    expect(instance).toBeInstanceOf(MeandersQueryService);
  });

  it("ends every statement it sends in an order by a unique column", async () => {
    expect.hasAssertions();

    const service = await build();
    const paged = {
      filtering: ROWS,
      pagination,
      selecting: { attributes: ["rows"] },
      sorting: {
        facets: [{ field: "dot-count", order: SortOrder.ASCENDING }],
      },
    };
    await service.meanders(paged);
    await service.meanders({ ...paged, grouping: { facets: ["dot-count"] } });
    const attributes = await buildTestingModule(AttributesService, {
      providers: [
        { provide: getDataSourceToken(), useValue: {} },
        { provide: AnalyticalIngestService, useValue: analyticalIngestService },
        AnalyticalAnswersService,
      ],
    });
    await attributes.instance.findAll();

    const statements = query.mock.calls
      .map(([sql]) => sql)
      .filter((sql) => /^(select|with)/.test(sql) && sql.includes("order by"));
    const ends = statements.map((sql) => sql.split("\norder by ").at(-1) ?? "");

    // Lookup, page, meanders, selection; lookup, headings; the attributes.
    expect(statements).toHaveLength(7);
    for (const end of ends) {
      expect(end).not.toContain(")\n");
      expect(UNIQUE_TERMS).toContain(end.split(", ").at(-1));
    }
  });

  it("keeps selected values by the joined attribute, with no subquery", async () => {
    expect.hasAssertions();

    const service = await build();
    await service.meanders({
      filtering: ROWS,
      pagination,
      selecting: { attributes: ["rows", "dot-count"] },
    });
    const [sql = "", parameters] =
      query.mock.calls.find(([text]) =>
        text.includes('"option"."value" from'),
      ) ?? [];

    expect(sql).toContain(
      `("option".parent_id = $1 or "option".parent_id = $2)`,
    );
    expect(sql).not.toContain("select id from attributes");
    expect(parameters?.slice(0, 2)).toStrictEqual(["rows", "dot-count"]);
  });

  it("reads the page's meanders by id, keeping the page's order", async () => {
    const service = await build();
    const page = await service.meanders({
      filtering: ROWS,
      pagination,
      selecting: { attributes: ["rows"] },
    });

    expect(page.meanders?.map(({ code }) => code)).toStrictEqual([
      "code-9",
      "code-4",
    ]);
    expect(page.meanders?.map(({ attributes }) => attributes)).toMatchObject([
      [{ slug: "rows", values: ["0"] }],
      [{ slug: "rows", values: ["2"] }],
    ]);
    expect(page.pageInfo).toStrictEqual({ ...pagination, total: 2 });
  });

  it("reads every path's page, meanders and values in one statement each", async () => {
    const service = await build();
    query.mockImplementation((sql) =>
      sql.includes('"sorting" as')
        ? [
            { id: "9", path: 0, total: 2 },
            { id: "4", path: 0, total: 2 },
            { id: null, path: 1, total: 0 },
            { id: "4", path: 2, total: 1 },
          ]
        : answerTo(sql),
    );
    const pages = await service.meandersByPath(
      {
        filtering: ROWS,
        grouping: { facets: ["rows"] },
        pagination,
        selecting: { attributes: ["rows"] },
      },
      [["rows/2"], ["rows/3"], ["rows/4"]],
    );
    query.mockImplementation(answerTo);

    expect(
      pages.map(({ meanders, pageInfo }) => [
        pageInfo.total,
        meanders?.map(({ code }) => code),
      ]),
    ).toStrictEqual([
      [2, ["code-9", "code-4"]],
      [0, []],
      [1, ["code-4"]],
    ]);
    // Lookup, page, meanders, selection.
    const statements = query.mock.calls.filter(([sql]) =>
      /^(select|with)/.test(sql),
    );

    expect(statements).toHaveLength(4);
    // Each id a term of one list: `or` takes seconds for thousands.
    expect(statements[3]?.[0]).toMatch(
      /"link"\.meander_id in \(\$\d+::text::uuid, \$\d+::text::uuid\)/u,
    );
  });

  it("splits the codes of a meander's symmetrical twins", async () => {
    const service = await build();
    query.mockImplementation((sql) =>
      sql.includes('"meander".code, ')
        ? MEANDERS.map((row) => ({ ...row, symmetrical_codes: "a,b" }))
        : answerTo(sql),
    );
    const page = await service.meanders({ filtering: ROWS, pagination });
    query.mockImplementation(answerTo);

    expect(
      page.meanders?.map(({ symmetricalCodes }) => symmetricalCodes),
    ).toStrictEqual([
      ["a", "b"],
      ["a", "b"],
    ]);
  });

  it("leaves out a meander deleted since its page was read", async () => {
    const service = await build();
    query.mockImplementation((sql) =>
      sql.includes('"meander".code, ') ? MEANDERS.slice(0, 1) : answerTo(sql),
    );
    const page = await service.meanders({ filtering: ROWS, pagination });
    query.mockImplementation(answerTo);

    expect(page.meanders?.map(({ code }) => code)).toStrictEqual(["code-4"]);
  });

  it("answers a category's slugs, and a selected value's, as they are", async () => {
    const service = await build();
    const page = await service.meanders({
      filtering: ROWS,
      pagination,
      selecting: { attributes: ["dot-count"] },
    });

    expect(page.meanders?.map(({ attributes }) => attributes)).toMatchObject([
      [{ slug: "dot-count", values: [] }],
      [{ slug: "dot-count", values: [] }],
    ]);
  });

  it("pages headings until the path is as deep as the grouping", async () => {
    const service = await build();
    const grouped = {
      filtering: ROWS,
      grouping: { facets: ["dot-count"] },
      pagination,
    };

    await expect(service.compile([grouped])).resolves.toMatchObject({
      facet: { slug: "dot-count" },
    });
    await expect(service.meanders(grouped)).resolves.toMatchObject({
      groups: { headings: [] },
      meanders: null,
    });
    await expect(
      service.compile([{ ...grouped, path: ["dot-count/other"] }]),
    ).resolves.toMatchObject({ facet: undefined });
  });

  it("reads only the attributes a statement compares, groups or sorts", async () => {
    expect.hasAssertions();

    const service = await build();
    const { statement } = await service.compile([
      {
        filtering: ROWS,
        grouping: { facets: ["rows"] },
        pagination,
        selecting: { attributes: ["dot-count"] },
        sorting: {
          facets: [{ field: "dot-count", order: SortOrder.ASCENDING }],
        },
      },
    ]);

    expect(statement.sql).not.toContain("meander_attributes");
  });

  it("keeps every meander without a filter where none is required", async () => {
    expect.hasAssertions();

    const service = await build();
    query.mockImplementation((sql) =>
      sql.includes("is_filter_required or") ? [] : answerTo(sql),
    );
    const { statement } = await service.compile([{ pagination }]);

    expect(statement.sql).toContain(`from meanders as "meander" where true`);
    query.mockImplementation(answerTo);
  });

  it.each([
    [
      "a sort by an unsortable attribute",
      { sorting: { facets: [{ field: "mute", order: SortOrder.ASCENDING }] } },
      "mute cannot be sorted by.",
    ],
    [
      "an unselectable attribute",
      { selecting: { attributes: ["mute"] } },
      "mute cannot be selected.",
    ],
    [
      "a sort by a root",
      { sorting: { facets: [{ field: "size", order: SortOrder.ASCENDING }] } },
      "size cannot be sorted by.",
    ],
    [
      "a sort by a root of too many attributes",
      { sorting: { facets: [{ field: "crowd", order: SortOrder.ASCENDING }] } },
      "at most 12 attributes",
    ],
    [
      "a root selected",
      { selecting: { attributes: ["size"] } },
      "size cannot be selected.",
    ],
    ["a view", { viewing: { view: "arcade" } }, "Meanderaw keeps no views"],
    ["an oversized page", { pagination: { page: 1, size: 101 } }, "100"],
  ])("refuses %s", async (_case, part, message) => {
    const service = await build();

    await expect(
      service.compile([{ filtering: ROWS, pagination, ...part }]),
    ).rejects.toThrow(message);
  });
});
