import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComposeCoinagesService } from "./compose-coinages.service";
import { ComposeReadingsService } from "./modules/compose-readings/compose-readings.service";

describe(ComposeCoinagesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComposeCoinagesService, {
      mocks: [DataSource],
      providers: [ComposeReadingsService],
    });

    expect(instance).toBeInstanceOf(ComposeCoinagesService);
  });
});
