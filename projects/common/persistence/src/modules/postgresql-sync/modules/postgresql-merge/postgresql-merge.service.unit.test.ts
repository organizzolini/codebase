import { DataSource } from "typeorm";
import { afterEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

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
  const { instance } = await buildTestingModule(PostgresqlMergeService);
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
    const { instance } = await buildTestingModule(PostgresqlMergeService);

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
