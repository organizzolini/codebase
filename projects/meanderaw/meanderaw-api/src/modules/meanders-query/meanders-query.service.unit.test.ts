import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { ConditionOperator, SortOrder } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../attributes/attributes.service";

import { MeandersQueryService } from "./meanders-query.service";
import { FilteringSqlService } from "./modules/filtering-sql/filtering-sql.service";
import { GroupingSqlService } from "./modules/grouping-sql/grouping-sql.service";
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
  parent_id: null,
  slug,
  ...overrides,
});

const LOOKUP = [
  lookup("rows", { is_filter_required: true }),
  lookup("dot-count"),
  lookup("mute", { is_selectable: false, is_sortable: false }),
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
  if (sql.includes('"option".parent_id from')) {
    return [{ id: "r2", meander_id: "4", parent_id: "rows", slug: "rows-2" }];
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
      operator: ConditionOperator.IS,
      values: ["rows"],
    },
  },
};
const pagination = { page: 1, size: 10 };

const providers = [
  FilteringSqlService,
  GroupingSqlService,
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

  it("keeps the order the page statement answered, with the selection", async () => {
    const service = await build();
    const page = await service.meanders({
      filtering: ROWS,
      pagination,
      selecting: { attributes: ["rows"] },
    });

    expect(page.meanders?.map(({ id }) => id)).toStrictEqual(["9", "4"]);
    expect(page.meanders?.map(({ attributes }) => attributes)).toMatchObject([
      [{ slug: "rows", values: [] }],
      [{ slug: "rows", values: ["rows-2"] }],
    ]);
    expect(page.pageInfo).toStrictEqual({ ...pagination, total: 2 });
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
    ["a view", { viewing: { view: "arcade" } }, "Meanderaw keeps no views"],
    ["an oversized page", { pagination: { page: 1, size: 101 } }, "100"],
  ])("refuses %s", async (_case, part, message) => {
    const service = await build();

    await expect(
      service.compile({ filtering: ROWS, pagination, ...part }),
    ).rejects.toThrow(message);
  });
});
