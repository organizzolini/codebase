import { renameSync, rmSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  commit,
  createRepository,
  git,
  LINES,
} from "../../../../../testing/repository";
// The package's surface, which callers name it from.
import { HeadNotCheckedOutError } from "../../../../index";
import { SnapshotsModule } from "../../snapshots.module";

import { FileChangesService } from "./file-changes.service";

import type { FileChanges } from "./file-changes.types";

/** The service, over real git. */
async function build(): Promise<FileChangesService> {
  const { instance } = await buildTestingModule(FileChangesService, {
    imports: [SnapshotsModule],
  });

  return instance;
}

describe(`${FileChangesService.name} over a real repository`, () => {
  it("lists committed, uncommitted and untracked changes, a renamed file by both paths", async () => {
    const root = createRepository({
      "moved.ts": LINES,
      "one/committed.ts": "one\n",
      "one/kept.ts": "two\n",
      "uncommitted.ts": "three\n",
    });

    rmSync(path.join(root, "one/committed.ts"));
    renameSync(path.join(root, "moved.ts"), path.join(root, "there.ts"));
    commit(root);
    rmSync(path.join(root, "uncommitted.ts"));
    writeFileTree(root, {
      ".gitignore": "ignored.ts\n",
      "ignored.ts": "ignored\n",
      "one/kept.ts": "changed\n",
      "one/new.ts": "new\n",
    });
    const service: FileChangesService = await build();

    expect(service.list({ workingDirectory: root })).toStrictEqual({
      added: ["there.ts", ".gitignore", "one/new.ts"],
      base: "main",
      deleted: ["moved.ts", "one/committed.ts", "uncommitted.ts"],
      modified: ["one/kept.ts"],
    });
  });

  it("leaves the working tree out given a head, and lists from the working folder", async () => {
    const root = createRepository({
      "one/committed.ts": "one\n",
      "one/kept.ts": "two\n",
      "outside.ts": "three\n",
    });

    rmSync(path.join(root, "one/committed.ts"));
    rmSync(path.join(root, "outside.ts"));
    commit(root);
    rmSync(path.join(root, "one/kept.ts"));
    writeFileTree(root, { "one/new.ts": "four\n" });
    const service: FileChangesService = await build();

    expect(
      service.list({
        base: "main",
        head: "HEAD",
        workingDirectory: path.join(root, "one"),
      }),
    ).toStrictEqual({
      added: [],
      base: "main",
      deleted: ["committed.ts"],
      modified: [],
    });
  });

  it("refuses a head that is not the checked-out commit", async () => {
    const root = createRepository({ "a.txt": "a\n" });
    git(root, "switch", "--create", "elsewhere");
    writeFileTree(root, { "b.txt": "b\n" });
    commit(root);
    git(root, "switch", "main");
    const service: FileChangesService = await build();
    const list = (): FileChanges =>
      service.list({ head: "elsewhere", workingDirectory: root });

    expect(list).toThrow(HeadNotCheckedOutError);
    expect(list).toThrow("--head elsewhere is not the checked-out commit");
  });

  it.each([
    ["develop", "origin/develop"],
    ["feat/develop", "origin/feat/develop"],
    ["origin/develop", "origin/develop"],
  ])("reads %s as %s", async (base, remote) => {
    expect.hasAssertions();

    const root = createRepository({ "a.txt": "a\n" });
    git(root, "update-ref", `refs/remotes/${remote}`, "main");
    const service = await build();

    expect(service.list({ base, workingDirectory: root }).base).toBe(remote);
  });
});
