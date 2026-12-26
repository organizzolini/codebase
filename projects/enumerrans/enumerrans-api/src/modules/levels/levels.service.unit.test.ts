import { getDataSourceToken } from "@nestjs/typeorm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { BucketsService } from "@codebase/enumerrans-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import { RequestsService } from "../requests/requests.service";

import { LevelsService } from "./levels.service";

const statement = vi.fn<(sql: string, parameters?: unknown[]) => unknown>();

/** Every other statement the session runs. */
const setting = vi.fn<(sql: string) => void>();

/** The analytical session `queryAnalytical` opens, its statement answered. */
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

const compileLevel = vi.fn<NumbersQueryService["compileLevel"]>();
/** Every row repeats its statement's total. */
const totalOf = vi.fn<NumbersQueryService["totalOf"]>(
  (rows) => rows[0]?.total ?? 0,
);

const dataSource = {
  createQueryRunner: (): typeof runner => runner,
  options: { schema: "enumerrans", type: "postgres" },
};

const build = async (): Promise<LevelsService> => {
  const { instance } = await buildTestingModule(LevelsService, {
    providers: [
      { provide: NumbersQueryService, useValue: { compileLevel, totalOf } },
      { provide: getDataSourceToken(), useValue: dataSource },
      BucketsService,
      RequestsService,
    ],
  });

  return instance;
};

const PAGE = { pagination: { page: 2, size: 5 } };

describe(LevelsService, () => {
  let requestsService: RequestsService;

  beforeAll(async () => {
    ({ instance: requestsService } = await buildTestingModule(RequestsService));
  });

  beforeEach(() => {
    statement.mockReset();
    setting.mockReset();
    compileLevel.mockReset();
    compileLevel.mockResolvedValue({
      parameters: [1],
      sort: ["position"],
      sql: "statement",
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LevelsService, {
      providers: [
        { provide: NumbersQueryService, useValue: {} },
        { provide: getDataSourceToken(), useValue: {} },
        BucketsService,
        RequestsService,
      ],
    });

    expect(instance).toBeInstanceOf(LevelsService);
  });

  it("runs the level's one statement and names its headings", async () => {
    statement.mockReturnValue([
      {
        count: 4,
        items: 7,
        "mean-divisor-sum": 2.5,
        slug: "composite",
        total: 9,
      },
    ]);
    const service = await build();

    await expect(
      service.page(
        requestsService.toQueryRequest(
          {
            ...PAGE,
            grouping: { levels: ["abundance", "primality"] },
            path: ["abundance/abundant"],
          },
          ["mean-divisor-sum"],
        ),
      ),
    ).resolves.toMatchObject({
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
    });
    expect(statement).toHaveBeenCalledExactlyOnceWith(
      "statement\norder by position",
      [1],
    );
    expect(compileLevel).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        metrics: ["mean-divisor-sum"],
        page: { limit: 5, offset: 5 },
        path: ["abundance/abundant"],
      }),
    );
    expect(setting).toHaveBeenCalledWith(
      "SELECT ducklake.raw_query('SET threads = 2')",
    );
  });

  it("answers no headings, no numbers and a total of zero for no rows", async () => {
    statement.mockReturnValue([]);
    const service = await build();

    await expect(
      service.page(requestsService.toQueryRequest(PAGE)),
    ).resolves.toStrictEqual({
      groups: { headings: [], pageInfo: { page: 2, size: 5, total: 0 } },
      items: 0,
    });
  });
});
