import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import {
  createTemporaryDirectory,
  failed,
  succeeded,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptCommands, TEMPORARY_ROOT } from "../../../testing/mocks";
import { LandReleaseService } from "../land-commit/modules/land-release/land-release.service";
import { ReleaseGroupService } from "../release-group/release-group.service";

import { SemanticReleaseService } from "./modules/semantic-release/semantic-release.service";
import { TagCodebaseCommand } from "./tag-codebase.command";
import { CHANGELOG_TITLE } from "./tag-codebase.constants";
import { TagCodebaseService } from "./tag-codebase.service";

import type { ScriptedCommand } from "../../../testing/mocks";

const ADD = "git add -- CHANGELOG.md package.json";
const COMMIT =
  "env HUSKY=0 git commit --quiet --message chore(release): 🔖 tag";
const CREATE = "gh api --silent repos/owner/codebase/releases --raw-field";
const FIND = "gh api --silent repos/owner/codebase/releases/tags/v1";
const PUSH = "env HUSKY=0 git push --atomic origin +HEAD:refs/releases/pending";
const STAGED = "git diff --cached --quiet";

describe(TagCodebaseCommand, () => {
  const moduleOptions = {
    mocks: [TagCodebaseService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;
  let errorLines: string[];
  let workspace: string;

  const readNextRelease = vi.fn<SemanticReleaseService["readNextRelease"]>();
  const tryToLand = vi.fn<LandReleaseService["tryToLand"]>();

  /** Runs the command over the scripted processes fake, and lists what ran. */
  const runCommand = async (
    script: Record<string, ScriptedCommand>,
    options?: { dryRun?: boolean },
  ): Promise<string[]> => {
    const { fake, module } = await buildProcessesTestingModule(
      TagCodebaseCommand,
      {
        providers: [
          ReleaseGroupService,
          TagCodebaseService,
          { provide: ConfigService, useValue: new ConfigService() },
          { provide: LandReleaseService, useValue: { tryToLand } },
          { provide: SemanticReleaseService, useValue: { readNextRelease } },
        ],
      },
    );
    const calls = scriptCommands(fake, script);
    const subject = await module.resolve(TagCodebaseCommand);

    await subject.run([], options);

    return calls.map(({ line }) => line);
  };

  beforeEach(() => {
    process.exitCode = undefined;
    errorLines = [];
    readNextRelease.mockReset();
    tryToLand.mockReset();
    workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    writeFileTree(workspace, {
      "CHANGELOG.md": `${CHANGELOG_TITLE}\n\n## 1.0.0\n\n* the start\n`,
      "package.json": '{\n  "name": "codebase",\n  "version": "1.0.0"\n}\n',
    });
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    vi.stubEnv("GITHUB_REPOSITORY", "owner/codebase");
    vi.stubEnv("GITHUB_SHA", "merged");
    vi.spyOn(console, "info").mockReturnValue(undefined);
    vi.spyOn(console, "error").mockImplementation((line: unknown): void => {
      errorLines.push(String(line));
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    process.exitCode = originalExitCode;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      TagCodebaseCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(TagCodebaseCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(TagCodebaseCommand, moduleOptions);
  });

  it("commits the release, tags the merged commit, and releases it", async () => {
    expect.hasAssertions();

    readNextRelease.mockResolvedValue({
      notes: "## 1.1.0\n\n* more\n",
      version: "1.1.0",
    });
    const lines = await runCommand({
      [`${FIND}.1.0`]: failed("Not Found"),
      [STAGED]: failed(),
    });

    expect(lines).toStrictEqual([
      `${FIND}.0.0`,
      ADD,
      STAGED,
      `${COMMIT} codebase 1.1.0\n\nReleased-Commit: merged`,
      "git tag v1.1.0 merged",
      `${PUSH} refs/tags/v1.1.0`,
      `${FIND}.1.0`,
      `${CREATE} tag_name=v1.1.0 --raw-field name=v1.1.0 --raw-field body=## 1.1.0\n\n* more`,
    ]);
    expect(tryToLand).toHaveBeenCalledExactlyOnceWith();
    expect(fs.readFileSync(path.join(workspace, "CHANGELOG.md"), "utf8")).toBe(
      `${CHANGELOG_TITLE}\n\n## 1.1.0\n\n* more\n\n## 1.0.0\n\n* the start\n`,
    );
    expect(fs.readFileSync(path.join(workspace, "package.json"), "utf8")).toBe(
      '{\n  "name": "codebase",\n  "version": "1.1.0"\n}\n',
    );
    expect(process.exitCode).toBe(0);
  });

  it("commits package versions when the codebase has no release", async () => {
    expect.hasAssertions();

    readNextRelease.mockResolvedValue(undefined);
    const lines = await runCommand({
      [`${FIND}.0.0`]: succeeded(),
      [STAGED]: failed(),
    });

    expect(lines).toStrictEqual([
      `${FIND}.0.0`,
      ADD,
      STAGED,
      `${COMMIT} packages\n\nReleased-Commit: merged`,
      PUSH,
    ]);
  });

  it("first makes the GitHub release an earlier run stopped short of", async () => {
    expect.hasAssertions();

    readNextRelease.mockResolvedValue({
      notes: "## 1.1.0\n\n* more\n",
      version: "1.1.0",
    });
    const lines = await runCommand({
      [`${FIND}.0.0`]: failed("Not Found"),
      [`${FIND}.1.0`]: failed("Not Found"),
      [STAGED]: failed(),
    });

    expect(lines.slice(0, 3)).toStrictEqual([
      `${FIND}.0.0`,
      `${CREATE} tag_name=v1.0.0 --raw-field name=v1.0.0 --raw-field body=## 1.0.0\n\n* the start`,
      ADD,
    ]);
    expect(lines.at(-1)).toContain("tag_name=v1.1.0");
  });

  it("makes a GitHub release without notes when the changelog holds none", async () => {
    expect.hasAssertions();

    writeFileTree(workspace, { "CHANGELOG.md": `${CHANGELOG_TITLE}\n` });
    readNextRelease.mockResolvedValue(undefined);
    const lines = await runCommand({
      [`${FIND}.0.0`]: failed("Not Found"),
      [STAGED]: succeeded(),
    });

    expect(lines[1]).toBe(
      `${CREATE} tag_name=v1.0.0 --raw-field name=v1.0.0 --raw-field body=`,
    );
  });

  it("lands what is pending when there is nothing to release", async () => {
    expect.hasAssertions();

    readNextRelease.mockResolvedValue(undefined);
    const lines = await runCommand({ [STAGED]: succeeded() });

    expect(lines).toStrictEqual([`${FIND}.0.0`, ADD, STAGED]);
    expect(tryToLand).toHaveBeenCalledExactlyOnceWith();
  });

  it("only previews on --dry-run", async () => {
    expect.hasAssertions();

    readNextRelease.mockResolvedValue({ notes: "## 1.1.0", version: "1.1.0" });

    await expect(runCommand({}, { dryRun: true })).resolves.toStrictEqual([]);
    expect(tryToLand).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(0);
  });

  it("fails and says why, committing nothing, when the next release cannot be read", async () => {
    expect.hasAssertions();

    readNextRelease.mockRejectedValue(new Error("no tags"));

    await expect(runCommand({})).resolves.toStrictEqual([]);
    expect(errorLines).toStrictEqual(["no tags"]);
    expect(process.exitCode).toBe(1);
  });

  it("fails when the release cannot be pushed", async () => {
    expect.hasAssertions();

    readNextRelease.mockResolvedValue(undefined);
    await runCommand({ [PUSH]: failed("rejected"), [STAGED]: failed() });

    expect(errorLines).toStrictEqual([`❌ ${PUSH} exited 1: rejected`]);
    expect(tryToLand).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });
});
