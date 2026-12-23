import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";

import { TEMPORARY_ROOT } from "../../../../../testing/mocks";

/** The plugin that commits a release's files, which ships no types. */
const gitPluginSchema = z.object({
  prepare: z.custom<
    (
      options: { assets: string[]; message: string },
      context: Record<string, unknown>,
    ) => Promise<void>
  >((value) => typeof value === "function"),
});

const { prepare } = gitPluginSchema.parse(
  createRequire(import.meta.url)("@semantic-release/git") as unknown,
);

describe("release commit", () => {
  let remote: string;
  let workspace: string;

  const git = (...parameters: string[]): string =>
    execFileSync("git", parameters, { cwd: workspace, encoding: "utf8" });

  beforeEach(() => {
    remote = createTemporaryDirectory("remote", TEMPORARY_ROOT);
    workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    execFileSync("git", ["init", "--quiet", "--bare", remote]);
    git("init", "--quiet", "--initial-branch=main");
    git("config", "user.name", "Release");
    git("config", "user.email", "release@example.com");
    git("config", "commit.gpgsign", "false");
    git("config", "core.hooksPath", path.join(workspace, "no-hooks"));
  });

  // The Nx cache is ignored, and listing it once overflowed the release.
  it("holds changed and new files, never an ignored one", async () => {
    writeFileTree(workspace, {
      ".gitignore": "dist/\n",
      "projects/fixture/README.md": "before",
    });
    git("add", "--all");
    git("commit", "--quiet", "--message", "chore: start");
    writeFileTree(workspace, {
      "projects/dist/README.md": "built",
      "projects/fixture/README.md": "after",
      "projects/new/README.md": "new",
    });

    await prepare(
      { assets: ["projects/*/README.md"], message: "chore: release" },
      {
        branch: { name: "main" },
        cwd: workspace,
        env: process.env,
        lastRelease: {},
        logger: { log: vi.fn<() => void>() },
        nextRelease: { gitTag: "v1.0.0", version: "1.0.0" },
        options: { repositoryUrl: remote },
      },
    );

    expect(
      git("show", "--name-only", "--format=", "HEAD").trim().split("\n"),
    ).toStrictEqual(["projects/fixture/README.md", "projects/new/README.md"]);
  });
});
