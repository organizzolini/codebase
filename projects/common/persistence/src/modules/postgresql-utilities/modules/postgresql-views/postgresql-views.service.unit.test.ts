import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { mockDataSource } from "../../../../../testing/mocks";
import { PostgresViewsError } from "../../postgresql-utilities.constants";
import { PostgresqlCredentialsService } from "../postgresql-credentials/postgresql-credentials.service";

import { PostgresqlViewsService } from "./postgresql-views.service";

const CONNECTION = {
  database: "fixture_development",
  host: "database.example.com",
  password: "hunter2-secret",
  port: 5432,
  username: "fixture_username",
};

const VIEWS = [
  { drop: "DROP MATERIALIZED VIEW reports.totals;", name: "reports.totals" },
  { drop: 'DROP VIEW reports."Names";', name: 'reports."Names"' },
];

const PROVIDERS = [PostgresqlCredentialsService];

describe(PostgresqlViewsService, () => {
  let service: PostgresqlViewsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PostgresqlViewsService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlViewsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(PostgresqlViewsService);
  });

  it("lists the views that read the tables", async () => {
    const query = mockDataSource().mockResolvedValue(VIEWS);

    await expect(
      service.readingViews({
        connection: CONNECTION,
        tables: ["fixture.widgets"],
      }),
    ).resolves.toStrictEqual(VIEWS);

    expect(query.mock.calls[0]?.[1]).toStrictEqual([["fixture.widgets"]]);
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
