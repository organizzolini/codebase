import { DataSource } from "typeorm";
import { afterEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";

import { PostgresqlMergeCatalogService } from "./modules/postgresql-merge-catalog/postgresql-merge-catalog.service";
import { PostgresqlMergeLimitsService } from "./modules/postgresql-merge-limits/postgresql-merge-limits.service";
import { PostgresqlMergeLinksService } from "./modules/postgresql-merge-links/postgresql-merge-links.service";
import { PostgresqlMergeRowsService } from "./modules/postgresql-merge-rows/postgresql-merge-rows.service";
import { PostgresqlMergeSqlService } from "./modules/postgresql-merge-sql/postgresql-merge-sql.service";
import { PostgresMergeError } from "./postgresql-merge.constants";
import { PostgresqlMergeService } from "./postgresql-merge.service";

import type { PostgresUriConnection } from "../../../postgresql-utilities/postgresql-utilities.types";

const CONNECTION: PostgresUriConnection = {
  database: "fixture_development",
  host: "127.0.0.1",
  password: "hunter2-secret",
  port: 1,
  username: "fixture_username",
};

/** Merges one table between two connections that no database answers. */
async function mergeUnreachable(): Promise<unknown> {
  const { instance } = await buildTestingModule(PostgresqlMergeService, {
    providers: [
      PostgresqlCredentialsService,
      PostgresqlMergeCatalogService,
      PostgresqlMergeLimitsService,
      PostgresqlMergeLinksService,
      PostgresqlMergeRowsService,
      PostgresqlMergeSqlService,
      PostgresqlTablesService,
    ],
  });
  return instance.merge({
    dryRun: false,
    source: CONNECTION,
    tables: ["fixture.widgets"],
    target: CONNECTION,
  });
}

describe(PostgresqlMergeService, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlMergeService, {
      providers: [
        PostgresqlCredentialsService,
        PostgresqlMergeCatalogService,
        PostgresqlMergeLimitsService,
        PostgresqlMergeLinksService,
        PostgresqlMergeRowsService,
        PostgresqlMergeSqlService,
        PostgresqlTablesService,
      ],
    });

    expect(instance).toBeInstanceOf(PostgresqlMergeService);
  });

  it("reports a driver failure as a merge error that leaks no password", async () => {
    expect.hasAssertions();

    vi.spyOn(DataSource.prototype, "initialize").mockRejectedValue(
      new Error("password authentication failed for hunter2-secret"),
    );

    const failure = await mergeUnreachable().catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(PostgresMergeError);
    expect(String(failure)).toContain("nothing was changed");
    expect(String(failure)).not.toContain("hunter2-secret");
  });

  it("reports a rejection that is not an error", async () => {
    expect.hasAssertions();

    vi.spyOn(DataSource.prototype, "initialize").mockRejectedValue("refused");

    await expect(mergeUnreachable()).rejects.toThrow(/refused/u);
  });
});
