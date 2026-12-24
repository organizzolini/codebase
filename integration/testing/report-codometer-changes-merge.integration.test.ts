import { execFileSync, spawnSync } from "node:child_process";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";

import { MERGE_CHECK_COMMAND } from "../src/modules/report-codometer-changes/report-codometer-changes.constants";

import { TEMPORARY_ROOT } from "./mocks";

describe("the merge check of `report-codometer-changes`", () => {
  /** A repository holding `main` with a commit a branch has not seen. */
  const createRepository = (): ((...args: string[]) => string) => {
    const directory = createTemporaryDirectory("merge", TEMPORARY_ROOT);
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
        { encoding: "utf8" },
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

      return String(spawnSync(executable, rest, { cwd: directory }).status);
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
});
