import { beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { InstalledSkillsProcessService } from "./installed-skills-process.service";

import type { createProcessesFake } from "@codebase/processes/testing";

describe(InstalledSkillsProcessService, () => {
  let service: InstalledSkillsProcessService;
  let fake: ReturnType<typeof createProcessesFake>;

  beforeEach(async () => {
    const built = await buildProcessesTestingModule(
      InstalledSkillsProcessService,
    );

    service = built.instance;
    fake = built.fake;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      InstalledSkillsProcessService,
      {
        mocks: [ExecutionService],
      },
    );

    expect(instance).toBeInstanceOf(InstalledSkillsProcessService);
  });

  it("runs a command in the current directory, capturing its output", () => {
    const execute = vi.spyOn(fake.execution, "execute");

    service.run({
      args: ["rev-parse", "--is-inside-work-tree"],
      executable: "git",
    });

    expect(fake.commands).toStrictEqual([
      "git rev-parse --is-inside-work-tree",
    ]);
    expect(execute).toHaveBeenCalledWith(
      ["git", "rev-parse", "--is-inside-work-tree"],
      {
        cwd: process.cwd(),
      },
    );
  });

  it("runs a streamed command with its output inherited", () => {
    const execute = vi.spyOn(fake.execution, "execute");

    service.run({
      args: ["experimental_install"],
      executable: "/workspace/node_modules/.bin/skills",
      streamOutput: true,
    });

    expect(execute).toHaveBeenCalledWith(
      ["/workspace/node_modules/.bin/skills", "experimental_install"],
      { cwd: process.cwd(), output: "inherit" },
    );
  });

  it("reports the status a process exits with", () => {
    fake.script([process.execPath, "--eval", "process.exit(3)"], { status: 3 });

    expect(
      service.run({
        args: ["--eval", "process.exit(3)"],
        executable: process.execPath,
      }),
    ).toStrictEqual({ available: true, status: 3 });
    expect(fake.commands).toStrictEqual([
      `${process.execPath} --eval process.exit(3)`,
    ]);
  });

  it("reports an executable that cannot start as unavailable", () => {
    fake.script(["installed-skills-no-such-executable"], {
      failure: {
        code: "ENOENT",
        message: "spawn installed-skills-no-such-executable ENOENT",
      },
      status: 1,
    });

    expect(
      service.run({
        args: [],
        executable: "installed-skills-no-such-executable",
        streamOutput: true,
      }),
    ).toStrictEqual({ available: false, status: 1 });
    expect(fake.commands).toStrictEqual([
      "installed-skills-no-such-executable",
    ]);
  });

  it("reports a process killed by a signal as available, since it did start", () => {
    fake.script(["git", "diff", "--quiet", "--", "skills-lock.json"], {
      failure: { message: "terminated by signal SIGKILL" },
      status: 1,
    });

    expect(
      service.run({
        args: ["diff", "--quiet", "--", "skills-lock.json"],
        executable: "git",
      }),
    ).toStrictEqual({ available: true, status: 1 });
  });
});
