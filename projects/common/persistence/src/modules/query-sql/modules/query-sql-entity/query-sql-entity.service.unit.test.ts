import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";

import { QuerySqlEntityService } from "./query-sql-entity.service";

import type { QuerySqlMatches } from "../../query-sql.entities";
import type { QuerySqlMap } from "../../query-sql.types";
import type { EntityContext } from "./query-sql-entity.types";

const MAP = querySqlFixtureMap("postgres");

describe(QuerySqlEntityService, () => {
  let service: QuerySqlEntityService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QuerySqlEntityService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlEntityService);

    expect(instance).toBeInstanceOf(QuerySqlEntityService);
  });

  // 🧪 Tests

  describe("entitiesOf", () => {
    it("reads an attribute's entities as records", () => {
      const { entity, records } = service.entitiesOf("name", MAP);

      expect(records).toStrictEqual({
        items: { from: `"item_name_source" as e`, id: `e."slug"` },
        read: entity.read,
        ties: [`e."slug"`],
      });
    });

    it.each([
      [
        "whose map has none",
        { items: MAP.items, read: MAP.read, ties: MAP.ties },
      ],
      ["with none", MAP],
    ])("refuses an attribute %s", (_name, map) => {
      expect(() => service.entitiesOf("rank", map)).toThrow(
        new RangeError("rank has no properties."),
      );
    });
  });

  describe("compileHeadings", () => {
    /** What a statement asks of the entities of a record's headings. */
    const matchesOf = (
      attribute: string,
      { binder, map }: EntityContext,
    ): QuerySqlMatches =>
      binder.matchesOf(
        attribute,
        service.entitiesOf(attribute, map).entity,
        service.compileHeadings(attribute, { binder, map }),
      );
    /** The join answering two conditions on an attribute's entities. */
    const joinOf = (attribute: string, map: QuerySqlMap = MAP): string => {
      const binder = new QuerySqlBinder();
      for (const condition of ["one", "two", "one"]) {
        matchesOf(attribute, { binder, map }).holds(condition);
      }

      return binder.joins(MAP.items.id);
    };
    const bits = `bit_or(case when one then 1::bigint else 0::bigint end | case when two then 2::bigint else 0::bigint end) as "bits_0"`;
    const entities = (attribute: string): string =>
      `(select (e."slug")::text as "slug", ${bits} from "item_${attribute}_source" as e group by 1)`;

    it("reads the entities of a record's one key once", () => {
      expect(joinOf("name")).toBe(
        ` left join ${entities("name")} as matched_1 on matched_1."slug" = (n."name")::text`,
      );
    });

    it("reads the entities of flags once, a column for each", () => {
      const binder = new QuerySqlBinder();
      const matches = matchesOf("color", { binder, map: MAP });

      expect(matches.holds("one")).toBe(
        `((n."is_blue" and (matched_1."bits_0_0" & 1) <> 0) or (n."is_green" and (matched_1."bits_0_1" & 1) <> 0) or (n."is_red" and (matched_1."bits_0_2" & 1) <> 0))`,
      );
      expect(joinOf("color")).toContain(
        `bit_or(case when e."slug" = $1::text then e."bits_0" end) as "bits_0_0"`,
      );
      expect(joinOf("color")).toContain(`from ${entities("color")} as e)`);
    });

    it("reads the links and entities of links once", () => {
      const join = joinOf("material");

      expect(join.split(`from "item_tag_source"`)).toHaveLength(2);
      expect(join).toContain(`join ${entities("material")} as e on`);
    });

    it("joins no entity to flags with no values", () => {
      const map: QuerySqlMap = {
        ...MAP,
        read: () => ({ columnOf: String, kind: "flags", values: [] }),
      };

      expect(joinOf("color", map)).toContain(
        `matched_1 on matched_1."slug" = null::text`,
      );
    });

    it("joins the links a condition reads to the entities", () => {
      const binder = new QuerySqlBinder();
      const matches = matchesOf("name", { binder, map: MAP });
      matches.holds(
        matches.binder.holds(
          { item: "slug", table: "kin", type: "bigint", value: "kin_id" },
          ["1"],
        ),
      );

      expect(binder.joins(MAP.items.id)).toMatch(
        /from "item_name_source" as e left join \(.*\) as held_1 on held_1\."item" = e\."slug" group by 1\) as matched_1/,
      );
    });

    it("refuses an attribute with no headings", () => {
      expect(() =>
        matchesOf("name-weight", {
          binder: new QuerySqlBinder(),
          map: { ...MAP, entityOf: () => MAP.entityOf?.("name") },
        }),
      ).toThrow(new RangeError("name-weight cannot be grouped by."));
    });
  });
});
