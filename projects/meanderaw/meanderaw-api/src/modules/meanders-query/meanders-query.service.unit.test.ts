import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { ConditionOperator, SortOrder } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../attributes/attributes.service";

import { MeandersQueryService } from "./meanders-query.service";
import { GroupingSqlService } from "./modules/grouping-sql/grouping-sql.service";
import { MeandersCheckService } from "./modules/meanders-check/meanders-check.service";
import { MeandersMapService } from "./modules/meanders-map/meanders-map.service";
import { QueryLookupService } from "./modules/query-lookup/query-lookup.service";
import { SortingSqlService } from "./modules/sorting-sql/sorting-sql.service";

/** A lookup row for a field, or a value of `parent_id`. */
const lookup = (slug: string, overrides: object = {}): object => ({
  id: slug,
  is_filter_required: false,
  is_filterable: true,
  is_groupable: true,
  is_selectable: true,
  is_sortable: true,
  level: "attribute",
  parent_id: null,
  slug,
  value_type: "category",
  ...overrides,
});

const LOOKUP = [
  lookup("rows", { is_filter_required: true, value_type: "number" }),
  lookup("dot-count"),
  lookup("mute", { is_selectable: false, is_sortable: false }),
  // Every flag set, so only its level refuses it.
  lookup("size", { level: "root" }),
];

/** Two meanders of a page, which the page statement answers with. */
const PAGE = ["9", "4"].map((id) => ({
  code: `code-${id}`,
  columns: "1",
  id,
  is_hardcoded: false,
  lattice: "square",
  repeats: "1",
  rows: "2",
  symmetrical_codes: "",
  total: 2,
}));

/** What the statement with this SQL answers. */
const answerTo = (sql: string): object[] => {
  if (sql.includes("is_filter_required or")) return LOOKUP;
  if (sql.includes('"picked" as') && sql.includes('"sorted" as')) return PAGE;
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
  vi.fn<(sql: string, parameters?: unknown[]) => object[]>(answerTo);

const runner = {
  commitTransaction: vi.fn<() => void>(),
  query,
  release: vi.fn<() => void>(),
  startTransaction: vi.fn<() => void>(),
};

const dataSource = {
  createQueryRunner: (): typeof runner => runner,
  options: { schema: "meanderaw", type: "postgres" },
  query: vi.fn<() => object[]>(() => [{ snapshot: "1" }]),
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
  GroupingSqlService,
  MeandersCheckService,
  MeandersMapService,
  QueryLookupService,
  SortingSqlService,
  { provide: getDataSourceToken(), useValue: dataSource },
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
  "id",
  `"option".slug`,
  `"page".code`,
  `"page".slug`,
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
        levels: [{ field: "dot-count", order: SortOrder.ASCENDING }],
      },
    };
    await service.meanders(paged);
    await service.meanders({ ...paged, grouping: { levels: ["dot-count"] } });
    const attributes = await buildTestingModule(AttributesService, {
      providers: [{ provide: getDataSourceToken(), useValue: dataSource }],
    });
    await attributes.instance.findAll();

    const statements = query.mock.calls
      .map(([sql]) => sql)
      .filter((sql) => /^(select|with)/.test(sql) && sql.includes("order by"));
    const ends = statements.map((sql) => sql.split("\norder by ").at(-1) ?? "");

    // Lookup, page, selection, lookup, headings and the attributes.
    expect(statements).toHaveLength(6);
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

  it("keeps the order the page statement answered, with the selection", async () => {
    const service = await build();
    const page = await service.meanders({
      filtering: ROWS,
      pagination,
      selecting: { attributes: ["rows"] },
    });

    expect(page.meanders?.map(({ id }) => id)).toStrictEqual(["9", "4"]);
    expect(page.meanders?.map(({ attributes }) => attributes)).toMatchObject([
      [{ slug: "rows", values: ["0"] }],
      [{ slug: "rows", values: ["2"] }],
    ]);
    expect(page.pageInfo).toStrictEqual({ ...pagination, total: 2 });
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

  it("answers an empty page of headings with both totals", async () => {
    expect.hasAssertions();

    const service = await build();
    const none = {
      count: null,
      items: 7,
      name: null,
      note: null,
      slug: null,
      total: 3,
    };
    query.mockImplementation((sql) =>
      sql.includes('"headings" as') ? [none] : answerTo(sql),
    );
    const grouped = {
      filtering: ROWS,
      grouping: { levels: ["dot-count"] },
      pagination,
    };

    await expect(service.meanders(grouped)).resolves.toStrictEqual({
      groups: { headings: [], pageInfo: { ...pagination, total: 3 } },
      meanders: null,
      pageInfo: { ...pagination, total: 7 },
    });
    query.mockImplementation(answerTo);
  });

  it("pages headings until the path is as deep as the grouping", async () => {
    const service = await build();
    const grouped = {
      filtering: ROWS,
      grouping: { levels: ["dot-count"] },
      pagination,
    };

    await expect(service.compile(grouped)).resolves.toMatchObject({
      level: { field: { slug: "dot-count" } },
    });
    await expect(
      service.compile({ ...grouped, path: ["dot-count/other"] }),
    ).resolves.toMatchObject({ level: undefined });
  });

  it("keeps every meander without a filter where none is required", async () => {
    expect.hasAssertions();

    const service = await build();
    query.mockImplementation((sql) =>
      sql.includes("is_filter_required or") ? [] : answerTo(sql),
    );
    const { statement } = await service.compile({ pagination });

    expect(statement.sql).toContain(`from meanders as "meander" where true`);
    query.mockImplementation(answerTo);
  });

  it.each([
    [
      "a sort by an unsortable attribute",
      { sorting: { levels: [{ field: "mute", order: SortOrder.ASCENDING }] } },
      "mute cannot be sorted by.",
    ],
    [
      "an unselectable attribute",
      { selecting: { attributes: ["mute"] } },
      "mute cannot be selected.",
    ],
    [
      "a sort by a root",
      { sorting: { levels: [{ field: "size", order: SortOrder.ASCENDING }] } },
      "size cannot be sorted by.",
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
      service.compile({ filtering: ROWS, pagination, ...part }),
    ).rejects.toThrow(message);
  });
});
