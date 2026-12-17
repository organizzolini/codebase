import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  captureOutput,
  createTemporaryDirectory,
  expectProcessExitOne,
  mockProcessExit,
  overrideEnvironment,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createFakeProcessRunner,
  installSkill,
  lockSkills,
} from "../../../../../testing/installed-skills-fixtures";

import { InstalledSkillsCommand } from "./installed-skills.command";
import { InstalledSkillsService } from "./installed-skills.service";
import { InstalledSkillsProcessService } from "./modules/installed-skills-process/installed-skills-process.service";

import type {
  FakeProcessBehavior,
  FakeProcessRunner,
} from "../../../../../testing/installed-skills-fixtures";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";

/** The command's real services, over a mocked process runner. */
const moduleOptions = {
  mocks: [InstalledSkillsProcessService],
  providers: [
    InstalledSkillsService,
    { provide: ConfigService, useValue: new ConfigService({}) },
  ],
};

const RETRY_HINT =
  "Retry with 'pnpm exec nx run installation:installed-skills:write'";

describe(InstalledSkillsCommand, () => {
  let command: InstalledSkillsCommand;
  let workspace: string;
  let printed: () => string;

  /** Builds the command over the real service and a fake runner. */
  const createCommand = async (
    environment: Record<string, string> = {},
    behavior: FakeProcessBehavior = {},
  ): Promise<{
    command: InstalledSkillsCommand;
    logger: BuiltTestingModule<unknown>["logger"];
    runner: FakeProcessRunner;
  }> => {
    const runner = createFakeProcessRunner(workspace, behavior);
    const { instance, logger, mock } = await buildTestingModule(
      InstalledSkillsCommand,
      {
        ...moduleOptions,
        providers: [
          InstalledSkillsService,
          { provide: ConfigService, useValue: new ConfigService(environment) },
        ],
      },
    );

    mock(InstalledSkillsProcessService).run.mockImplementation(runner.run);

    return { command: instance, logger, runner };
  };

  beforeAll(async () => {
    const built = await buildTestingModule(
      InstalledSkillsCommand,
      moduleOptions,
    );

    command = built.instance;
  });

  beforeEach(() => {
    workspace = createTemporaryDirectory("installed-skills");
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    // A CI runner sets these, and the local-agent wording must not depend on it.
    overrideEnvironment({ CI: undefined, GITHUB_ACTIONS: undefined });
    printed = captureOutput().stdout;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      InstalledSkillsCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(InstalledSkillsCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(InstalledSkillsCommand, moduleOptions);
  });

  describe("check", () => {
    it("prints nothing and exits 0 when every locked skill is installed", async () => {
      lockSkills(workspace, ["alpha", "beta"]);
      installSkill(workspace, "alpha");
      installSkill(workspace, "beta");
      await command.run(["check"]);

      expect(printed()).toBe("");
    });

    it("prints nothing and exits 0 when there is no lockfile", async () => {
      await command.run(["check"]);

      expect(printed()).toBe("");
    });

    it("names every missing skill and exits 1", async () => {
      lockSkills(workspace, ["alpha", "beta", "gamma"]);
      installSkill(workspace, "beta");
      await expectProcessExitOne(async () => command.run(["check"]));

      expect(printed()).toContain(
        "⚠️  Skills declared in skills-lock.json are not installed: alpha, gamma",
      );
    });

    it("counts a skill folder without SKILL.md as missing", async () => {
      lockSkills(workspace, ["alpha"]);
      mkdirSync(path.join(workspace, ".agents", "skills", "alpha"), {
        recursive: true,
      });
      await expectProcessExitOne(async () => command.run(["check"]));

      expect(printed()).toContain("are not installed: alpha");
    });

    it("directs a local agent to restore, then ask for a new session", async () => {
      lockSkills(workspace, ["alpha"]);
      await expectProcessExitOne(async () => command.run(["check"]));

      expect(printed()).toBe(
        [
          "⚠️  Skills declared in skills-lock.json are not installed: alpha",
          '🚨 The agent workflow in AGENTS.md links to these skills. Until they are restored those links dangle, and user-invoked skills such as "/grill-me" are unavailable.',
          "",
          "Action required:",
          '1. Restore them with "pnpm exec nx run installation:installed-skills:write".',
          "2. Ask the user to start a new session afterwards. Skills register when a session starts, so restoring them does not add them to this one.",
          '3. Re-run "bash scripts/git/validate-session-skills.sh" to confirm.',
        ].join("\n"),
      );
    });

    it.each([{ CI: "true" }, { GITHUB_ACTIONS: "true" }])(
      "directs a cloud agent to its setup workflow under %o",
      async (environment) => {
        lockSkills(workspace, ["alpha"]);
        const { command: cloudCommand } = await createCommand(environment);

        await expectProcessExitOne(async () => cloudCommand.run(["check"]));

        expect(printed()).toContain(
          [
            "Action required:",
            '1. Restore them with "pnpm exec nx run installation:installed-skills:write".',
            '2. If restoration fails, confirm ".github/workflows/copilot-setup-steps.yml" completed its dependency install, which restores skills through postinstall.',
            "3. Start a fresh cloud agent session so the restored skills register.",
            '4. Re-run "bash scripts/git/validate-session-skills.sh" to confirm.',
          ].join("\n"),
        );
      },
    );

    it("reports an unreadable lockfile rather than calling it complete", async () => {
      writeFileSync(path.join(workspace, "skills-lock.json"), "{ not json");
      await expectProcessExitOne(async () => command.run(["check"]));

      expect(printed()).toContain(
        "⚠️  skills-lock.json could not be read, so whether its skills are installed is unknown",
      );
    });

    it("directs the agent to repair a lockfile that is not a JSON object", async () => {
      writeFileSync(path.join(workspace, "skills-lock.json"), "null");
      await expectProcessExitOne(async () => command.run(["check"]));

      expect(printed()).toBe(
        [
          "⚠️  skills-lock.json could not be read, so whether its skills are installed is unknown: TypeError: the lockfile is not a JSON object",
          "",
          "Action required:",
          '1. Repair skills-lock.json, for example with "git checkout -- skills-lock.json".',
          '2. Re-run "bash scripts/git/validate-session-skills.sh" to confirm.',
        ].join("\n"),
      );
    });

    it("defaults to check when no mode is passed", async () => {
      lockSkills(workspace, ["alpha"]);
      await expectProcessExitOne(async () => command.run([]));

      expect(printed()).toContain("are not installed: alpha");
    });

    it("rejects a mode that is neither check nor write, exiting 1", async () => {
      mockProcessExit();

      await expect(command.run(["sync"])).rejects.toThrow("process.exit:1");
    });
  });

  describe("write", () => {
    it("leaves skills alone when SKIP_SKILLS_INSTALL is set", async () => {
      lockSkills(workspace, ["alpha"]);
      const { command, logger, runner } = await createCommand({
        SKIP_SKILLS_INSTALL: "1",
      });

      await command.run(["write"]);

      expect(runner.commands).toStrictEqual([]);
      expect(logger.log).toHaveBeenCalledWith(
        "🤹 Skipped restoring skills because SKIP_SKILLS_INSTALL is set",
      );
    });

    it("runs nothing when every locked skill is already installed", async () => {
      lockSkills(workspace, ["alpha"]);
      installSkill(workspace, "alpha");
      const { command, logger, runner } = await createCommand();

      await command.run(["write"]);

      expect(runner.commands).toStrictEqual([]);
      expect(logger.log).toHaveBeenCalledWith(
        "🤹 Verified every skill in skills-lock.json is already restored",
      );
    });

    it("runs nothing when there is no lockfile", async () => {
      const { command, runner } = await createCommand();

      await command.run(["write"]);

      expect(runner.commands).toStrictEqual([]);
    });

    it("restores missing skills through pnpm when no local skills binary exists", async () => {
      lockSkills(workspace, ["alpha", "beta"]);
      installSkill(workspace, "beta");
      const { command, logger, runner } = await createCommand();

      await command.run(["write"]);

      expect(runner.commands).toContain(
        "pnpm exec skills experimental_install",
      );
      expect(logger.log).toHaveBeenCalledWith(
        "🤹 Restoring the skills missing from skills-lock.json",
        undefined,
        { count: 1, skills: ["alpha"] },
      );
      expect(logger.log).toHaveBeenCalledWith(
        "✅ Restored every skill declared in skills-lock.json",
      );
    });

    it("prefers the skills binary in node_modules", async () => {
      lockSkills(workspace, ["alpha"]);
      const binary = path.join(workspace, "node_modules", ".bin", "skills");
      mkdirSync(path.dirname(binary), { recursive: true });
      writeFileSync(binary, "");
      const { command, runner } = await createCommand();

      await command.run(["write"]);

      expect(runner.commands).toContain(`${binary} experimental_install`);
    });

    it("re-restores present skills when SKILLS_INSTALL_FORCE is set", async () => {
      lockSkills(workspace, ["alpha"]);
      installSkill(workspace, "alpha");
      const { command, logger, runner } = await createCommand({
        SKILLS_INSTALL_FORCE: "1",
      });

      await command.run(["write"]);

      expect(runner.commands).toContain(
        "pnpm exec skills experimental_install",
      );
      expect(logger.log).toHaveBeenCalledWith(
        "🤹 Restoring every skill because SKILLS_INSTALL_FORCE is set",
      );
    });

    it("prints the retry hint and exits 0 when restoration fails", async () => {
      lockSkills(workspace, ["alpha"]);
      const { command, logger } = await createCommand(
        {},
        { restoreFails: true },
      );

      await command.run(["write"]);

      expect(logger.warn).toHaveBeenCalledWith(
        "⚠️ Failed completing the skill restoration",
      );
      expect(logger.warn).toHaveBeenCalledWith(
        "⚠️ Detected skills still missing after the restoration",
        undefined,
        { hint: RETRY_HINT, skills: ["alpha"] },
      );
    });

    it("prints the retry hint and exits 0 when no skills CLI can start", async () => {
      lockSkills(workspace, ["alpha"]);
      const { command, logger } = await createCommand(
        {},
        { skillsUnavailable: true },
      );

      await command.run(["write"]);

      expect(logger.warn).toHaveBeenCalledWith(
        "⚠️ Failed starting the skills CLI, so the locked skills stay missing",
        undefined,
        { hint: RETRY_HINT },
      );
    });

    it("reports an unreadable lockfile as such and restores nothing", async () => {
      writeFileSync(path.join(workspace, "skills-lock.json"), "{ not json");
      const { command, logger, runner } = await createCommand();

      await command.run(["write"]);

      expect(runner.commands).toStrictEqual([]);
      expect(logger.warn).toHaveBeenCalledWith(
        "⚠️ Failed reading skills-lock.json, so no skill was restored and none was verified",
        undefined,
        expect.objectContaining({ hint: RETRY_HINT }),
      );
    });

    it("says so when the lockfile cannot be re-read after the restore", async () => {
      lockSkills(workspace, ["alpha"]);
      const { command, logger } = await createCommand(
        {},
        { corruptsLockfile: true },
      );

      await command.run(["write"]);

      expect(logger.warn).toHaveBeenCalledWith(
        "⚠️ Failed re-reading skills-lock.json to confirm the restoration",
        undefined,
        expect.objectContaining({ hint: RETRY_HINT }),
      );
      expect(logger.log).not.toHaveBeenCalledWith(
        "✅ Restored every skill declared in skills-lock.json",
      );
    });

    it("reverts the hashes a restore rewrites in a clean lockfile", async () => {
      lockSkills(workspace, ["alpha"]);
      const { command, runner } = await createCommand(
        {},
        { dirtiesLockfile: true },
      );

      await command.run(["write"]);

      expect(runner.commands).toContain("git checkout -- skills-lock.json");
    });

    it("keeps a lockfile that already had uncommitted changes", async () => {
      lockSkills(workspace, ["alpha"]);
      const { command, runner } = await createCommand(
        {},
        { dirtiesLockfile: true, lockfileDirtyBefore: true },
      );

      await command.run(["write"]);

      expect(runner.commands).not.toContain("git checkout -- skills-lock.json");
    });

    it("returns tracked skill folders to their committed content", async () => {
      lockSkills(workspace, ["alpha"]);
      const { command, runner } = await createCommand(
        {},
        { dirtiesSkillFolders: true },
      );

      await command.run(["write"]);

      expect(runner.commands).toContain("git checkout -- .agents/skills/alpha");
      expect(runner.commands).not.toContain("git checkout -- .agents/skills");
    });

    it("reverts only the locked skill folders", async () => {
      lockSkills(workspace, ["alpha", "beta"]);
      const { command, runner } = await createCommand(
        {},
        { dirtiesSkillFolders: true },
      );

      await command.run(["write"]);

      expect(
        runner.commands.filter((line) => line.startsWith("git checkout")),
      ).toStrictEqual([
        "git checkout -- .agents/skills/alpha",
        "git checkout -- .agents/skills/beta",
      ]);
    });

    it("keeps a locked skill folder that already had uncommitted edits", async () => {
      lockSkills(workspace, ["alpha", "beta"]);
      const { command, runner } = await createCommand(
        {},
        {
          dirtiesSkillFolders: true,
          dirtySkillFolderBefore: ".agents/skills/alpha",
        },
      );

      await command.run(["write"]);

      expect(
        runner.commands.filter((line) => line.startsWith("git checkout")),
      ).toStrictEqual(["git checkout -- .agents/skills/beta"]);
    });

    it("touches no tracked file when nothing was rewritten", async () => {
      lockSkills(workspace, ["alpha"]);
      const { command, runner } = await createCommand();

      await command.run(["write"]);

      expect(
        runner.commands.filter((line) => line.startsWith("git checkout")),
      ).toStrictEqual([]);
    });

    it("runs no git command outside a work tree", async () => {
      lockSkills(workspace, ["alpha"]);
      const { command, runner } = await createCommand(
        {},
        { outsideWorkTree: true },
      );

      await command.run(["write"]);

      expect(
        runner.commands.filter((line) => line.startsWith("git ")),
      ).toStrictEqual(["git rev-parse --is-inside-work-tree"]);
    });
  });
});
