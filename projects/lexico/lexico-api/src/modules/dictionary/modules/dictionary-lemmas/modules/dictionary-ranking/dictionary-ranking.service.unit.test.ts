import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { Lexeme, type Repository } from "@codebase/lexico-db";
import { queryAnalytical, QuerySqlBinder } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryRequestsService } from "../../../dictionary-requests/dictionary-requests.service";

import { DictionaryRankingService } from "./dictionary-ranking.service";

vi.mock("@codebase/persistence", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  queryAnalytical: vi.fn<typeof queryAnalytical>(),
}));

describe(DictionaryRankingService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryRankingService, {
      providers: [
        {
          provide: DictionaryRequestsService,
          useValue: createMock<DictionaryRequestsService>(),
        },
        {
          provide: getRepositoryToken(Lexeme),
          useValue: createMock<Repository<Lexeme>>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(DictionaryRankingService);
  });

  it("gives its statement a final sort ending in the lemma's id", async () => {
    const { instance } = await buildTestingModule(DictionaryRankingService, {
      providers: [
        {
          provide: DictionaryRequestsService,
          useValue: createMock<DictionaryRequestsService>({
            matched: async () =>
              await Promise.resolve({
                binder: new QuerySqlBinder(),
                sql: "with matched",
              }),
          }),
        },
        {
          provide: getRepositoryToken(Lexeme),
          useValue: createMock<Repository<Lexeme>>(),
        },
      ],
    });

    await instance.rank(undefined, {
      chosen: [],
      levels: [],
      pagination: { page: 1, size: 5 },
      path: [],
      sorts: [],
    });
    const statement = vi.mocked(queryAnalytical).mock.lastCall?.[1];

    expect(statement).toMatchObject({
      sort: ["score desc nulls last", "sort_lemma", "lemma", "id"],
    });
    // The final sort is left to `queryAnalytical` to append.
    expect(statement).toHaveProperty(
      "sql",
      expect.stringMatching(/as page on true$/u),
    );
  });
});
