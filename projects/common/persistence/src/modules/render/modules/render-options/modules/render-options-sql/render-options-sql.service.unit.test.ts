import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlCredentialsService } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { RenderOptionsColumnsService } from "../render-options-columns/render-options-columns.service";
import { RenderOptionsParserService } from "../render-options-parser/render-options-parser.service";

import { RenderOptionsSqlService } from "./render-options-sql.service";

import type { GraphColumn, GraphPredicate } from "../../render-options.types";

const ID_COLUMN: GraphColumn = {
  kind: "number",
  name: "id",
  sqlName: '"id"',
};
const NAME_COLUMN: GraphColumn = {
  kind: "text",
  name: "name",
  sqlName: '"name"',
};
const CREATED_COLUMN: GraphColumn = {
  kind: "date",
  name: "createdOn",
  sqlName: '"created_on"',
};
const COLUMNS: readonly GraphColumn[] = [
  ID_COLUMN,
  NAME_COLUMN,
  CREATED_COLUMN,
];

describe(RenderOptionsSqlService, () => {
  let sqlService: RenderOptionsSqlService;
  let columnsService: RenderOptionsColumnsService;
  let parserService: RenderOptionsParserService;

  beforeAll(async () => {
    ({ instance: sqlService } = await buildTestingModule(
      RenderOptionsSqlService,
    ));
    ({ instance: columnsService } = await buildTestingModule(
      RenderOptionsColumnsService,
      { providers: [RenderOptionsSqlService] },
    ));
    ({ instance: parserService } = await buildTestingModule(
      RenderOptionsParserService,
      { providers: [PostgresqlCredentialsService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderOptionsSqlService);

    expect(instance).toBeInstanceOf(RenderOptionsSqlService);
  });

  describe("filterClause", () => {
    it("binds each value as a parameter and joins the clauses with AND", () => {
      const predicates: GraphPredicate[] = [
        { column: NAME_COLUMN, operator: "=", value: "Inbox" },
        { column: ID_COLUMN, operator: ">", value: "4" },
      ];

      expect(sqlService.filterClause(predicates)).toStrictEqual({
        parameters: ["Inbox", "4"],
        sql: '(CAST("name" AS text) = $1) AND ("id" > $2)',
      });
    });

    it("compares != so that a NULL column still matches", () => {
      const predicates: GraphPredicate[] = [
        { column: NAME_COLUMN, operator: "!=", value: "Inbox" },
      ];

      expect(sqlService.filterClause(predicates).sql).toBe(
        '(CAST("name" AS text) IS DISTINCT FROM $1)',
      );
    });

    it("turns ~= into a LIKE on the value, with LIKE wildcards escaped", () => {
      const predicates: GraphPredicate[] = [
        { column: NAME_COLUMN, operator: "~=", value: "50%_\\" },
      ];

      expect(sqlService.filterClause(predicates)).toStrictEqual({
        parameters: [String.raw`%50\%\_\\%`],
        sql: '(CAST("name" AS text) LIKE $1)',
      });
    });
  });

  describe("sortClause", () => {
    it("orders each key by its column, nulls last, in the order given", () => {
      const view = columnsService.resolveGraphView(
        COLUMNS,
        [],
        [
          parserService.parseGraphSort("name:desc"),
          parserService.parseGraphSort("id"),
        ],
      );

      expect(sqlService.sortClause(view.sorts)).toBe(
        '"name" DESC NULLS LAST, "id" ASC NULLS LAST',
      );
    });
  });
});
