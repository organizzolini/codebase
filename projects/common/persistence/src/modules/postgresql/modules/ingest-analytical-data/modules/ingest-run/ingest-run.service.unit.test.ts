import { describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlPortForwardService } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service";

import { IngestRunService } from "./ingest-run.service";

import type { IngestRunPlan } from "./ingest-run.types";

const moduleOptions = { mocks: [PostgresqlPortForwardService] };

/** A plan that ingests the fixture's tables into `environment`. */
const planInto = (
  environment: IngestRunPlan["environment"],
  local?: IngestRunPlan["local"],
): IngestRunPlan => ({
  dryRun: false,
  environment,
  local,
  project: "fixture",
  replace: false,
  schema: "fixture",
});

describe(IngestRunService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      IngestRunService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(IngestRunService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(IngestRunService, moduleOptions);
  });

  it("opens a forward to the cluster database and closes it when the connection fails", async () => {
    expect.hasAssertions();

    const close = vi.fn(async () => {});
    const connect = vi.fn(() => ({
      database: "fixture_production",
      host: "127.0.0.1",
      password: "fixture_password",
      port: 1,
      username: "fixture_username",
    }));
    const { instance, mock } = await buildTestingModule(
      IngestRunService,
      moduleOptions,
    );
    const forward = mock(PostgresqlPortForwardService);
    forward.open.mockResolvedValue({ close, connect });

    await expect(instance.run(planInto("production"))).rejects.toThrow(
      /ECONNREFUSED/,
    );

    expect(forward.open.mock.calls).toStrictEqual([
      [{ access: ["write"], project: "fixture" }],
    ]);
    expect(connect).toHaveBeenCalledExactlyOnceWith("production", "write");
    expect(close).toHaveBeenCalledExactlyOnceWith();
  });

  it("refuses a local ingest that was given no local connection", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      IngestRunService,
      moduleOptions,
    );
    const forward = mock(PostgresqlPortForwardService);

    await expect(instance.run(planInto("local"))).rejects.toThrow(
      "A local ingest needs the local database's connection",
    );
    expect(forward.open.mock.calls).toStrictEqual([]);
  });
});
