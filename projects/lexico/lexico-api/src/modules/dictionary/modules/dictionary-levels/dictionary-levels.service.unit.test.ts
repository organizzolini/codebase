import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { Lexeme, type Repository } from "@codebase/lexico-db";
import { queryAnalytical, QuerySqlBinder } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";

import { DictionaryLevelsService } from "./dictionary-levels.service";

vi.mock("@codebase/persistence", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  queryAnalytical: vi.fn<typeof queryAnalytical>(),
}));

const PROVIDERS = [
  {
    provide: DictionaryFilterSqlService,
    useValue: createMock<DictionaryFilterSqlService>(),
  },
  {
    provide: DictionaryRequestsService,
    useValue: createMock<DictionaryRequestsService>(),
  },
  {
    provide: getRepositoryToken(Lexeme),
    useValue: createMock<Repository<Lexeme>>(),
  },
];

describe(DictionaryLevelsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryLevelsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(DictionaryLevelsService);
  });

  it("validates the filter, and reads nothing, when no level is left", async () => {
    const filterSqlService = createMock<DictionaryFilterSqlService>();
    const requestsService = createMock<DictionaryRequestsService>({
      read: () => ({
        chosen: [],
        levels: [],
        pagination: { page: 3, size: 5 },
        path: [],
        sorts: [],
      }),
    });
    const { instance } = await buildTestingModule(DictionaryLevelsService, {
      providers: [
        { provide: DictionaryFilterSqlService, useValue: filterSqlService },
        { provide: DictionaryRequestsService, useValue: requestsService },
        {
          provide: getRepositoryToken(Lexeme),
          useValue: createMock<Repository<Lexeme>>(),
        },
      ],
    });

    await expect(
      instance.level({ pagination: { page: 3, size: 5 } }),
    ).resolves.toStrictEqual({
      headings: [],
      pageInfo: { page: 3, size: 5, total: 0 },
    });
    expect(filterSqlService.check).toHaveBeenCalledWith(undefined);
    expect(filterSqlService.prepare).not.toHaveBeenCalled();
    expect(requestsService.matched).not.toHaveBeenCalled();
  });

  it("refuses a stored value no attribute names, rather than count too few", async () => {
    vi.mocked(queryAnalytical).mockResolvedValue([
      { heading: "unheard-of", heading_count: "2", total: "1" },
    ]);
    const { instance } = await buildTestingModule(DictionaryLevelsService, {
      providers: [
        {
          provide: DictionaryFilterSqlService,
          useValue: createMock<DictionaryFilterSqlService>({
            expressionOf: () => ({ joins: [], value: "gender" }),
          }),
        },
        {
          provide: DictionaryRequestsService,
          useValue: createMock<DictionaryRequestsService>({
            matched: async () =>
              await Promise.resolve({
                binder: new QuerySqlBinder(),
                sql: "with matched",
              }),
            read: () => ({
              chosen: [],
              levels: ["gender"],
              pagination: { page: 1, size: 5 },
              path: [],
              sorts: [],
            }),
          }),
        },
        {
          provide: getRepositoryToken(Lexeme),
          useValue: createMock<Repository<Lexeme>>(),
        },
      ],
    });

    await expect(
      instance.level({ pagination: { page: 1, size: 5 } }),
    ).rejects.toThrow("No gender option stores unheard-of.");
  });

  it.each<[string, { field: string; order: "ascending" }[], string[]]>([
    ["the attributes' order", [], []],
    [
      "their count",
      [{ field: "count", order: "ascending" }],
      ["heading_count asc"],
    ],
  ])(
    "gives headings by %s a final sort ending in the heading",
    async (_, sorts, first) => {
      vi.mocked(queryAnalytical).mockResolvedValue([]);
      const { instance } = await buildTestingModule(DictionaryLevelsService, {
        providers: [
          {
            provide: DictionaryFilterSqlService,
            useValue: createMock<DictionaryFilterSqlService>({
              expressionOf: () => ({ joins: [], value: "gender" }),
            }),
          },
          {
            provide: DictionaryRequestsService,
            useValue: createMock<DictionaryRequestsService>({
              matched: async () =>
                await Promise.resolve({
                  binder: new QuerySqlBinder(),
                  sql: "with matched",
                }),
              read: () => ({
                chosen: [],
                levels: ["gender"],
                pagination: { page: 1, size: 5 },
                path: [],
                sorts,
              }),
            }),
          },
          {
            provide: getRepositoryToken(Lexeme),
            useValue: createMock<Repository<Lexeme>>(),
          },
        ],
      });

      await instance.level({ pagination: { page: 1, size: 5 } });

      expect(vi.mocked(queryAnalytical).mock.lastCall?.[1]).toMatchObject({
        sort: [
          "heading_other",
          ...first,
          "heading_order nulls last",
          "heading nulls last",
        ],
      });
    },
  );
});
