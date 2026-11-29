import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlPortForwardService } from "./postgresql-port-forward.service";

describe(PostgresqlPortForwardService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlPortForwardService);

    expect(instance).toBeInstanceOf(PostgresqlPortForwardService);
  });
});
