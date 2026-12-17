import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import type {
  ProcessCommand,
  ProcessResult,
} from "../src/modules/dependencies/modules/installed-skills/installed-skills.types";

/** How the fake `skills` and `git` behave in one test. */
export interface FakeProcessBehavior {
  /** Whether a restore leaves a lockfile behind that does not parse. */
  readonly corruptsLockfile?: boolean;
  /** Whether `git` reports changes to the lockfile after a restore. */
  readonly dirtiesLockfile?: boolean;
  /** Whether `git` reports changes under each locked skill after a restore. */
  readonly dirtiesSkillFolders?: boolean;
  /** One skill folder that already had uncommitted changes. */
  readonly dirtySkillFolderBefore?: string;
  /** Whether the lockfile already had uncommitted changes. */
  readonly lockfileDirtyBefore?: boolean;
  /** Whether the workspace is a git work tree at all. */
  readonly outsideWorkTree?: boolean;
  /** Whether a restore fails outright, as on a network outage. */
  readonly restoreFails?: boolean;
  /** Whether neither `skills` nor `pnpm` can be started. */
  readonly skillsUnavailable?: boolean;
}

/** A process runner that records its calls and fakes outcomes. */
export interface FakeProcessRunner {
  readonly commands: string[];
  readonly run: (command: ProcessCommand) => ProcessResult;
}

/**
 * Fakes `git`, `pnpm`, and `skills` over a workspace on disk. A successful
 * restore installs the skills the lockfile declares.
 */
export function createFakeProcessRunner(
  workspace: string,
  behavior: FakeProcessBehavior = {},
): FakeProcessRunner {
  const commands: string[] = [];
  let restored = false;

  const restore = (): ProcessResult => {
    restored = true;
    if (behavior.restoreFails === true) {
      return { available: true, status: 1 };
    }
    const { skills } = JSON.parse(
      readFileSync(path.join(workspace, "skills-lock.json"), "utf8"),
    ) as { skills: Record<string, unknown> };
    for (const name of Object.keys(skills)) {
      installSkill(workspace, name);
    }
    if (behavior.corruptsLockfile === true) {
      writeFileSync(path.join(workspace, "skills-lock.json"), "{");
    }
    return { available: true, status: 0 };
  };

  const isLockfileDirty = (): boolean =>
    behavior.lockfileDirtyBefore === true ||
    (restored && behavior.dirtiesLockfile === true);

  const isDirty = (args: readonly string[]): boolean => {
    if (!args.includes("diff")) {
      return false;
    }
    if (args.includes("skills-lock.json")) {
      return isLockfileDirty();
    }
    const folder = args.at(-1) ?? "";
    if (behavior.dirtySkillFolderBefore === folder) {
      return true;
    }
    return restored && behavior.dirtiesSkillFolders === true;
  };

  const answerGit = (args: readonly string[]): ProcessResult => {
    if (behavior.outsideWorkTree === true) {
      return { available: true, status: 128 };
    }
    return { available: true, status: isDirty(args) ? 1 : 0 };
  };

  return {
    commands,
    run: (command) => {
      commands.push([command.executable, ...command.args].join(" "));
      if (command.executable === "git") {
        return answerGit(command.args);
      }
      if (behavior.skillsUnavailable === true) {
        return { available: false, status: 1 };
      }
      return restore();
    },
  };
}

/** Puts one skill's SKILL.md on disk. */
export function installSkill(workspace: string, skillName: string): void {
  const directory = path.join(workspace, ".agents", "skills", skillName);
  mkdirSync(directory, { recursive: true });
  writeFileSync(path.join(directory, "SKILL.md"), `# ${skillName}\n`);
}

/** Writes a lockfile declaring exactly these skills. */
export function lockSkills(workspace: string, skillNames: string[]): void {
  writeFileSync(
    path.join(workspace, "skills-lock.json"),
    JSON.stringify({
      skills: Object.fromEntries(
        skillNames.map((name) => [name, { source: "owner/repository" }]),
      ),
      version: 1,
    }),
  );
}
