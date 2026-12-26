import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { Lexeme, type Repository } from "@codebase/lexico-db";
import { queryAnalytical } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryFilteringService } from "../../../dictionary-filtering/dictionary-filtering.service";
import { DictionaryMapService } from "../../../dictionary-filtering/modules/dictionary-map/dictionary-map.service";

import { DictionaryRankingService } from "./dictionary-ranking.service";

vi.mock("@codebase/persistence", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  queryAnalytical: vi.fn<typeof queryAnalytical>(),
}));

const REPOSITORY = {
  provide: getRepositoryToken(Lexeme),
  useValue: createMock<Repository<Lexeme>>(),
};

describe(DictionaryRankingService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryRankingService, {
      providers: [
        {
          provide: DictionaryFilteringService,
          useValue: createMock<DictionaryFilteringService>(),
        },
        REPOSITORY,
      ],
    });

    expect(instance).toBeInstanceOf(DictionaryRankingService);
  });

  it("pages through the shared builder, the path's attributes mapped", async () => {
    const { instance: mapService } =
      await buildTestingModule(DictionaryMapService);
    const prepare = vi.fn<DictionaryFilteringService["prepare"]>(
      async () =>
        await Promise.resolve({
          filter: undefined,
          latinScore: "latin",
          map: mapService.mapOf(["gender"], new Map(), () => "scored"),
          score: "scored",
        }),
    );
    const { instance } = await buildTestingModule(DictionaryRankingService, {
      providers: [
        { provide: DictionaryFilteringService, useValue: { prepare } },
        REPOSITORY,
      ],
    });

    await instance.rank({
      chosen: [],
      filtering: undefined,
      levels: ["gender"],
      pagination: { page: 3, size: 5 },
      path: [{ field: "gender", value: "neuter" }],
      sorts: [],
    });
    const [, statement, parameters] =
      vi.mocked(queryAnalytical).mock.lastCall ?? [];

    expect(prepare.mock.lastCall?.[2]).toStrictEqual(["gender"]);
    expect(statement?.sort).toStrictEqual([`p."position"`, `p."id"`]);
    expect(statement?.sql).toContain(`as "latin_score"`);
    expect(parameters).toStrictEqual([5, 10]);
  });
});
