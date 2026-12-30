import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";
import { QuerySqlEntityService } from "../query-sql-entity/query-sql-entity.service";

import { QuerySqlFilteringService } from "./query-sql-filtering.service";

import type {
  QuerySqlMap,
  QuerySqlNode,
  QuerySqlOperator,
} from "../../query-sql.types";

// 🧩 Helpers

/** The fixture's map, with properties of what has no entity or storage. */
function filterMap(): QuerySqlMap {
  const map = querySqlFixtureMap("postgres");

  return {
    ...map,
    entityOf: (attribute) =>
      map.entityOf?.(attribute === "stray-of" ? "color" : attribute),
    read: (slug) => {
      if (slug === "orphan") return { kind: "property", of: "rank" };
      if (slug === "weight") return { kind: "property", of: "stray-of" };

      return map.read(slug);
    },
  };
}

/** A filter of one condition. */
function where(
  field: string,
  operator: QuerySqlOperator,
  ...values: string[]
): QuerySqlNode {
  return { condition: { field, operator, values } };
}

describe(QuerySqlFilteringService, () => {
  let service: QuerySqlFilteringService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      QuerySqlFilteringService,
      {
        providers: [QuerySqlEntityService],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlFilteringService, {
      providers: [QuerySqlEntityService],
    });

    expect(instance).toBeInstanceOf(QuerySqlFilteringService);
  });

  // 🧪 Tests

  describe("compileFilter", () => {
    it.each([
      [where("nothing", "is", "a"), "Unknown field nothing."],
      [where("name", "at-least", "1"), "at-least does not apply to name."],
      [where("key", "between", "1", "2"), "between does not apply to key."],
      [
        where("active", "less-than", "true"),
        "less-than does not apply to active.",
      ],
      [where("rank", "contains", "1"), "contains does not apply to rank."],
      [where("name", "similar-to", "a"), "similar-to does not apply to name."],
      [where("name", "means", "a"), "means does not apply to name."],
      [where("color", "contains", "red"), "contains does not apply to color."],
      [
        where("material", "contains", "oak"),
        "contains does not apply to material.",
      ],
      [
        where("hardness", "contains", "2"),
        "contains does not apply to hardness.",
      ],
      [where("material", "at-least", "oak"), "oak is not a number."],
      [where("material", "at-least", ""), " is not a number."],
      [where("color", "is", "pink"), "Unknown value pink."],
      [where("rank", "is", "two"), "two is not a number."],
      [where("score", "at-least", ""), " is not a number."],
      [where("born", "is", "2020-02-30"), "2020-02-30 is not a date value."],
      [where("seen", "is", "then"), "then is not a timestamptz value."],
      [where("key", "is", "1"), "1 is not a uuid value."],
      [where("active", "is", "yes"), "yes is not a boolean value."],
      [where("name", "is", "a\0"), "a\0 is not a text value."],
      [where("name", "matches", "a"), "matches does not apply to name."],
      [where("score", "is", "0x10"), "0x10 is not a number."],
      [where("score", "at-least", "0b1"), "0b1 is not a number."],
      [where("rank", "is", "0x10"), "0x10 is not a number."],
      [where("born", "is", "0000-01-01"), "0000-01-01 is not a date value."],
      [
        where("seen", "at-least", "0000-01-01T00:00:00Z"),
        "0000-01-01T00:00:00Z is not a timestamptz value.",
      ],
      [where("color", "is", "toString"), "Unknown value toString."],
      [where("material", "is", "toString"), "Unknown value toString."],
      [where("rank", "at-most"), " is not a number."],
      [where("color-height", "is", "1"), "Unknown field color-height."],
      [where("color-weight", "is", "two"), "two is not a number."],
      [
        where("color-weight", "contains", "7"),
        "contains does not apply to color-weight.",
      ],
      [where("orphan", "is", "7"), "rank has no properties."],
      [where("weight", "is", "7"), "Unknown field stray-of."],
      [{}, "A filter node sets none of and, or, not or condition."],
    ])("refuses %j", async (node, message) => {
      expect.hasAssertions();

      await expect(
        service.compileFilter(node, filterMap(), new QuerySqlBinder()),
      ).rejects.toThrow(new RangeError(message));
    });
  });
});
