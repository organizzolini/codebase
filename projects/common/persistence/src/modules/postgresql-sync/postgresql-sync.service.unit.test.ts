import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlUtilitiesService } from "../postgresql-utilities/postgresql-utilities.service";

import { PostgresqlMergeService } from "./modules/postgresql-merge/postgresql-merge.service";
import { PostgresqlPortForwardService } from "./modules/postgresql-port-forward/postgresql-port-forward.service";
import { PostgresqlSyncService } from "./postgresql-sync.service";

const moduleOptions = {
  mocks: [
    PostgresqlMergeService,
    PostgresqlPortForwardService,
    PostgresqlUtilitiesService,
  ],
};

describe(PostgresqlSyncService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlSyncService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PostgresqlSyncService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlSyncService, moduleOptions);
  });
});
