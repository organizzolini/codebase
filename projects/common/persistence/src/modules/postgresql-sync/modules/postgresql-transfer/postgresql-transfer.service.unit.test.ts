import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlUtilitiesService } from "../../../postgresql-utilities/postgresql-utilities.service";
import { PostgresqlMergeService } from "../postgresql-merge/postgresql-merge.service";
import { PostgresqlPortForwardService } from "../postgresql-port-forward/postgresql-port-forward.service";

import { PostgresqlTransferService } from "./postgresql-transfer.service";

const moduleOptions = {
  mocks: [
    PostgresqlMergeService,
    PostgresqlPortForwardService,
    PostgresqlUtilitiesService,
  ],
};

describe(PostgresqlTransferService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlTransferService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PostgresqlTransferService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlTransferService, moduleOptions);
  });
});
