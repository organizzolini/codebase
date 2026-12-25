import { getDataSourceToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LevelsService } from "../levels/levels.service";
import { NumbersQueryService } from "../numbers-query/numbers-query.service";

import { NumbersService } from "./numbers.service";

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

const compileNumbers = vi.fn<NumbersQueryService["compileNumbers"]>();
const levelPage = vi.fn<LevelsService["page"]>();
const query =
  vi.fn<(text: string, parameters: unknown[]) => Promise<unknown>>();

const build = async (): Promise<NumbersService> => {
  const { instance } = await buildTestingModule(NumbersService, {
    providers: [
      { provide: LevelsService, useValue: { page: levelPage } },
      { provide: NumbersQueryService, useValue: { compileNumbers } },
      {
        provide: getDataSourceToken(),
        useValue: {
          createQueryRunner: (): typeof runner => runner,
          options: { schema: "enumerrans", type: "postgres" },
          query,
        },
      },
    ],
  });

  return instance;
};

/** Answers the rows query, then the tags query. */
const answer = (rows: unknown[], tags: unknown[]): void => {
  query.mockReset();
  query.mockResolvedValueOnce(rows).mockResolvedValueOnce(tags);
};

describe(NumbersService, () => {
  beforeEach(() => {
    statement.mockReset();
    setting.mockReset();
    compileNumbers.mockReset();
    levelPage.mockReset();
    compileNumbers.mockReturnValue({
      parameters: [],
      sort: ["position"],
      sql: "statement",
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersService, {
      providers: [
        { provide: LevelsService, useValue: {} },
        { provide: NumbersQueryService, useValue: {} },
        { provide: getDataSourceToken(), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(NumbersService);
  });

  describe("rowsOf", () => {
    it("keeps the order given, skips values not stored, and returns each its own tags", async () => {
      const service = await build();
      answer(
        [
          { divisor_sum: "28", value: "12" },
          { divisor_sum: "3", value: "2" },
        ],
        [
          { slug: "composite", value: "12" },
          { slug: "prime", value: "2" },
        ],
      );

      await expect(
        service.rowsOf([12, 2, 999], ["divisor-sum"], ["composite", "prime"]),
      ).resolves.toStrictEqual([
        {
          fields: [{ slug: "divisor-sum", value: 28 }],
          tags: ["composite"],
          value: 12,
        },
        {
          fields: [{ slug: "divisor-sum", value: 3 }],
          tags: ["prime"],
          value: 2,
        },
      ]);
      expect(query).toHaveBeenCalledTimes(2);
      expect(query).toHaveBeenLastCalledWith(expect.any(String), [
        [12, 2, 999],
        ["composite", "prime"],
      ]);
    });

    it("selects every field and tag by default, two queries in all", async () => {
      const service = await build();
      answer([{ value: "6" }], [{ slug: "perfect", value: "6" }]);

      const [row] = await service.rowsOf([6]);

      expect(row?.tags).toStrictEqual(["perfect"]);
      expect(row?.fields.length).toBeGreaterThan(5);
      expect(query).toHaveBeenCalledTimes(2);
      expect(query).toHaveBeenLastCalledWith(
        expect.not.stringContaining("tag_trees"),
        [[6], null],
      );
    });

    it("reads the tag tree for a selected branch", async () => {
      const service = await build();
      answer([{ value: "6" }], []);

      await service.rowsOf([6], [], ["perfection"]);

      expect(query).toHaveBeenLastCalledWith(
        expect.stringContaining("tag_trees"),
        [[6], ["perfection"], expect.arrayContaining(["exact-ratio"])],
      );
    });
  });

  describe("numbers", () => {
    it("pages the numbers of its one analytical statement", async () => {
      const service = await build();
      statement.mockReturnValue([
        { total: 25, value: 3 },
        { total: 25, value: 5 },
      ]);
      answer([{ value: "3" }, { value: "5" }], []);

      await expect(
        service.numbers({
          pagination: { page: 2, size: 2 },
          selecting: { attributes: [] },
        }),
      ).resolves.toStrictEqual({
        groups: null,
        numbers: [
          { fields: [], tags: [], value: 3 },
          { fields: [], tags: [], value: 5 },
        ],
        pageInfo: { page: 2, size: 2, total: 25 },
      });
      expect(statement).toHaveBeenCalledTimes(1);
      expect(compileNumbers).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ page: { limit: 2, offset: 2 } }),
      );
      expect(setting).toHaveBeenCalledWith(
        "SELECT ducklake.raw_query('SET threads = 2')",
      );
    });

    it("holds no number for the one row of an empty page", async () => {
      const service = await build();
      statement.mockReturnValue([{ total: 25, value: null }]);
      answer([], []);

      await expect(
        service.numbers({ pagination: { page: 9, size: 5 } }),
      ).resolves.toStrictEqual({
        groups: null,
        numbers: [],
        pageInfo: { page: 9, size: 5, total: 25 },
      });
    });

    it.each([
      ["no path", undefined],
      ["a path short of the grouping", ["primality/composite"]],
    ])("answers the headings, and no numbers, for %s", async (_what, path) => {
      const groups = {
        headings: [],
        pageInfo: { page: 1, size: 5, total: 3 },
      };
      levelPage.mockResolvedValue({ groups, items: 40 });
      const service = await build();

      await expect(
        service.numbers(
          {
            grouping: { levels: ["primality", "abundance"] },
            pagination: { page: 1, size: 5 },
            ...(path === undefined ? {} : { path }),
          },
          ["mean-divisor-sum"],
        ),
      ).resolves.toStrictEqual({
        groups,
        numbers: null,
        pageInfo: { page: 1, size: 5, total: 40 },
      });
      expect(levelPage).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          request: expect.objectContaining({
            metrics: ["mean-divisor-sum"],
          }),
        }),
      );
      expect(compileNumbers).not.toHaveBeenCalled();
    });

    it("reads a view's grouping as its own", async () => {
      levelPage.mockResolvedValue({
        groups: { headings: [], pageInfo: { page: 1, size: 5, total: 0 } },
        items: 0,
      });
      const service = await build();

      await service.numbers({
        pagination: { page: 1, size: 5 },
        viewing: { view: "perfect-family" },
      });

      expect(levelPage).toHaveBeenCalledTimes(1);
    });

    it("refuses an unknown selected attribute at a level of headings", async () => {
      const service = await build();

      await expect(
        service.numbers({
          grouping: { levels: ["primality"] },
          pagination: { page: 1, size: 5 },
          selecting: { attributes: ["no-such"] },
        }),
      ).rejects.toMatchObject({ extensions: { code: "NOT_FOUND" } });
      expect(levelPage).not.toHaveBeenCalled();
    });

    it("turns a refused statement into BAD_USER_INPUT", async () => {
      compileNumbers.mockImplementation(() => {
        throw new RangeError("abundant cannot be sorted by.");
      });
      const service = await build();

      await expect(
        service.numbers({ pagination: { page: 1, size: 2 } }),
      ).rejects.toMatchObject({ extensions: { code: "BAD_USER_INPUT" } });
    });
  });
});
