import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runCliCommandLine } from "../../../../../testing/command-line-runner";
import { PostgresqlSyncService } from "../../postgresql-sync.service";

import { PostgresqlPullCommand } from "./postgresql-pull.command";

const moduleOptions = { mocks: [PostgresqlSyncService] };

describe(PostgresqlPullCommand, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlPullCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PostgresqlPullCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlPullCommand, moduleOptions);
  });

  it("syncs in the pull direction, with the shared defaults", async () => {
    expect.hasAssertions();

    const sync = vi
      .spyOn(PostgresqlSyncService.prototype, "run")
      .mockResolvedValue();

    const { exitCode } = await runCliCommandLine({
      argv: ["postgresql-pull", "--project", "fixture"],
    });

    expect(exitCode).toBe(0);
    expect(sync).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        direction: "pull",
        environment: "production",
        mode: "merge",
        project: "fixture",
      }),
    );
  });
});
