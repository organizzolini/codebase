import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../../../testing/mocks";

import { ImageInputsService } from "./image-inputs.service";

const PROJECT = "projects/common/example";

const INPUTS = [
  "{projectRoot}/infrastructure/docker/Dockerfile",
  "{projectRoot}/infrastructure/docker/extension/**/*",
  "{workspaceRoot}/shared.sh",
];

describe(ImageInputsService, () => {
  let workspace: string;
  let service: ImageInputsService;
  let built: string;

  /** Runs git in the temporary repository, without hooks or signing. */
  const git = (...args: string[]): string =>
    execFileSync(
      "git",
      [
        "-c",
        "user.name=test",
        "-c",
        "user.email=test@example.com",
        "-c",
        "commit.gpgsign=false",
        "-c",
        "core.hooksPath=/dev/null",
        ...args,
      ],
      { cwd: workspace, encoding: "utf8" },
    ).trim();

  /** Commits the files given, `undefined` deleting one. */
  const commit = (files: Record<string, string | undefined>): void => {
    for (const [file, content] of Object.entries(files)) {
      if (content === undefined) {
        fs.rmSync(path.join(workspace, file));
      } else {
        writeFileTree(workspace, { [file]: content });
      }
    }
    git("add", "--all");
    git("commit", "--message", "change");
  };

  beforeEach(async () => {
    // A git hook sets these, and they would point git back at this repository.
    vi.stubEnv("GIT_DIR", undefined);
    vi.stubEnv("GIT_INDEX_FILE", undefined);
    vi.stubEnv("GIT_WORK_TREE", undefined);
    workspace = createTemporaryDirectory("repository", TEMPORARY_ROOT);
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    git("init", "--quiet");
    commit({
      [`${PROJECT}/infrastructure/docker/Dockerfile`]: "FROM a\n",
      [`${PROJECT}/infrastructure/docker/extension/one.sql`]: "1\n",
      [`${PROJECT}/infrastructure/docker/test.sh`]: "test\n",
      "shared.sh": "shared\n",
    });
    built = git("rev-parse", "HEAD");
    ({ instance: service } = await buildTestingModule(ImageInputsService, {
      providers: [ExecutionService],
    }));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ImageInputsService, {
      providers: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(ImageInputsService);
  });

  it("holds when only files that are not inputs changed", () => {
    commit({
      [`${PROJECT}/infrastructure/docker/test.sh`]: "other test\n",
      [`${PROJECT}/package.json`]: '{"version":"0.0.2"}',
    });

    expect(service.unchangedSince(built, PROJECT, INPUTS)).toBe(true);
  });

  it.each([
    { change: "an input's text", files: { "shared.sh": "new\n" } },
    {
      change: "a file added under an input folder",
      files: { [`${PROJECT}/infrastructure/docker/extension/two.sql`]: "2\n" },
    },
    {
      change: "a file removed from the Dockerfile's folder",
      files: {
        [`${PROJECT}/infrastructure/docker/extension/one.sql`]: undefined,
        [`${PROJECT}/infrastructure/docker/extension/two.sql`]: "1\n",
      },
    },
    {
      change: "a dotfile added under an input folder",
      files: { [`${PROJECT}/infrastructure/docker/extension/.env`]: "A=1\n" },
    },
    {
      change: "the Dockerfile",
      files: { [`${PROJECT}/infrastructure/docker/Dockerfile`]: "FROM b\n" },
    },
  ])("does not hold after a change to $change", ({ files }) => {
    commit(files);

    expect(service.unchangedSince(built, PROJECT, INPUTS)).toBe(false);
  });

  it("does not hold for a commit this repository lacks", () => {
    expect(service.unchangedSince("0".repeat(40), PROJECT, INPUTS)).toBe(false);
  });

  it("refuses an input that matches no file, which would never change", () => {
    expect(() =>
      service.unchangedSince(built, PROJECT, ["{projectRoot}/missing"]),
    ).toThrow(
      `❌ ${PROJECT}: docker input {projectRoot}/missing matches no file`,
    );
  });
});
