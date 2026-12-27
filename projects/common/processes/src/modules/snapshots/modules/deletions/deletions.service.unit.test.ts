import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SnapshotsService } from "../../snapshots.service";

import { DeletionsService } from "./deletions.service";

describe(DeletionsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DeletionsService, {
      mocks: [SnapshotsService],
    });

    expect(instance).toBeInstanceOf(DeletionsService);
  });
});
