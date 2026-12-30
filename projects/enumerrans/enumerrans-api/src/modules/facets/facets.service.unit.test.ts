import { getDataSourceToken } from "@nestjs/typeorm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { BucketsService } from "@codebase/enumerrans-core";
import { QueryPathsService, QueryRootsService } from "@codebase/interface";
import { AnalyticalIngestService } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import { RequestsService } from "../requests/requests.service";

import { FacetsService } from "./facets.service";

import type { FacetRow } from "../numbers-query/numbers-query.types";

const statement = vi.fn<(sql: string, parameters?: unknown[]) => unknown>();

/** Every other statement the session runs. */
const setting = vi.fn<(sql: string) => void>();

/** The analytical session `AnalyticalIngestService.query` opens, its statement answered. */
const runner = {
  commitTransaction: vi.fn<() => void>(),
  query: (sql: string, parameters?: unknown[]): unknown => {
    if (sql === "statement\norder by position")
      return statement(sql, parameters);
    setting(sql);
    return [];
  },
  release: vi.fn<() => void>(),
  startTransaction: vi.fn<() => void>(),
};

const compileFacet = vi.fn<NumbersQueryService["compileFacet"]>();
/** Every row repeats its statement's total. */
const totalOf = vi.fn<NumbersQueryService["totalOf"]>(
  (rows) => rows[0]?.total ?? 0,
);

const dataSource = {
  createQueryRunner: (): typeof runner => runner,
  options: { schema: "enumerrans", type: "postgres" },
};

const build = async (): Promise<FacetsService> => {
  const { instance } = await buildTestingModule(FacetsService, {
    providers: [
      { provide: NumbersQueryService, useValue: { compileFacet, totalOf } },
      { provide: getDataSourceToken(), useValue: dataSource },
      BucketsService,
      RequestsService,
      AnalyticalIngestService,
      QueryPathsService,
      QueryRootsService,
    ],
  });

  return instance;
};

const PAGE = { pagination: { page: 2, size: 5 } };

const row = (slug: null | string, extra: Partial<FacetRow> = {}): FacetRow => ({
  count: 4,
  items: 9,
  path: 0,
  slug,
  total: 9,
  ...extra,
});

describe(FacetsService, () => {
  let requestsService: RequestsService;
  let service: FacetsService;

  beforeAll(async () => {
    ({ instance: requestsService } = await buildTestingModule(RequestsService, {
      providers: [QueryPathsService, QueryRootsService],
    }));
    service = await build();
  });

  beforeEach(() => {
    statement.mockReset();
    setting.mockReset();
    compileFacet.mockReset();
    compileFacet.mockResolvedValue({
      parameters: [1],
      sort: ["position"],
      sql: "statement",
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FacetsService, {
      providers: [
        { provide: NumbersQueryService, useValue: {} },
        { provide: getDataSourceToken(), useValue: {} },
        BucketsService,
        RequestsService,
        AnalyticalIngestService,
        QueryPathsService,
        QueryRootsService,
      ],
    });

    expect(instance).toBeInstanceOf(FacetsService);
  });

  it("runs the facet's one statement and names its headings", async () => {
    statement.mockReturnValue([
      {
        count: 4,
        items: 7,
        "mean-divisor-sum": 2.5,
        path: 0,
        slug: "composite",
        total: 9,
      },
    ]);

    await expect(
      service.pages(
        requestsService.toQueryRequest(
          [
            {
              ...PAGE,
              grouping: { facets: ["abundance", "primality"] },
              path: ["abundance/abundant"],
            },
          ],
          ["mean-divisor-sum"],
        ),
      ),
    ).resolves.toMatchObject([
      {
        groups: {
          headings: [
            {
              count: 4,
              filter: "primality/composite",
              metrics: [{ slug: "mean-divisor-sum", value: 2.5 }],
              name: "Composite",
            },
          ],
          pageInfo: { page: 2, size: 5, total: 9 },
        },
        items: 7,
      },
    ]);
    expect(statement).toHaveBeenCalledExactlyOnceWith(
      "statement\norder by position",
      [1],
    );
    expect(compileFacet).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        metrics: ["mean-divisor-sum"],
        page: { limit: 5, offset: 5 },
        paths: [["abundance/abundant"]],
      }),
    );
    expect(setting).toHaveBeenCalledWith(
      "SELECT ducklake.raw_query('SET threads = 2')",
    );
  });

  it("answers no headings, no numbers and a total of zero for no rows", async () => {
    statement.mockReturnValue([]);

    await expect(
      service.pages(requestsService.toQueryRequest([PAGE])),
    ).resolves.toStrictEqual([
      {
        groups: { headings: [], pageInfo: { page: 2, size: 5, total: 0 } },
        items: 0,
      },
    ]);
  });

  describe("headingsOf", () => {
    it("names a branch's child from its tag, with its note, and Other", () => {
      const headings = service.headingsOf(
        [row("prime"), row("other")],
        "primality",
        [],
      );

      expect(headings.map(({ filter, name }) => [filter, name])).toStrictEqual([
        ["primality/prime", "Prime"],
        ["primality/other", "Other"],
      ]);
      expect(headings[0]?.note).toContain("greater than 1");
      expect(headings[1]?.note).toBeNull();
    });

    it("names a bucket by its bounds, and the numbers in none Other", () => {
      const headings = service.headingsOf(
        [row("1-5"), row("other")],
        "abundancy-by-0-5",
        [],
      );

      expect(headings.map(({ name, note }) => [name, note])).toStrictEqual([
        ["1.5–2", null],
        ["Other", null],
      ]);
    });

    it("carries each metric asked from its column, in order", () => {
      const [first] = service.headingsOf(
        [
          row("prime", {
            "mean-aliquot-sum": null,
            "mean-divisor-sum": 2.5,
          }),
        ],
        "primality",
        requestsService.metricsOf(["mean-divisor-sum", "mean-aliquot-sum"]),
      );

      expect(first?.metrics).toStrictEqual([
        { slug: "mean-divisor-sum", value: 2.5 },
        { slug: "mean-aliquot-sum", value: null },
      ]);
    });

    it("holds no heading for the one row of an empty page", () => {
      expect(
        service.headingsOf([row(null, { count: null })], "primality", []),
      ).toStrictEqual([]);
    });
  });
});
