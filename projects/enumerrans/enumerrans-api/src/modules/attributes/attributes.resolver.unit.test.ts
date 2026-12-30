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
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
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

/** Every call that reaches the database, the snapshot read among them. */
const query = vi.fn<(sql: string) => Promise<unknown>>();

/** Opens the analytical session every statement over the copies needs. */
const createQueryRunner = vi.fn<() => never>(() => {
  throw new Error("no analytical engine");
});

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
        {
          provide: getDataSourceToken(),
          useValue: {
            createQueryRunner,
            options: { schema: "enumerrans", type: "postgres" },
            query,
          },
        },
        FacetsService,
        BucketsService,
        RequestsService,
        NumbersMapService,
        FractionService,
        NumbersQueryService,
        NumbersCheckService,
        NumbersPagingService,
        AnalyticalAnswersService,
        AnalyticalIngestService,
        QuerySqlFilteringService,
        QuerySqlGroupingService,
        QuerySqlPaginationService,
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
    createQueryRunner.mockClear();
    query.mockReset().mockResolvedValue([{ snapshot: "1" }]);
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
    expect(createQueryRunner).not.toHaveBeenCalled();
  });

  it.each(["count", "isDisabled", "groupingSteps { buckets { slug } }"])(
    "reads the snapshot once for every attribute's %s",
    async (field) => {
      await expect(ask(`attributes { slug ${field} }`)).resolves.toHaveProperty(
        "errors",
      );

      expect(query).toHaveBeenCalledTimes(1);
      expect(createQueryRunner).toHaveBeenCalledTimes(1);
    },
  );
});
