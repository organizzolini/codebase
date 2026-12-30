import { getDataSourceToken } from "@nestjs/typeorm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { FIELDS } from "@codebase/enumerrans-core";
import { QueryPathsService, QueryRootsService } from "@codebase/interface";
import { AnalyticalIngestService } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ATTRIBUTE_DEFINITIONS } from "../attributes/attributes.constants";
import { LevelsService } from "../levels/levels.service";
import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import { RequestsService } from "../requests/requests.service";

import { NumbersService } from "./numbers.service";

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

const compileNumbers = vi.fn<NumbersQueryService["compileNumbers"]>();
/** Every row repeats its statement's total. */
const totalOf = vi.fn<NumbersQueryService["totalOf"]>(
  (rows) => rows[0]?.total ?? 0,
);
const levelPages = vi.fn<LevelsService["pages"]>();
const query =
  vi.fn<(text: string, parameters: unknown[]) => Promise<unknown>>();

const build = async (): Promise<NumbersService> => {
  const { instance } = await buildTestingModule(NumbersService, {
    providers: [
      { provide: LevelsService, useValue: { pages: levelPages } },
      { provide: NumbersQueryService, useValue: { compileNumbers, totalOf } },
      {
        provide: getDataSourceToken(),
        useValue: {
          createQueryRunner: (): typeof runner => runner,
          options: { schema: "enumerrans", type: "postgres" },
          query,
        },
      },
      RequestsService,
      AnalyticalIngestService,
      QueryPathsService,
      QueryRootsService,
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
  let service: NumbersService;

  beforeAll(async () => {
    service = await build();
  });

  beforeEach(() => {
    statement.mockReset();
    setting.mockReset();
    compileNumbers.mockReset();
    levelPages.mockReset();
    compileNumbers.mockResolvedValue({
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
        RequestsService,
        AnalyticalIngestService,
        QueryPathsService,
        QueryRootsService,
      ],
    });

    expect(instance).toBeInstanceOf(NumbersService);
  });

  describe("rowsOf", () => {
    it("keeps the order given, skips values not stored, and returns each its own tags", async () => {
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
      answer([{ value: "6" }], []);

      await service.rowsOf([6], [], ["perfection"]);

      expect(query).toHaveBeenLastCalledWith(
        expect.stringContaining("tag_trees"),
        [[6], ["perfection"], expect.arrayContaining(["exact-ratio"])],
      );
    });
  });

  describe("pages", () => {
    it("pages the numbers of its one analytical statement", async () => {
      statement.mockReturnValue([
        { id: "3", path: 0, total: 25 },
        { id: "5", path: 0, total: 25 },
      ]);
      answer([{ value: "3" }, { value: "5" }], []);

      await expect(
        service.pages([
          {
            pagination: { page: 2, size: 2 },
            selecting: { attributes: [] },
          },
        ]),
      ).resolves.toStrictEqual([
        {
          groups: null,
          numbers: [
            { fields: [], tags: [], value: 3 },
            { fields: [], tags: [], value: 5 },
          ],
          pageInfo: { page: 2, size: 2, total: 25 },
        },
      ]);
      expect(statement).toHaveBeenCalledTimes(1);
      expect(compileNumbers).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ page: { limit: 2, offset: 2 } }),
      );
      expect(setting).toHaveBeenCalledWith(
        "SELECT ducklake.raw_query('SET threads = 2')",
      );
    });

    it("reads the numbers of every path once, a number on two among them", async () => {
      statement.mockReturnValue([
        { id: "3", path: 0, total: 2 },
        { id: "5", path: 0, total: 2 },
        { id: null, path: 1, total: 0 },
        { id: "5", path: 2, total: 1 },
      ]);
      answer([{ value: "3" }, { value: "5" }], []);

      const pages = await service.pages(
        [["primality/prime"], ["primality/unit"], ["primality/prime"]].map(
          (path) => ({
            grouping: { levels: ["primality"] },
            pagination: { page: 1, size: 2 },
            path,
            selecting: { attributes: [] },
          }),
        ),
      );

      expect(
        pages.map(({ numbers, pageInfo }) => [
          pageInfo.total,
          numbers?.map(({ value }) => value),
        ]),
      ).toStrictEqual([
        [2, [3, 5]],
        [0, []],
        [1, [5]],
      ]);
      expect(statement).toHaveBeenCalledTimes(1);
      expect(query).toHaveBeenCalledTimes(2);
      expect(query).toHaveBeenCalledWith(expect.any(String), [[3, 5]]);
    });

    it("holds no number for the one row of an empty page", async () => {
      statement.mockReturnValue([{ id: null, path: 0, total: 25 }]);
      answer([], []);

      await expect(
        service.pages([{ pagination: { page: 9, size: 5 } }]),
      ).resolves.toStrictEqual([
        {
          groups: null,
          numbers: [],
          pageInfo: { page: 9, size: 5, total: 25 },
        },
      ]);
    });

    it.each([
      ["no path", undefined],
      ["a path short of the grouping", ["primality/composite"]],
    ])("answers the headings, and no numbers, for %s", async (_what, path) => {
      const groups = {
        headings: [],
        pageInfo: { page: 1, size: 5, total: 3 },
      };
      levelPages.mockResolvedValue([{ groups, items: 40 }]);

      await expect(
        service.pages(
          [
            {
              grouping: { levels: ["primality", "abundance"] },
              pagination: { page: 1, size: 5 },
              ...(path === undefined ? {} : { path }),
            },
          ],
          ["mean-divisor-sum"],
        ),
      ).resolves.toStrictEqual([
        {
          groups,
          numbers: null,
          pageInfo: { page: 1, size: 5, total: 40 },
        },
      ]);
      expect(levelPages).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          request: expect.objectContaining({
            metrics: ["mean-divisor-sum"],
          }),
        }),
      );
      expect(compileNumbers).not.toHaveBeenCalled();
    });

    it("refuses an unknown selected attribute at a level of headings", async () => {
      await expect(
        service.pages([
          {
            grouping: { levels: ["primality"] },
            pagination: { page: 1, size: 5 },
            selecting: { attributes: ["no-such"] },
          },
        ]),
      ).rejects.toMatchObject({ extensions: { code: "NOT_FOUND" } });
      expect(levelPages).not.toHaveBeenCalled();
    });

    it("turns a refused statement into BAD_USER_INPUT", async () => {
      compileNumbers.mockImplementation(() => {
        throw new RangeError("abundant cannot be sorted by.");
      });

      await expect(
        service.pages([{ pagination: { page: 1, size: 2 } }]),
      ).rejects.toMatchObject({
        extensions: { code: "BAD_USER_INPUT" },
      });
    });
  });

  describe("enumerrans-api numbers", () => {
    describe("fieldsOf", () => {
      it("is every field when none are named", () => {
        expect(service.fieldsOf(undefined)).toBe(FIELDS);
      });

      it("keeps the named fields in the catalog's order", () => {
        expect(
          service
            .fieldsOf(["divisor-sum", "aliquot-sum"])
            .map(({ slug }) => slug),
        ).toStrictEqual(
          FIELDS.map(({ slug }) => slug).filter((slug) =>
            ["aliquot-sum", "divisor-sum"].includes(slug),
          ),
        );
      });

      it("is none when none are selected", () => {
        expect(service.fieldsOf([])).toStrictEqual([]);
      });

      it("names an unknown field NOT_FOUND", () => {
        expect(() => service.fieldsOf(["no-such-field"])).toThrow(
          /no-such-field/,
        );
      });
    });

    describe("tagsOf", () => {
      it("is every tag a number carries when none are named", () => {
        expect(service.tagsOf(undefined)).toStrictEqual({
          carried: null,
          children: [],
        });
      });

      it("asks a tag with no children only whether it is carried", () => {
        expect(service.tagsOf(["perfect", "aliquot"])).toStrictEqual({
          carried: ["perfect", "aliquot"],
          children: [],
        });
      });

      it("adds the children of a branch that is a column", () => {
        expect(service.tagsOf(["abundant"])).toStrictEqual({
          carried: ["abundant"],
          children: ["primitive-abundant", "weird"],
        });
      });

      it("names an unknown tag NOT_FOUND", () => {
        expect(() => service.tagsOf(["no-such-tag"])).toThrow(/no-such-tag/);
      });
    });

    describe("selectionOf", () => {
      it("selects nothing in particular when a query names no selection", () => {
        expect(service.selectionOf(undefined)).toStrictEqual({});
      });

      it("sorts attributes into fields and tags", () => {
        expect(
          service.selectionOf({
            attributes: ["divisor-sum", "deficient", "prime"],
          }),
        ).toStrictEqual({
          fields: ["divisor-sum"],
          tags: ["deficient", "prime"],
        });
      });

      it.each(ATTRIBUTE_DEFINITIONS.filter((row) => row.isSelectable))(
        "selects $slug, as its row says",
        ({ slug }) => {
          expect(() =>
            service.selectionOf({ attributes: [slug] }),
          ).not.toThrow();
        },
      );

      it.each(ATTRIBUTE_DEFINITIONS.filter((row) => !row.isSelectable))(
        "refuses to select $slug, as its row says",
        ({ slug }) => {
          expect(() => service.selectionOf({ attributes: [slug] })).toThrow(
            new RangeError(`${slug} cannot be selected.`),
          );
        },
      );

      it.each(["divisor-count-by-10", "loop-type", "abundance", "perfection"])(
        "refuses %s, which it knows, as a bad query",
        (slug) => {
          expect(() => service.selectionOf({ attributes: [slug] })).toThrow(
            RangeError,
          );
        },
      );

      it.each(["no-such-attribute", "number-tens", "perfection-family"])(
        "names %s, which nothing is, NOT_FOUND",
        (slug) => {
          expect(() => service.selectionOf({ attributes: [slug] })).toThrow(
            `No selectable attribute is named ${slug}.`,
          );
        },
      );
    });

    describe("fieldValuesOf", () => {
      it("reads each field's column as a number, null staying null", () => {
        expect(
          service.fieldValuesOf(
            { aliquot_length: null, divisor_sum: "28" },
            service.fieldsOf(["divisor-sum", "aliquot-length"]),
          ),
        ).toStrictEqual([
          { slug: "aliquot-length", value: null },
          { slug: "divisor-sum", value: 28 },
        ]);
      });
    });
  });
});
