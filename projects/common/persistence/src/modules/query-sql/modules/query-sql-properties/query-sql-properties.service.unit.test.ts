import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";
import { QuerySqlEntityService } from "../query-sql-entity/query-sql-entity.service";
import { QuerySqlFilteringService } from "../query-sql-filtering/query-sql-filtering.service";
import { QuerySqlSortingService } from "../query-sql-sorting/query-sql-sorting.service";

import { QuerySqlPropertiesService } from "./query-sql-properties.service";

const PROVIDERS = [
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlSortingService,
];

const QUERY = { field: "color", page: { limit: 1, offset: 0 } };

describe(QuerySqlPropertiesService, () => {
  let service: QuerySqlPropertiesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      QuerySqlPropertiesService,
      { providers: PROVIDERS },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlPropertiesService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(QuerySqlPropertiesService);
  });

  // 🧪 Tests

  describe("compileProperties", () => {
    const context = {
      binder: new QuerySqlBinder(),
      map: querySqlFixtureMap("postgres"),
    };

    it("reads no entity when no property is shown or sorted by", () => {
      expect(service.compileProperties(QUERY, [], context)).toBeUndefined();
    });

    it("names a column for each property, once", () => {
      const compiled = service.compileProperties(
        { ...QUERY, properties: ["years", "full-title", "years"] },
        ["weight", "years", "weight"],
        context,
      );

      expect(compiled?.columns).toStrictEqual([
        `p."property_0" as "years"`,
        `p."property_1" as "full-title"`,
      ]);
      expect([...(compiled?.keys ?? [])]).toStrictEqual([
        ["weight", `"key_1"`],
        ["years", `"key_2"`],
      ]);
      expect(compiled?.describe(`"headed"`)).toContain(
        `select h.*, e."key_1", e."key_2", e."property_0", e."property_1" from "headed" as h`,
      );
    });
  });
});
