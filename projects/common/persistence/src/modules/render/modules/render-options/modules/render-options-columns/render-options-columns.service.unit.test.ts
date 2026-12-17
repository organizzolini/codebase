import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlCredentialsService } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { RenderOptionsError } from "../../render-options.constants";
import { RenderOptionsParserService } from "../render-options-parser/render-options-parser.service";
import { RenderOptionsSqlService } from "../render-options-sql/render-options-sql.service";

import { RenderOptionsColumnsService } from "./render-options-columns.service";

import type { GraphColumn } from "../../render-options.types";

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

describe(RenderOptionsColumnsService, () => {
  let columnsService: RenderOptionsColumnsService;
  let parserService: RenderOptionsParserService;

  beforeAll(async () => {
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
    const { instance } = await buildTestingModule(RenderOptionsColumnsService, {
      providers: [RenderOptionsSqlService],
    });

    expect(instance).toBeInstanceOf(RenderOptionsColumnsService);
  });

  describe("graphColumnKind", () => {
    it.each([
      ["integer", "number"],
      ["bigint", "number"],
      ["smallint", "number"],
      ["numeric", "number"],
      ["double precision", "number"],
      ["real", "number"],
      ["date", "date"],
      ["timestamp without time zone", "date"],
      ["timestamp with time zone", "date"],
      ["time without time zone", "date"],
      ["text", "text"],
      ["character varying", "text"],
      ["interval", "text"],
    ])("classes the %s column as %s", (sqlType, kind) => {
      expect(columnsService.graphColumnKind(sqlType)).toBe(kind);
    });
  });

  describe("assertGraphColumnNames", () => {
    it("passes when every filtered and sorted column exists", () => {
      expect(() =>
        columnsService.assertGraphColumnNames(
          ["id", "name"],
          [parserService.parseGraphFilter("name=Inbox")],
          [parserService.parseGraphSort("id:desc")],
        ),
      ).not.toThrow();
    });

    it("names the unknown filter column and the columns the entity has", () => {
      expect(() =>
        columnsService.assertGraphColumnNames(
          ["id", "name"],
          [parserService.parseGraphFilter("gadget=1")],
          [],
        ),
      ).toThrow(
        new RenderOptionsError(
          '--filter "gadget=1" names no column "gadget"; columns are id, name',
        ),
      );
    });

    it("names the unknown sort column", () => {
      expect(() =>
        columnsService.assertGraphColumnNames(
          ["id", "name"],
          [],
          [parserService.parseGraphSort("gadget:desc")],
        ),
      ).toThrow(
        new RenderOptionsError(
          '--sort "gadget:desc" names no column "gadget"; columns are id, name',
        ),
      );
    });
  });

  describe("resolveGraphView", () => {
    it("resolves each filter and sort to its column, keeping the value", () => {
      const view = columnsService.resolveGraphView(
        COLUMNS,
        [
          parserService.parseGraphFilter("createdOn>2024-01-01"),
          parserService.parseGraphFilter("id<9"),
        ],
        [parserService.parseGraphSort("name:desc")],
      );

      expect(view).toStrictEqual({
        filters: [
          { column: CREATED_COLUMN, operator: ">", value: "2024-01-01" },
          { column: ID_COLUMN, operator: "<", value: "9" },
        ],
        sorts: [{ column: NAME_COLUMN, direction: "desc" }],
      });
    });

    it("refuses < and > on a text column, naming it", () => {
      expect(() =>
        columnsService.resolveGraphView(
          COLUMNS,
          [parserService.parseGraphFilter("name<M")],
          [],
        ),
      ).toThrow(
        '--filter "name<M" compares with < or >, which needs a numeric or date column; "name" is a text column',
      );
    });

    it("refuses a < or > value that is not a number on a numeric column", () => {
      expect(() =>
        columnsService.resolveGraphView(
          COLUMNS,
          [parserService.parseGraphFilter("id>abc")],
          [],
        ),
      ).toThrow('--filter "id>abc": "abc" is not a number');
    });

    it("refuses a < or > value that is not a date on a date column", () => {
      expect(() =>
        columnsService.resolveGraphView(
          COLUMNS,
          [parserService.parseGraphFilter("createdOn<soon")],
          [],
        ),
      ).toThrow('--filter "createdOn<soon": "soon" is not a date');
    });

    it("refuses a sort on a column the entity lacks, naming the expression", () => {
      expect(() =>
        columnsService.resolveGraphView(
          COLUMNS,
          [],
          [parserService.parseGraphSort("gadget")],
        ),
      ).toThrow(
        '--sort "gadget" names no column "gadget"; columns are id, name, createdOn',
      );
    });

    it("accepts a signed decimal and a leading-point decimal as numeric values", () => {
      expect(() =>
        columnsService.resolveGraphView(
          COLUMNS,
          [
            parserService.parseGraphFilter("id>-1.5"),
            parserService.parseGraphFilter("id<.5"),
          ],
          [],
        ),
      ).not.toThrow();
    });

    it("leaves = and != and ~= values unchecked on any column", () => {
      expect(() =>
        columnsService.resolveGraphView(
          COLUMNS,
          [
            parserService.parseGraphFilter("id=abc"),
            parserService.parseGraphFilter("createdOn~=x"),
          ],
          [],
        ),
      ).not.toThrow();
    });
  });
});
