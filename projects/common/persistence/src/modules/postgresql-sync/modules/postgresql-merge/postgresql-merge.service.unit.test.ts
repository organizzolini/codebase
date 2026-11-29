import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlMergeService } from "./postgresql-merge.service";

describe(PostgresqlMergeService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlMergeService);

    expect(instance).toBeInstanceOf(PostgresqlMergeService);
  });
});
