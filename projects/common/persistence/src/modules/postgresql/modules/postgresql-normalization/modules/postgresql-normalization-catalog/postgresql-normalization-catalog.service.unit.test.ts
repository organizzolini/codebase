import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationCatalogService } from "./postgresql-normalization-catalog.service";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";

const ID = { generated: false, name: "id", nullable: false, type: "integer" };

const ROW = {
  columns: [ID],
  estimated_rows: 3,
  foreign_keys: [],
  name: "sample.parents",
  primary_key: ["id"],
  skip_reason: null,
  unique_keys: [["id"]],
};

describe(PostgresqlNormalizationCatalogService, () => {
  let service: PostgresqlNormalizationCatalogService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationCatalogService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationCatalogService,
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationCatalogService);
  });

  it("splits the relations into tables and skips", async () => {
    expect.hasAssertions();

    const query = vi
      .fn<PostgresQuery>()
      .mockResolvedValue([
        ROW,
        { ...ROW, name: "sample.keyless", primary_key: null, unique_keys: [] },
        { ...ROW, name: "sample.seen", skip_reason: "a view" },
      ]);

    await expect(service.read(query, {})).resolves.toStrictEqual({
      skipped: [{ reason: "a view", table: "sample.seen" }],
      tables: [
        {
          columns: [ID],
          estimatedRows: 3,
          foreignKeys: [],
          name: "sample.parents",
          primaryKey: ["id"],
          uniqueKeys: [["id"]],
        },
        {
          columns: [ID],
          estimatedRows: 3,
          foreignKeys: [],
          name: "sample.keyless",
          uniqueKeys: [],
        },
      ],
    });
  });

  it.each([
    [undefined, null],
    [["sample"], ["sample"]],
  ])("asks for the schemas %j as %j", async (schemas, parameter) => {
    expect.hasAssertions();

    const query = vi.fn<PostgresQuery>().mockResolvedValue([]);
    await service.read(query, schemas === undefined ? {} : { schemas });

    expect(query).toHaveBeenCalledExactlyOnceWith(expect.any(String), [
      parameter,
      ["migrations", "typeorm_metadata"],
    ]);
  });

  it("refuses a row of an unexpected shape", async () => {
    expect.hasAssertions();

    const query = vi.fn<PostgresQuery>().mockResolvedValue([{ name: 1 }]);

    await expect(service.read(query, {})).rejects.toThrow(/estimated_rows/u);
  });
});
