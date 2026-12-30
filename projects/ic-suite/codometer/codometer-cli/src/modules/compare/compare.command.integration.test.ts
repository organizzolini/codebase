import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { Test } from "@nestjs/testing";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import {
  captureOutput,
  createTemporaryDirectory,
  loadTypescriptInChildren,
  writeFileTree,
} from "@codebase/testing";

import { CodometerCliModule } from "../../codometer-cli.module";

import { CompareCommand } from "./compare.command";

import type { CompareRunOptions } from "@codometer/core";

/** The top configuration, which declares one change type. */
const CONFIGURATION = JSON.stringify({
  changes: {
    projects: {
      configuration: "codometer.config.json",
      marker: "**/project.json",
    },
    types: [
      {
        emoji: "🧱",
        files: "**/*.module.ts",
        label: "module",
        name: { from: "file", trimSuffix: ".module.ts" },
        plural: "modules",
      },
    ],
  },
  format: "markdown",
});

/** A repository on a branch off `main`, with one module committed on it and another not. */
function createBranch(): string {
  const root = createTemporaryDirectory("codometer-compare");
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
  );
  const git = (...args: string[]): void => {
    execFileSync("git", ["-C", root, ...args], {
      env: environment,
      stdio: "pipe",
    });
  };
  const commit = (message: string): void => {
    git("add", "--all");
    git("commit", "--message", message);
  };

  git("init", "--initial-branch", "main");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.com");
  git("config", "commit.gpgsign", "false");
  writeFileTree(root, {
    "codometer.config.json": CONFIGURATION,
    "packages/logging/project.json": "{}",
    "plain.config.json": '{ "format": "markdown" }',
  });
  commit("main");
  git("switch", "--create", "branch");
  writeFileTree(root, { "first.module.ts": "export const first = 1;\n" });
  commit("branch");
  writeFileSync(path.join(root, "second.module.ts"), "export const two = 2;\n");

  return root;
}

/** Runs the real command, and returns what it printed and logged, and how it exited. */
async function runCompare(
  options: CompareRunOptions,
): Promise<{ errors: unknown[][]; exitCode: unknown; stdout: string }> {
  const logged = vi.spyOn(LoggerService.prototype, "error");
  const output = captureOutput();
  const module = await Test.createTestingModule({
    imports: [CodometerCliModule],
  }).compile();

  process.exitCode = 0;
  await module.get(CompareCommand, { strict: false }).run([], options);

  const { exitCode } = process;

  process.exitCode = 0;

  const errors = [...logged.mock.calls];

  logged.mockRestore();

  return { errors, exitCode, stdout: output.stdout() };
}

// Each run starts a process for each side, which loads its TypeScript from source.
describe("compare command over a real branch", { timeout: 30_000 }, () => {
  // The side processes start from source, in test repositories that resolve no package.
  beforeEach(() => {
    loadTypescriptInChildren(
      path.resolve(import.meta.dirname, "../../../configuration/tsconfig.json"),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Stands the process in a new branch. */
  function enterBranch(): string {
    const root = createBranch();

    vi.spyOn(process, "cwd").mockReturnValue(root);

    return root;
  }

  it("prints the table, with no bundle sizes when nothing is built", async () => {
    const root = enterBranch();

    const { exitCode, stdout } = await runCompare({
      base: "main",
      config: path.join(root, "codometer.config.json"),
    });

    expect(exitCode).toBe(0);
    expect(stdout).toContain("| Change | Type | What | Where |");
    expect(stdout).toContain("`first`");
    expect(stdout).toContain("`second`");
    expect(stdout).not.toContain("Bundle size");
  });

  it("compares with main without --base, measuring both sides", async () => {
    const root = enterBranch();

    const { errors, exitCode, stdout } = await runCompare({
      config: path.join(root, "codometer.config.json"),
    });

    expect(errors).toStrictEqual([]);
    expect(exitCode).toBe(0);
    expect(stdout).toContain("`first`");
    expect(stdout).toContain("All metrics");
    expect(stdout).not.toContain("Problems");
  });

  it("leaves the working tree out when given --head", async () => {
    const root = enterBranch();

    const { stdout } = await runCompare({
      base: "main",
      config: path.join(root, "codometer.config.json"),
      head: "HEAD",
    });

    expect(stdout).toContain("`first`");
    expect(stdout).not.toContain("`second`");
  });

  it("compares in --directory, reading --config from where it runs", async () => {
    const root = createBranch();

    const { exitCode, stdout } = await runCompare({
      base: "main",
      config: path.relative(
        process.cwd(),
        path.join(root, "codometer.config.json"),
      ),
      directory: root,
    });

    expect(exitCode).toBe(0);
    expect(stdout).toContain("`first`");
  });

  /** The section a run writes, linked to a pull request. */
  async function readSection(maximumCharacters?: string): Promise<string> {
    const root = enterBranch();
    const output = path.join(root, "section.md");

    await runCompare({
      base: "main",
      config: path.join(root, "codometer.config.json"),
      maximumCharacters,
      output,
      pullRequestUrl: "https://example.com/pull/1",
    });

    return readFileSync(output, "utf8").trimEnd();
  }

  it("links names to the pull request", async () => {
    await expect(readSection()).resolves.toContain(
      "https://example.com/pull/1",
    );
  });

  it("keeps the whole section, markers included, within --maximum-characters", async () => {
    // Room for the table, not for the fold of all metrics.
    const section = await readSection("1000");

    expect(section.length).toBeLessThanOrEqual(1000);
    expect(section).toContain("All metrics are left out");
    expect(section).toContain("`first`");
  });

  /** The one line a refused run logs, carrying no stack trace. */
  function refusal(reason: unknown): unknown[][] {
    return [["📊 Failed to compare the branch", undefined, { reason }]];
  }

  it("refuses a configuration with no changes", async () => {
    const root = enterBranch();

    const { errors, exitCode, stdout } = await runCompare({
      base: "main",
      config: path.join(root, "plain.config.json"),
    });

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual(
      refusal(expect.stringContaining("declares no `changes`") as unknown),
    );
    expect(stdout).toBe("");
  });

  it.each(["nowhere", "--all"])("refuses --base %s", async (base) => {
    const root = enterBranch();

    const { errors, exitCode } = await runCompare({
      base,
      config: path.join(root, "codometer.config.json"),
    });

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual(
      refusal(
        expect.stringContaining(
          "names no commit of this repository",
        ) as unknown,
      ),
    );
  });

  it("refuses a folder outside a repository in one sentence", async () => {
    const root = createTemporaryDirectory("codometer-no-repository");

    writeFileTree(root, { "codometer.config.json": CONFIGURATION });
    vi.spyOn(process, "cwd").mockReturnValue(root);

    const { errors, exitCode } = await runCompare({
      base: "main",
      config: path.join(root, "codometer.config.json"),
    });

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual(
      refusal(`${process.cwd()} is not inside a git repository.`),
    );
  });

  it.each([
    {
      options: { base: "main" },
      reason:
        "--config is required, naming the configuration that declares `changes`.",
    },
  ])("refuses $options, printing nothing", async ({ options, reason }) => {
    enterBranch();

    const { errors, exitCode, stdout } = await runCompare(options);

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual(refusal(reason));
    expect(stdout).toBe("");
  });
});
