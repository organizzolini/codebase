import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresTableNameError } from "../../postgresql-utilities.constants";

import { PostgresqlTablesService } from "./postgresql-tables.service";

describe(PostgresqlTablesService, () => {
  let service: PostgresqlTablesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PostgresqlTablesService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlTablesService);

    expect(instance).toBeInstanceOf(PostgresqlTablesService);
  });

  describe("qualifyTableNames", () => {
    it("resolves each unqualified name in the schema", () => {
      expect(
        service.qualifyTableNames(["widgets", "parts"], "fixture"),
      ).toStrictEqual(["fixture.widgets", "fixture.parts"]);
    });

    it("uses a schema-qualified name as written, even with a schema", () => {
      expect(
        service.qualifyTableNames(["sample.widgets", "widgets"], "fixture"),
      ).toStrictEqual(["sample.widgets", "fixture.widgets"]);
    });

    it("needs no schema when every name is schema-qualified", () => {
      expect(
        service.qualifyTableNames(
          ["fixture.widgets", "sample.parts"],
          undefined,
        ),
      ).toStrictEqual(["fixture.widgets", "sample.parts"]);
    });

    it.each([undefined, ""])(
      "names the one unqualified table to fix when the schema is %j",
      (schema) => {
        expect(() =>
          service.qualifyTableNames(["fixture.widgets", "parts"], schema),
        ).toThrow(new PostgresTableNameError(["parts"]));
        expect(() =>
          service.qualifyTableNames(["fixture.widgets", "parts"], schema),
        ).toThrow(
          "--table parts names no schema: qualify it as schema.table, or pass --schema <name> to resolve unqualified names in that schema",
        );
      },
    );

    it("names every unqualified table at once", () => {
      expect(() =>
        service.qualifyTableNames(["widgets", "parts"], undefined),
      ).toThrow(
        "--table widgets, parts name no schema: qualify them as schema.table, or pass --schema <name> to resolve unqualified names in that schema",
      );
    });
  });

  describe("quotePostgresTable", () => {
    it.each([
      ["fixture.widgets", '"fixture"."widgets"'],
      ['odd"schema.Mixed Case', '"odd""schema"."Mixed Case"'],
      ["archive.notes.extra", '"archive"."notes.extra"'],
    ])("quotes %s as %s", (table, quoted) => {
      expect(service.quotePostgresTable(table)).toBe(quoted);
    });
  });
});
