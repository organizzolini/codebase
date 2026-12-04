import { beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService, GitService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SessionBranchNameGitService } from "./session-branch-name-git.service";

import type { createProcessesFake } from "@codebase/processes/testing";

describe(SessionBranchNameGitService, () => {
  let service: SessionBranchNameGitService;
  let fake: ReturnType<typeof createProcessesFake>;

  beforeEach(async () => {
    const built = await buildProcessesTestingModule(
      SessionBranchNameGitService,
    );

    service = built.instance;
    fake = built.fake;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SessionBranchNameGitService, {
      mocks: [ExecutionService, GitService],
    });

    expect(instance).toBeInstanceOf(SessionBranchNameGitService);
  });

  it("runs git with these arguments in the current directory", () => {
    const execute = vi.spyOn(fake.execution, "execute");

    service.run(["branch", "--show-current"]);

    expect(fake.commands).toStrictEqual(["git branch --show-current"]);
    expect(execute).toHaveBeenCalledWith(["git", "branch", "--show-current"], {
      cwd: process.cwd(),
    });
  });

  it("reports what git printed and the status it exited with", () => {
    fake.script(["git", "--version"], { stdout: "git version 2.45.0\n" });

    expect(service.run(["--version"])).toStrictEqual({
      available: true,
      status: 0,
      stdout: "git version 2.45.0\n",
    });
    expect(fake.commands).toStrictEqual(["git --version"]);
  });

  it("reports a status git exits with as it is", () => {
    fake.script(["git", "rev-parse", "--git-dir"], {
      status: 128,
      stderr: "fatal: not a git repository",
    });

    expect(service.run(["rev-parse", "--git-dir"])).toStrictEqual({
      available: true,
      status: 128,
      stdout: "",
    });
  });

  it("reports a git that cannot start as unavailable, with no output", () => {
    fake.script(["git", "--version"], {
      failure: { code: "ENOENT", message: "spawn git ENOENT" },
      status: 1,
    });

    expect(service.run(["--version"])).toStrictEqual({
      available: false,
      status: 1,
      stdout: "",
    });
    expect(fake.commands).toStrictEqual(["git --version"]);
  });

  it("reports a git killed by a signal as available, since it did start", () => {
    fake.script(["git", "--version"], {
      failure: { message: "terminated by signal SIGKILL" },
      status: 1,
      stdout: "partial",
    });

    expect(service.run(["--version"])).toStrictEqual({
      available: true,
      status: 1,
      stdout: "partial",
    });
  });
});
