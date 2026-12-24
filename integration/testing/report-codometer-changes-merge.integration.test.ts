import { execFileSync, spawnSync } from "node:child_process";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";

import { MERGE_CHECK_COMMAND } from "../src/modules/report-codometer-changes/report-codometer-changes.constants";

import { environmentWithoutGit, TEMPORARY_ROOT } from "./mocks";

describe("the merge check of `report-codometer-changes`", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  /** A repository holding `main` with a commit a branch has not seen. */
  const createRepository = (): ((...args: string[]) => string) => {
    const directory = createTemporaryDirectory("merge", TEMPORARY_ROOT);
    const env = environmentWithoutGit();
    const git = (...args: string[]): string =>
      execFileSync(
        "git",
        [
          "-C",
          directory,
          "-c",
          "user.name=Test",
          "-c",
          "user.email=test@example.com",
          "-c",
          "commit.gpgsign=false",
          ...args,
        ],
        { encoding: "utf8", env },
      ).trim();
    const commit = (message: string): string =>
      git("commit", "--quiet", "--allow-empty", `--message=${message}`);

    git("init", "--quiet", "--initial-branch=main");
    commit("start");
    git("switch", "--quiet", "--create", "branch");
    commit("work");
    git("switch", "--quiet", "main");
    commit("base moves on");

    return (...args) => {
      if (args[0] !== "check") {
        return git(...args);
      }

      const [executable, ...rest] = MERGE_CHECK_COMMAND;

      return String(
        spawnSync(executable, rest, { cwd: directory, env }).status,
      );
    };
  };

  it("passes a merge, whose first parent is the base", () => {
    expect.hasAssertions();

    const repository = createRepository();
    const base = repository("rev-parse", "main");

    repository("switch", "--quiet", "--detach", "main");
    repository("merge", "--quiet", "--no-ff", "--message=merge", "branch");

    expect(repository("check")).toBe("0");
    expect(repository("rev-parse", "HEAD^1")).toBe(base);
  });

  it("refuses a commit with one parent", () => {
    expect.hasAssertions();

    expect(createRepository()("check")).toBe("1");
  });

  it("leaves alone the repository a git hook's `GIT_DIR` names", () => {
    expect.hasAssertions();

    const other = createRepository();
    const tip = other("rev-parse", "main");

    vi.stubEnv(
      "GIT_DIR",
      path.join(other("rev-parse", "--show-toplevel"), ".git"),
    );
    createRepository();
    vi.unstubAllEnvs();

    expect(other("rev-parse", "main")).toBe(tip);
  });
});
