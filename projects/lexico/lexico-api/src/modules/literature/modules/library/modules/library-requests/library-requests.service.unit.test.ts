import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  ConditionOperator,
  type GraphQLData,
  type QueryInput,
  QueryPathsService,
  QueryRootsService,
} from "@codebase/interface";
import { type Repository, Text } from "@codebase/lexico-db";
import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryErrorsService } from "../../../../../queries/modules/query-errors/query-errors.service";
import { QueryFiltersService } from "../../../../../queries/modules/query-filters/query-filters.service";
import { QueriesService } from "../../../../../queries/queries.service";
import { LibraryAttributesService } from "../library-attributes/library-attributes.service";

import { LibraryRequestsService } from "./library-requests.service";
import { LibraryMapService } from "./modules/library-map/library-map.service";

const PAGINATION = { page: 1, size: 5 };

/** A query of one condition. */
const where = (
  field: string,
  operator: ConditionOperator,
  ...values: string[]
): GraphQLData<QueryInput> => ({
  filtering: { root: { condition: { field, operator, values } } },
  pagination: PAGINATION,
});

const query = vi.fn<(...sent: unknown[]) => Promise<object[]>>();
const textRepository = createMock<Repository<Text>>();

const PROVIDERS = [
  AnalyticalAnswersService,
  {
    provide: AnalyticalIngestService,
    useValue: { query, readSnapshot: async () => await Promise.resolve("1") },
  },
  LibraryAttributesService,
  LibraryMapService,
  QueriesService,
  QueryErrorsService,
  QueryFiltersService,
  QueryPathsService,
  QueryRootsService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
  { provide: getRepositoryToken(Text), useValue: textRepository },
];

describe(LibraryRequestsService, () => {
  let mapService: LibraryMapService;
  let service: LibraryRequestsService;

  beforeEach(async () => {
    query.mockReset().mockResolvedValue([]);
    const { instance, module } = await buildTestingModule(
      LibraryRequestsService,
      { providers: PROVIDERS },
    );
    service = instance;
    mapService = module.get(LibraryMapService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryRequestsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(LibraryRequestsService);
  });

  it("reads a query against the library's attributes, its metrics as sorts", async () => {
    expect.hasAssertions();

    const sorts = [{ field: "total-words", order: "descending" as const }];
    const input = {
      ...where("title", ConditionOperator.CONTAINS, "bello"),
      grouping: { facets: ["about-authors"] },
      selecting: { attributes: ["era"] },
      sorting: { facets: sorts },
    };
    const [request, second, ...rest] = await service.read([
      { ...input, path: ["author/other"] },
      { ...input, path: [] },
    ]);

    expect(rest).toStrictEqual([]);
    expect(second).toStrictEqual({ ...request, path: [] });
    expect(request).toMatchObject({
      facets: ["author", "era"],
      filter: {
        condition: { field: "title", operator: "contains", values: ["bello"] },
      },
      pagination: PAGINATION,
      path: [{ field: "author", value: "other" }],
      sorts,
    });
    expect(request?.selection).toStrictEqual(new Set(["era"]));
    expect(request?.attributes.map(({ slug }) => slug)).toContain("author");
  });

  it.each([
    ["letters", ConditionOperator.IS, "No attribute is named letters."],
    [
      "author-years",
      ConditionOperator.ANY,
      "any of author-years takes no exceptions.",
    ],
  ])("refuses a bad filter on %s", async (field, operator, message) => {
    expect.hasAssertions();

    await expect(service.read([where(field, operator, "17")])).rejects.toThrow(
      message,
    );
  });

  it("runs a statement over the library's map, its values bound", async () => {
    expect.hasAssertions();

    const statement = { sort: ["slug"] as const, sql: "select" };
    query.mockResolvedValue([{ slug: "livy" }]);
    const compile = vi.fn<Parameters<typeof service.run>[0]>(
      async (_map, binder) => {
        binder.bind("livy", "text");

        return await Promise.resolve(statement);
      },
    );

    await expect(service.run(compile)).resolves.toStrictEqual([
      { slug: "livy" },
    ]);
    expect(compile.mock.lastCall?.[0]).toBe(mapService.map);
    expect(query).toHaveBeenCalledWith(
      textRepository.manager.dataSource,
      statement,
      ["livy"],
    );
  });
});
