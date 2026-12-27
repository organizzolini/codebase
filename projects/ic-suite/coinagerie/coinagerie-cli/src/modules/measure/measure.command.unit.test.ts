import { RunService } from "@coinagerie/core";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode, captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeasureCommand } from "./measure.command";

import type { MeasureCommandOptions } from "./measure.types";
import type { CapturedOutput } from "@codebase/testing";
import type {
  BuiltTestingModule,
  TestingModuleOptions,
} from "@codebase/testing/nestjs";
import type { MeasureResult } from "@coinagerie/core";

const measureDirectory = vi.fn<RunService["measureDirectory"]>();
const measureDirectories = vi.fn<RunService["measureDirectories"]>();

/** What the MeasureCommand is built with. */
const DEPENDENCIES = {
  providers: [
    { provide: RunService, useValue: { measureDirectories, measureDirectory } },
  ],
} satisfies TestingModuleOptions;

/** The flag a run over several directories names. */
const PROJECT = { projectConfigurationPath: "coinagerie.config.ts" };

/** A run that passed with nothing to say. */
const PASSED: MeasureResult = {
  entries: [],
  failed: false,
  printed: undefined,
};

describe(MeasureCommand, () => {
  let command: MeasureCommand;
  let logger: BuiltTestingModule<MeasureCommand>["logger"];
  let output: CapturedOutput;
  let readExitCode: () => typeof process.exitCode;

  beforeAll(async () => {
    ({ instance: command, logger } = await buildTestingModule(
      MeasureCommand,
      DEPENDENCIES,
    ));
  });

  beforeEach(() => {
    measureDirectories.mockReset();
    measureDirectory.mockReset();
    logger.error.mockClear();
    readExitCode = captureExitCode();
    output = captureOutput();
  });

  /** The reason the command line was refused for. */
  function expectRejection(reason: string): void {
    expect(measureDirectories).not.toHaveBeenCalled();
    expect(measureDirectory).not.toHaveBeenCalled();
    expect(output.stdout()).toBe("");
    expect(readExitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🪙 Rejected the command line",
      undefined,
      { reason },
    );
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeasureCommand, DEPENDENCIES);

    expect(instance).toBeInstanceOf(MeasureCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(MeasureCommand, DEPENDENCIES);
  });

  it("reads its flags", () => {
    expect(command.parseCheck()).toBe(true);
    expect(command.parseWrite()).toBe(true);
    expect(command.parseConfig("custom.config.ts")).toBe("custom.config.ts");
    expect(command.parseDescription("Words.")).toBe("Words.");
    expect(command.parseFormat("json")).toBe("json");
    expect(command.parseOutputJson("a.json")).toBe("a.json");
    expect(command.parseOutputMarkdown("A.md")).toBe("A.md");
    expect(command.parseProjectConfigurationPath("a/b.ts")).toBe("a/b.ts");
  });

  it.each<[string, (value: string, previous?: string[]) => string[]]>([
    ["--include", (value, previous) => command.parseInclude(value, previous)],
    [
      "--exclude-paths",
      (value, previous) => command.parseExcludePaths(value, previous),
    ],
  ])("collects every occurrence of %s", (_flag, parse) => {
    expect(parse("b", parse("a"))).toStrictEqual(["a", "b"]);
  });

  it("measures the working directory when no directory is named", async () => {
    measureDirectory.mockResolvedValue({
      entries: [
        { context: { path: "A.md" }, level: "info", message: "🪙 Wrote it" },
      ],
      failed: false,
      printed: "- **a**:\n",
    });

    await command.run([], { config: "coinagerie.config.ts" });

    expect(measureDirectory).toHaveBeenCalledExactlyOnceWith(
      { config: "coinagerie.config.ts" },
      process.cwd(),
    );
    expect(measureDirectories).not.toHaveBeenCalled();
    expect(output.stdout()).toBe("- **a**:\n");
    expect(logger.info).toHaveBeenCalledWith("🪙 Wrote it", undefined, {
      path: "A.md",
    });
    expect(readExitCode()).toBeUndefined();
  });

  it("prints nothing and fails the exit code when the run failed", async () => {
    measureDirectory.mockResolvedValue({
      entries: [{ context: { reason: "x" }, level: "error", message: "🪙 No" }],
      failed: true,
      printed: undefined,
    });

    await command.run([]);

    expect(measureDirectory).toHaveBeenCalledExactlyOnceWith({}, process.cwd());
    expect(output.stdout()).toBe("");
    expect(logger.error).toHaveBeenCalledExactlyOnceWith("🪙 No", undefined, {
      reason: "x",
    });
    expect(readExitCode()).toBe(1);
  });

  it("prints one verdict per directory named, in the order given", async () => {
    const verdicts = [
      { directory: "packages/a", ok: true, report: "" },
      { directory: "packages/b", ok: false, report: "missing: argv" },
    ];
    measureDirectories.mockResolvedValue(verdicts);

    await command.run(["packages/a", "packages/b"], PROJECT);

    expect(measureDirectories).toHaveBeenCalledExactlyOnceWith({
      directories: ["packages/a", "packages/b"],
      mode: "check",
      projectConfigurationPath: "coinagerie.config.ts",
      workspaceRoot: process.cwd(),
    });
    expect(measureDirectory).not.toHaveBeenCalled();
    expect(JSON.parse(output.stdout())).toStrictEqual(verdicts);
    expect(readExitCode()).toBe(1);
  });

  it("passes when every directory did, and writes when told to", async () => {
    measureDirectories.mockResolvedValue([
      { directory: "a", ok: true, report: "" },
    ]);
    measureDirectory.mockResolvedValue(PASSED);

    await command.run(["a"], { ...PROJECT, write: true });

    expect(measureDirectories.mock.calls.at(0)?.at(0)).toMatchObject({
      mode: "write",
    });
    expect(readExitCode()).toBe(0);
  });

  it("refuses directories without --project-configuration-path, never assuming a file", async () => {
    expect.hasAssertions();

    await command.run(["packages/a"]);

    expectRejection(
      expect.stringContaining(
        "--project-configuration-path is required",
      ) as string,
    );
  });

  it("refuses --project-configuration-path without a directory", async () => {
    expect.hasAssertions();

    await command.run([], PROJECT);

    expectRejection(
      "--project-configuration-path is for the directories measured, and none is named",
    );
  });

  it.each<[string, MeasureCommandOptions]>([
    ["--config", { config: "a.ts" }],
    ["--description", { description: "Words." }],
    ["--exclude-paths", { excludePaths: ["a"] }],
    ["--format", { format: "json" }],
    ["--include", { include: ["a"] }],
    ["--output-json", { outputJson: "a.json" }],
    ["--output-markdown", { outputMarkdown: "A.md" }],
  ])("refuses %s beside directories", async (flag, options) => {
    expect.hasAssertions();

    await command.run(["a"], { ...PROJECT, ...options });

    expectRejection(
      `${flag} is for the working directory, so it cannot be combined with directories`,
    );
  });

  it("refuses --check beside --write over directories", async () => {
    expect.hasAssertions();

    await command.run(["a"], { ...PROJECT, check: true, write: true });

    expectRejection("--check and --write cannot be combined");
  });
});
