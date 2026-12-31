import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SnapshotsService } from "../../snapshots.service";

import { FileChangesService } from "./file-changes.service";

describe(FileChangesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FileChangesService, {
      mocks: [SnapshotsService],
    });

    expect(instance).toBeInstanceOf(FileChangesService);
  });
});
