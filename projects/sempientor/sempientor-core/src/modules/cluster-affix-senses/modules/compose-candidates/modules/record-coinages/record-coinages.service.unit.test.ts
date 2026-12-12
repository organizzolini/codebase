import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RecordCoinagesService } from "./record-coinages.service";

describe(RecordCoinagesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RecordCoinagesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(RecordCoinagesService);
  });
});
