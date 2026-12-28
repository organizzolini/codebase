import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { mockDataSource } from "../../../../../testing/mocks";
import { PostgresViewsError } from "../../postgresql-utilities.constants";
import { PostgresqlCredentialsService } from "../postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../postgresql-tables/postgresql-tables.service";

import { PostgresqlViewsService } from "./postgresql-views.service";

const CONNECTION = {
  database: "fixture_development",
  host: "database.example.com",
  password: "hunter2-secret",
  port: 5432,
  username: "fixture_username",
};

const VIEWS = [
  { isMaterialized: true, name: "reports.totals" },
  { isMaterialized: false, name: 'reports."Names"' },
];

describe(PostgresqlViewsService, () => {
  let service: PostgresqlViewsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PostgresqlViewsService, {
      providers: [PostgresqlCredentialsService, PostgresqlTablesService],
    }));
  });

  it("resolves with its dependencies", () => {
    expect(service).toBeInstanceOf(PostgresqlViewsService);
  });

  it("drops the views in order, without cascading", () => {
    expect(service.dropViewsSql(VIEWS)).toBe(
      'DROP MATERIALIZED VIEW reports.totals;\nDROP VIEW reports."Names";\n',
    );
  });

  it("looks the tables up by their quoted names", async () => {
    const query = mockDataSource().mockResolvedValue(VIEWS);

    await expect(
      service.readingViews({
        connection: CONNECTION,
        tables: ["fixture.widgets"],
      }),
    ).resolves.toStrictEqual(VIEWS);

    expect(query.mock.calls[0]?.[1]).toStrictEqual([['"fixture"."widgets"']]);
  });

  it.each([new Error(`refused ${CONNECTION.password}`), "refused"])(
    "says the lookup failed for %s, with no password in it",
    async (failure) => {
      mockDataSource().mockRejectedValue(failure);

      const looking = service.readingViews({
        connection: CONNECTION,
        tables: ["fixture.widgets"],
      });

      await expect(looking).rejects.toThrow(PostgresViewsError);
      await expect(looking).rejects.toThrow(
        /Could not list the views that read the tables: refused/u,
      );
      await expect(looking).rejects.not.toThrow(CONNECTION.password);
    },
  );
});
