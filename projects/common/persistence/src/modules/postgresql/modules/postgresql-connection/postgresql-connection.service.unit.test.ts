import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlConnectionService } from "./postgresql-connection.service";

describe(PostgresqlConnectionService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlConnectionService);

    expect(instance).toBeInstanceOf(PostgresqlConnectionService);
  });

  it("reads a project's connection from its prefixed variables", async () => {
    const { instance } = await buildTestingModule(PostgresqlConnectionService);

    expect(
      instance.connection({
        environment: { FIXTURE_POSTGRES_HOST: "database.internal" },
        project: "fixture",
      }),
    ).toMatchObject({
      database: "fixture_development",
      host: "database.internal",
      schema: "fixture",
      username: "fixture_username",
    });
  });
});
