import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { Lexeme, type Repository } from "@codebase/lexico-db";
import {
  AnalyticalIngestService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryErrorsService } from "../../../../../queries/modules/query-errors/query-errors.service";
import { DictionaryFilteringService } from "../../../dictionary-filtering/dictionary-filtering.service";
import { DictionaryMapService } from "../../../dictionary-filtering/modules/dictionary-map/dictionary-map.service";

import { DictionaryRankingService } from "./dictionary-ranking.service";

const ANALYTICAL_INGEST = createMock<AnalyticalIngestService>();

const PERSISTENCE = [
  { provide: AnalyticalIngestService, useValue: ANALYTICAL_INGEST },
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
];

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
          ...PERSISTENCE,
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
        ...PERSISTENCE,
      ],
    });

    expect(instance).toBeInstanceOf(DictionaryRankingService);
  });

  it("pages through the shared builder, the path's attributes mapped", async () => {
    const { instance: mapService } = await buildTestingModule(
      DictionaryMapService,
      {
        providers: [QueryErrorsService],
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
        ...PERSISTENCE,
      ],
    });

    const path = [{ field: "gender", value: "neuter" }];
    await instance.rank(
      {
        facets: ["gender"],
        filtering: undefined,
        pagination: { page: 3, size: 5 },
        path,
        sorts: [],
      },
      [path],
    );
    const [, statement, parameters] =
      ANALYTICAL_INGEST.query.mock.lastCall ?? [];

    expect(prepare.mock.lastCall?.[2]).toStrictEqual(["gender"]);
    expect(statement?.sort).toStrictEqual([
      `p."path"`,
      `p."position"`,
      `p."id"`,
    ]);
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
