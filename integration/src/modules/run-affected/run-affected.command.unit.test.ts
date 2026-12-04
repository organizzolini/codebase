import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { createProcessesFake } from "@codebase/processes/testing";
import { failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptLines } from "../../../testing/mocks";

import { RunAffectedCommand } from "./run-affected.command";
import { RunAffectedService } from "./run-affected.service";

import type { ExecutionResult } from "@codebase/processes";

type ProcessesFake = ReturnType<typeof createProcessesFake>;

/** The arguments of every pnpm call, one line each: what streams to the console. */
const streamedLines = (fake: ProcessesFake): string[] =>
  fake.commands
    .filter((line) => line.startsWith("pnpm "))
    .map((line) => line.slice("pnpm ".length));

const MERGE_BASE = "git merge-base base head";
const DIFF = "git diff --name-only --no-renames --relative abc1234 head";
const AFFECTED = "exec nx affected --base=base --head=head --target=";
const RUN = `pnpm ${AFFECTED}test-code`;
const TEMPLATE =
  "configuration/ic-suite/conformetry-templates/service/src/main.ts";

/** A script whose diff lists these files, one per line. */
const changing = (
  ...files: string[]
): Record<string, Partial<ExecutionResult>> => ({
  [DIFF]: succeeded(files.map((file) => `${file}\n`).join("")),
  [MERGE_BASE]: succeeded("abc1234\n"),
});

