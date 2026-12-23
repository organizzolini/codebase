import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ChangesService } from "./changes.service";
import { SnapshotsService } from "./modules/snapshots/snapshots.service";

describe(ChangesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ChangesService, {
      mocks: [SnapshotsService],
    });

    expect(instance).toBeInstanceOf(ChangesService);
  });

  it("reads both sides of the branch through its snapshots", async () => {
    expect.hasAssertions();

    const { instance, module } = await buildTestingModule(ChangesService, {
      mocks: [SnapshotsService],
    });
    const snapshots = module.get(SnapshotsService);
    const args = { base: "main", head: undefined, workingDirectory: "/r" };
    const use = vi.fn<() => Promise<string>>();
    vi.mocked(snapshots.compare).mockResolvedValue("read");

    await expect(instance.compare(args, use)).resolves.toBe("read");
    expect(snapshots.compare).toHaveBeenCalledExactlyOnceWith(args, use);
  });
});
