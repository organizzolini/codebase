import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlTablesService } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresMergeError } from "../../postgresql-merge.constants";

import { PostgresqlMergeCatalogService } from "./postgresql-merge-catalog.service";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";

const ID = { match_key: true, name: "id", nullable: false, primary_key: true };
const NAME = {
  match_key: false,
  name: "name",
  nullable: true,
  primary_key: false,
};

/** A query answering the natural-key check with `index`, then every later statement with `columns`. */
function queryOf(index: unknown[], columns: unknown[]): PostgresQuery {
  return vi
    .fn<PostgresQuery>()
    .mockResolvedValueOnce(index)
    .mockResolvedValue(columns);
}

describe(PostgresqlMergeCatalogService, () => {
  let service: PostgresqlMergeCatalogService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlMergeCatalogService,
      { providers: [PostgresqlTablesService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlMergeCatalogService,
      { providers: [PostgresqlTablesService] },
    );

    expect(instance).toBeInstanceOf(PostgresqlMergeCatalogService);
  });

  it("reads each table's columns and match key from the target", async () => {
    expect.hasAssertions();

    const query = queryOf([], [ID, NAME]);

    await expect(
      service.tablesOf({ source: query, target: query }, ["s.t"]),
    ).resolves.toStrictEqual([
      {
        columns: {
          all: ["id", "name"],
          matchKey: ["id"],
          nullable: ["name"],
          primary: ["id"],
        },
        links: [],
        map: undefined,
        name: '"s"."t"',
        table: "s.t",
      },
    ]);
  });

  it("names the columns that differ between the sides", async () => {
    expect.hasAssertions();

    const source = vi.fn<PostgresQuery>().mockResolvedValue([ID]);
    const target = queryOf([], [ID, NAME]);

    await expect(service.tablesOf({ source, target }, ["s.t"])).rejects.toThrow(
      /Only in the target: name/u,
    );
  });

  it("refuses a table with no natural or primary key", async () => {
    expect.hasAssertions();

    const query = queryOf([], [{ ...ID, match_key: false }]);

    await expect(
      service.tablesOf({ source: query, target: query }, ["s.t"]),
    ).rejects.toThrow(PostgresMergeError);
  });

  it("refuses a natural key that cannot match rows", async () => {
    expect.hasAssertions();

    const query = queryOf(
      [{ index_name: "t_natural_key", nulls_distinct: false, unusable: true }],
      [ID],
    );

    await expect(
      service.tablesOf({ source: query, target: query }, ["s.t"]),
    ).rejects.toThrow(/t_natural_key/u);
  });
});
