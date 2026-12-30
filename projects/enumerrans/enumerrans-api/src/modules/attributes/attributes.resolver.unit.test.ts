import { GraphQLModule } from "@nestjs/graphql";
import { getDataSourceToken } from "@nestjs/typeorm";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { BucketsService } from "@codebase/enumerrans-core";
import {
  GRAPHQL_SERVER_OPTIONS,
  QueryPathsService,
  QueryRootsService,
} from "@codebase/interface";
import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { FacetsService } from "../facets/facets.service";
import { NumbersCheckService } from "../numbers-query/modules/numbers-check/numbers-check.service";
import { FractionService } from "../numbers-query/modules/numbers-map/modules/fraction/fraction.service";
import { NumbersMapService } from "../numbers-query/modules/numbers-map/numbers-map.service";
import { NumbersPagingService } from "../numbers-query/modules/numbers-paging/numbers-paging.service";
import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import { RequestsService } from "../requests/requests.service";

import { AttributesResolver } from "./attributes.resolver";
import { AttributesService } from "./attributes.service";

import type { ApolloDriverConfig } from "@nestjs/apollo";
import type { INestApplication } from "@nestjs/common";
import type { Server } from "node:http";

/** Reads the snapshot the copies are at. */
const readSnapshot = vi.fn<() => Promise<string>>();

/** Every statement over the copies. */
const query = vi.fn<() => Promise<never>>();

describe(AttributesResolver, () => {
  let application: INestApplication<Server>;
  let endpoint: string;

  beforeAll(async () => {
    const { module } = await buildTestingModule(AttributesResolver, {
      imports: [
        GraphQLModule.forRoot<ApolloDriverConfig>(GRAPHQL_SERVER_OPTIONS),
      ],
      providers: [
        AttributesService,
        { provide: getDataSourceToken(), useValue: {} },
        FacetsService,
        BucketsService,
        RequestsService,
        NumbersMapService,
        FractionService,
        NumbersQueryService,
        NumbersCheckService,
        NumbersPagingService,
        {
          provide: AnalyticalIngestService,
          useValue: { query, readSnapshot },
        },
        AnalyticalAnswersService,
        QuerySqlEntityService,
        QuerySqlFilteringService,
        QuerySqlGroupingService,
        QuerySqlPaginationService,
        QuerySqlPropertiesService,
        QuerySqlSelectingService,
        QuerySqlSortingService,
        QueryPathsService,
        QueryRootsService,
      ],
    });
    application = module.createNestApplication<INestApplication<Server>>();
    await application.listen(0, "127.0.0.1");
    endpoint = `${await application.getUrl()}/graphql`;
  });

  beforeEach(() => {
    query.mockReset().mockRejectedValue(new Error("no analytical engine"));
    readSnapshot.mockReset().mockResolvedValue("1");
  });

  afterAll(async () => {
    await application.close();
  });

  /** What a request for these fields of every attribute answers. */
  const ask = async (selection: string): Promise<unknown> => {
    const response = await fetch(endpoint, {
      body: JSON.stringify({ query: `{ attributes { ${selection} } }` }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });

    return response.json();
  };

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributesResolver, {
      providers: [{ provide: AttributesService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(AttributesResolver);
  });

  it("answers the constants with no database call at all", async () => {
    const answer = await ask(`
      attributes { slug name note oeis valueType operators isFilterable parents { slug order } implies }
      limits { filterNodes groupingFacets }
      measures { slug }
      metrics { slug }
      oeis { id }
    `);

    expect(answer).toHaveProperty("data.attributes.limits");
    expect(answer).not.toHaveProperty("errors");
    expect(query).not.toHaveBeenCalled();
    expect(readSnapshot).not.toHaveBeenCalled();
  });

  it.each(["count", "isDisabled", "groupingSteps { buckets { slug } }"])(
    "reads the snapshot once for every attribute's %s",
    async (field) => {
      await expect(ask(`attributes { slug ${field} }`)).resolves.toHaveProperty(
        "errors",
      );

      expect(query).toHaveBeenCalledTimes(1);
      expect(readSnapshot).toHaveBeenCalledTimes(1);
    },
  );
});