describe(RunAffectedCommand, () => {
  const moduleOptions = { mocks: [RunAffectedService] };
  const originalExitCode = process.exitCode;
  let reportLines: string[];

  /** Runs the command over the real service and the scripted processes fake. */
  const runCommand = async (
    fake: ProcessesFake,
    environment: Record<string, string>,
  ): Promise<void> => {
    vi.unstubAllEnvs();
    for (const name of [
      "ARGUMENTS",
      "INCLUDE_TEMPLATES",
      "NX_BASE",
      "NX_HEAD",
      "TARGET",
    ]) {
      vi.stubEnv(name, undefined);
    }
    for (const [name, value] of Object.entries(environment)) {
      vi.stubEnv(name, value);
    }

    const { module } = await buildTestingModule(RunAffectedCommand, {
      providers: [
        RunAffectedService,
        { provide: ConfigService, useValue: new ConfigService() },
        ...fake.providers,
      ],
    });

    const subject = await module.resolve(RunAffectedCommand);

    await subject.run();
  };

  const base = { NX_BASE: "base", NX_HEAD: "head", TARGET: "test-code" };

  beforeEach(() => {
    process.exitCode = undefined;
    reportLines = [];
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
      RunAffectedCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(RunAffectedCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(RunAffectedCommand, moduleOptions);
  });

  describe("missing inputs", () => {
    it.each([
      [{ NX_BASE: "base", NX_HEAD: "head" }, "TARGET is unset"],
      [{ ...base, TARGET: "" }, "TARGET is unset"],
      [{ ...base, NX_BASE: "" }, "NX_BASE and NX_HEAD are unset"],
      [{ TARGET: "test-code" }, "NX_BASE and NX_HEAD are unset"],
    ])("fails for %j", async (environment, message) => {
      expect.hasAssertions();

      const fake = createProcessesFake();

      await runCommand(fake, environment);

      expect(process.exitCode).toBe(1);
      expect(reportLines.join("\n")).toContain(message);
      expect(fake.commands).toStrictEqual([]);
    });
  });

  describe("without templates", () => {
    it("hands Nx the revisions and the extra flags, and lists no change set", async () => {
      expect.hasAssertions();

      const fake = createProcessesFake();

      await runCommand(fake, {
        ...base,
        ARGUMENTS: "--configuration=check  --parallel=4",
      });

      expect(fake.commands).toStrictEqual([
        `pnpm ${AFFECTED}test-code --configuration=check --parallel=4`,
      ]);
      expect(process.exitCode).toBe(0);
    });

    it("leaves a changed template alone without INCLUDE_TEMPLATES", async () => {
      expect.hasAssertions();

      const fake = createProcessesFake();

      scriptLines(fake, changing(TEMPLATE));
      await runCommand(fake, base);

      expect(fake.commands).toStrictEqual([RUN]);
    });

    it("streams Nx to the console and captures what git prints", async () => {
      expect.hasAssertions();

      const fake = createProcessesFake();
      const execute = vi.spyOn(fake.execution, "execute");

      scriptLines(fake, changing(TEMPLATE));
      await runCommand(fake, { ...base, INCLUDE_TEMPLATES: "true" });

      expect(execute.mock.calls).toStrictEqual([
        [["git", "merge-base", "base", "head"], undefined],
        [
          [
            "git",
            "diff",
            "--name-only",
            "--no-renames",
            "--relative",
            "abc1234",
            "head",
          ],
          undefined,
        ],
        [
          [
            "pnpm",
            "exec",
            "nx",
            "affected",
            "--base=base",
            "--head=head",
            "--target=test-code",
          ],
          { output: "inherit" },
        ],
        [
          [
            "pnpm",
            "exec",
            "nx",
            "affected",
            "--files=configuration/ic-suite/conformetry.config.ts",
            "--target=test-code",
          ],
          { output: "inherit" },
        ],
      ]);
    });

    it("exits with the code Nx ends with", async () => {
      expect.hasAssertions();

      const fake = createProcessesFake();

      scriptLines(fake, { [RUN]: { status: 3 } });
      await runCommand(fake, base);

      expect(process.exitCode).toBe(3);
    });
  });

  describe("with INCLUDE_TEMPLATES", () => {
    const withTemplates = { ...base, INCLUDE_TEMPLATES: "true" };

    it("runs once more over the conformetry config when a template changed", async () => {
      expect.hasAssertions();

      const fake = createProcessesFake();

      scriptLines(fake, changing("projects/a/a.ts", TEMPLATE));
      await runCommand(fake, withTemplates);

      expect(streamedLines(fake)).toStrictEqual([
        `${AFFECTED}test-code`,
        "exec nx affected --files=configuration/ic-suite/conformetry.config.ts --target=test-code",
      ]);
      expect(reportLines.join("\n")).toContain(TEMPLATE);
    });

    it("runs once when no template changed", async () => {
      expect.hasAssertions();

      const fake = createProcessesFake();

      scriptLines(fake, changing("projects/a/a.ts"));
      await runCommand(fake, withTemplates);

      expect(streamedLines(fake)).toStrictEqual([`${AFFECTED}test-code`]);
      expect(reportLines).toStrictEqual([]);
    });

    it("uses the base itself when there is no merge base", async () => {
      expect.hasAssertions();

      const fake = createProcessesFake();

      scriptLines(fake, {
        "git diff --name-only --no-renames --relative base head":
          succeeded("projects/a/a.ts\n"),
        [MERGE_BASE]: failed("fatal: no merge base"),
      });

      await runCommand(fake, withTemplates);

      expect(streamedLines(fake)).toStrictEqual([`${AFFECTED}test-code`]);
    });

    it("skips the second run when the first fails", async () => {
      expect.hasAssertions();

      const fake = createProcessesFake();

      scriptLines(fake, { ...changing(TEMPLATE), [RUN]: { status: 2 } });
      await runCommand(fake, withTemplates);

      expect(streamedLines(fake)).toStrictEqual([`${AFFECTED}test-code`]);
      expect(process.exitCode).toBe(2);
    });

    it("fails with git's exit code when the diff cannot be listed", async () => {
      expect.hasAssertions();

      const fake = createProcessesFake();

      scriptLines(fake, {
        [DIFF]: failed("fatal: bad revision", 128),
        [MERGE_BASE]: succeeded("abc1234\n"),
      });
      await runCommand(fake, withTemplates);

      expect(process.exitCode).toBe(128);
      expect(reportLines.join("\n")).toContain("fatal: bad revision");
      expect(streamedLines(fake)).toStrictEqual([]);
    });
  });
});
