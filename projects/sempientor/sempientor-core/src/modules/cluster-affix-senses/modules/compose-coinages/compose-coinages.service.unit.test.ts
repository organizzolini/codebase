import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComposeCoinagesService } from "./compose-coinages.service";

describe(ComposeCoinagesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComposeCoinagesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ComposeCoinagesService);
  });
});
