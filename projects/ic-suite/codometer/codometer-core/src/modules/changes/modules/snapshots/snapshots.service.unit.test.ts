import { execFileSync } from "node:child_process";
import { mkdtempSync, realpathSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { UnknownRevisionError } from "./snapshots.constants";
import { SnapshotsService } from "./snapshots.service";

vi.mock("node:child_process", () => ({
  execFileSync: vi.fn<() => string>(() => "/repository\n"),
}));

vi.mock("node:fs", () => ({
  mkdtempSync: vi.fn<() => string>(),
  realpathSync: vi.fn<() => string>(),
}));

describe(SnapshotsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SnapshotsService);

    expect(instance).toBeInstanceOf(SnapshotsService);
  });

  it("refuses a ref that starts with a dash before git reads it", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SnapshotsService);

    await expect(
      instance.compare(
        { base: "--upload-pack=x", head: undefined, workingDirectory: "/r" },
        vi.fn<() => Promise<string>>(),
      ),
    ).rejects.toThrow(UnknownRevisionError);
    expect(JSON.stringify(vi.mocked(execFileSync).mock.calls)).not.toContain(
      "--upload-pack",
    );
  });

  it("creates no folder when the temporary directory cannot be resolved", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SnapshotsService);
    vi.mocked(realpathSync).mockImplementation(() => {
      throw new Error("unresolvable");
    });

    await expect(
      instance.compare(
        { base: "main", head: undefined, workingDirectory: "/r" },
        vi.fn<() => Promise<string>>(),
      ),
    ).rejects.toThrow("unresolvable");
    expect(mkdtempSync).not.toHaveBeenCalled();
  });
});
