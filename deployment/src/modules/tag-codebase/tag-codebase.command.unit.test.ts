import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { createTemporaryDirectory, failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptCommands, TEMPORARY_ROOT } from "../../../testing/mocks";
import { MainTipService } from "../main-tip/main-tip.service";

import { SemanticReleaseService } from "./modules/semantic-release/semantic-release.service";
import { TagCodebaseCommand } from "./tag-codebase.command";
import { TagCodebaseService } from "./tag-codebase.service";

import type { ScriptedCommand } from "../../../testing/mocks";

/** Answers every git call a step-aside check and its report make. */
const gitScript = (
  tips: readonly string[],
): Record<string, ScriptedCommand> => ({
  "git fetch --quiet origin main": succeeded(),
  "git ls-remote origin refs/heads/gh-readonly-queue/main/*": succeeded(),
  "git rev-parse --short base": succeeded("base\n"),
  "git rev-parse --short FETCH_HEAD": succeeded("newer\n"),
  "git rev-parse FETCH_HEAD": tips.map((tip) => succeeded(`${tip}\n`)),
  "git rev-parse HEAD": succeeded("base\n"),
});

describe(TagCodebaseCommand, () => {
  const moduleOptions = {
    mocks: [TagCodebaseService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;
  let environmentFile: string;
  let reportLines: string[];

  const release = vi.fn<SemanticReleaseService["release"]>();

  /** Runs the command over the scripted processes fake. */
  const runCommand = async (
    script: Record<string, ScriptedCommand>,
    options?: { dryRun?: boolean },
  ): Promise<void> => {
    const { fake, module } = await buildProcessesTestingModule(
      TagCodebaseCommand,
      {
        providers: [
          MainTipService,
          TagCodebaseService,
          { provide: ConfigService, useValue: new ConfigService() },
          { provide: SemanticReleaseService, useValue: { release } },
        ],
      },
    );

    scriptCommands(fake, script);

    const subject = await module.resolve(TagCodebaseCommand);

    await subject.run([], options);
  };

  beforeEach(() => {
    process.exitCode = undefined;
    release.mockReset();
    release.mockResolvedValue(true);
    reportLines = [];
    environmentFile = path.join(
      createTemporaryDirectory("workspace", TEMPORARY_ROOT),
      "github-env",
    );
    fs.writeFileSync(environmentFile, "");
    vi.stubEnv("GITHUB_ENV", environmentFile);
    vi.spyOn(console, "info").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
    vi.spyOn(console, "error").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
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

  it("runs semantic-release while main has not moved", async () => {
    expect.hasAssertions();

    await runCommand(gitScript(["base"]));

    expect(release).toHaveBeenCalledExactlyOnceWith();
    expect(fs.readFileSync(environmentFile, "utf8")).toBe("");
    expect(process.exitCode).toBe(0);
  });

  it("steps aside before semantic-release when main has moved", async () => {
    expect.hasAssertions();

    await runCommand(gitScript(["newer"]));

    expect(release).not.toHaveBeenCalled();
    expect(fs.readFileSync(environmentFile, "utf8")).toBe(
      "RELEASE_SUPERSEDED=true\n",
    );
    expect(reportLines).toStrictEqual([
      "⏭️ main moved from base to newer during this run, whose release the newer run makes instead",
    ]);
    expect(process.exitCode).toBe(0);
  });

  it("steps aside when a queued group merges before the release", async () => {
    expect.hasAssertions();

    await runCommand({
      ...gitScript(["newer"]),
      "git ls-remote origin refs/heads/gh-readonly-queue/main/*": succeeded(
        "fa03e72\trefs/heads/gh-readonly-queue/main/pr-1-base\n",
      ),
    });

    expect(release).not.toHaveBeenCalled();
    expect(fs.readFileSync(environmentFile, "utf8")).toBe(
      "RELEASE_SUPERSEDED=true\n",
    );
  });

  it("steps aside after a failed release when main moved meanwhile", async () => {
    expect.hasAssertions();

    release.mockResolvedValue(false);

    await runCommand(gitScript(["base", "newer"]));

    expect(release).toHaveBeenCalledExactlyOnceWith();
    expect(fs.readFileSync(environmentFile, "utf8")).toBe(
      "RELEASE_SUPERSEDED=true\n",
    );
    expect(process.exitCode).toBe(0);
  });

  it("fails when semantic-release fails and main has not moved", async () => {
    expect.hasAssertions();

    release.mockResolvedValue(false);

    await runCommand(gitScript(["base"]));

    expect(fs.readFileSync(environmentFile, "utf8")).toBe("");
    expect(process.exitCode).toBe(1);
  });

  it("previews the release on --dry-run without looking at main", async () => {
    expect.hasAssertions();

    await runCommand({}, { dryRun: true });

    expect(release).toHaveBeenCalledExactlyOnceWith({ dryRun: true });
    expect(fs.readFileSync(environmentFile, "utf8")).toBe("");
    expect(process.exitCode).toBe(0);
  });

  it("fails a --dry-run preview that does not finish", async () => {
    expect.hasAssertions();

    release.mockResolvedValue(false);

    await runCommand({}, { dryRun: true });

    expect(process.exitCode).toBe(1);
  });

  it("fails and says why when the checkout has no HEAD", async () => {
    expect.hasAssertions();

    await runCommand({
      "git rev-parse HEAD": failed("bad revision", 128),
    });

    expect(reportLines).toStrictEqual([
      "❌ git rev-parse HEAD exited 128: bad revision",
    ]);
    expect(process.exitCode).toBe(1);
  });
});
