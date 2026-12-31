import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { QueryPathsService } from "@codebase/interface";
import { Lexeme, type Repository } from "@codebase/lexico-db";
import {
  AnalyticalIngestService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../attributes/attributes.service";
import { DictionaryErrorsService } from "../dictionary-errors/dictionary-errors.service";
import { DictionaryFilteringService } from "../dictionary-filtering/dictionary-filtering.service";
import { DictionaryMapService } from "../dictionary-filtering/modules/dictionary-map/dictionary-map.service";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";

import { DictionaryFacetsService } from "./dictionary-facets.service";

const ANALYTICAL_INGEST = createMock<AnalyticalIngestService>();

const PERSISTENCE = [
  { provide: AnalyticalIngestService, useValue: ANALYTICAL_INGEST },
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
];

const REPOSITORY = {
  provide: getRepositoryToken(Lexeme),
  useValue: createMock<Repository<Lexeme>>(),
};

describe(DictionaryFacetsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryFacetsService, {
      providers: [
        {
          provide: DictionaryFilteringService,
          useValue: createMock<DictionaryFilteringService>(),
        },
        {
          provide: DictionaryRequestsService,
          useValue: createMock<DictionaryRequestsService>(),
        },
        REPOSITORY,
        ...PERSISTENCE,
        AttributesService,
        DictionaryErrorsService,
        QueryPathsService,
        { provide: ConfigService, useValue: new ConfigService({}) },
      ],
    });

    expect(instance).toBeInstanceOf(DictionaryFacetsService);
  });

  it("validates the filter, and reads nothing, when no facet is left", async () => {
    const filteringService = createMock<DictionaryFilteringService>();
    const requestsService = createMock<DictionaryRequestsService>({
      read: () => ({
        facets: [],
        filtering: undefined,
        pagination: { page: 3, size: 5 },
        path: [],
        sorts: [],
      }),
    });
    const { instance } = await buildTestingModule(DictionaryFacetsService, {
      providers: [
        { provide: DictionaryFilteringService, useValue: filteringService },
        { provide: DictionaryRequestsService, useValue: requestsService },
        REPOSITORY,
        ...PERSISTENCE,
        AttributesService,
        DictionaryErrorsService,
        QueryPathsService,
        { provide: ConfigService, useValue: new ConfigService({}) },
      ],
    });

    await expect(
      instance.facet({ pagination: { page: 3, size: 5 } }),
    ).resolves.toStrictEqual({
      headings: [],
      pageInfo: { page: 3, size: 5, total: 0 },
    });
    expect(filteringService.check).toHaveBeenCalledWith(undefined);
    expect(filteringService.prepare).not.toHaveBeenCalled();
  });

  it("names the shared builder's rows, over every heading of the facet", async () => {
    const { instance: mapService } = await buildTestingModule(
      DictionaryMapService,
      {
        providers: [
          AttributesService,
          DictionaryErrorsService,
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
    ANALYTICAL_INGEST.query.mockResolvedValue([
      { count: 2, items: 2, path: 0, slug: "neuter", total: 1 },
    ]);
    const { instance } = await buildTestingModule(DictionaryFacetsService, {
      providers: [
        { provide: DictionaryFilteringService, useValue: { prepare } },
        {
          provide: DictionaryRequestsService,
          useValue: createMock<DictionaryRequestsService>({
            read: () => ({
              facets: ["gender"],
              filtering: undefined,
              pagination: { page: 1, size: 5 },
              path: [],
              sorts: [],
            }),
          }),
        },
        REPOSITORY,
        ...PERSISTENCE,
        AttributesService,
        DictionaryErrorsService,
        QueryPathsService,
        { provide: ConfigService, useValue: new ConfigService({}) },
      ],
    });

    await expect(
      instance.facet({ pagination: { page: 1, size: 5 } }),
    ).resolves.toStrictEqual({
      headings: [
        {
          count: 2,
          filter: "gender/neuter",
          metrics: [],
          name: "Neuter",
          note: null,
        },
      ],
      pageInfo: { page: 1, size: 5, total: 1 },
    });
    expect(prepare.mock.lastCall?.[2]).toStrictEqual(["gender"]);
    expect(ANALYTICAL_INGEST.query.mock.lastCall?.[2]).toStrictEqual([
      "masculine",
      "feminine",
      "neuter",
      "masculine-or-feminine",
      "other",
      5,
      0,
    ]);
  });
});
