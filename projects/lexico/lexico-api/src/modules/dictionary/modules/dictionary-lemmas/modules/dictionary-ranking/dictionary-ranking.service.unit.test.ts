import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { Lexeme, type Repository } from "@codebase/lexico-db";
import { queryAnalytical } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../../../attributes/attributes.service";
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
  let service: DictionaryRankingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      DictionaryRankingService,
      {
        providers: [
          {
            provide: DictionaryFilteringService,
            useValue: createMock<DictionaryFilteringService>(),
          },
          {
            provide: DictionaryMapService,
            useValue: createMock<DictionaryMapService>(),
          },
          {
            provide: getRepositoryToken(Lexeme),
            useValue: createMock<Repository<Lexeme>>(),
          },
        ],
      },
    ));
  });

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
    const { instance: mapService } = await buildTestingModule(
      DictionaryMapService,
      {
        providers: [
          AttributesService,
          { provide: ConfigService, useValue: new ConfigService({}) },
        ],
      },
    );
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

    await instance.rank(undefined, {
      chosen: [],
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

  describe("sortingOf", () => {
    it("defaults to relevance, best first, count ordering headings only", () => {
      expect(
        service.sortingOf([{ field: "count", order: "ascending" }]),
      ).toStrictEqual([{ field: "sort:score", order: "descending" }]);
    });

    it("keeps the chosen sorts in turn, the lemma's two keys in one direction", () => {
      expect(
        service.sortingOf([
          { field: "frequency", order: "ascending" },
          { field: "lemma", order: "descending" },
        ]),
      ).toStrictEqual([
        { field: "sort:uses", order: "ascending" },
        { field: "sort:alphabetical", order: "descending" },
        { field: "sort:lemma", order: "descending" },
      ]);
    });
  });
});
