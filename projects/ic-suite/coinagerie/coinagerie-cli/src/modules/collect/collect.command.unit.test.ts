import { RunService } from "@coinagerie/core";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode, captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CollectCommand } from "./collect.command";

import type {
  BuiltTestingModule,
  TestingModuleOptions,
} from "@codebase/testing/nestjs";
import type { CollectResult } from "@coinagerie/core";

const collect = vi.fn<RunService["collect"]>();

/** What the CollectCommand is built with. */
const DEPENDENCIES = {
  providers: [{ provide: RunService, useValue: { collect } }],
} satisfies TestingModuleOptions;

describe(CollectCommand, () => {
  let command: CollectCommand;
  let logger: BuiltTestingModule<CollectCommand>["logger"];
  let readExitCode: () => typeof process.exitCode;

  beforeAll(async () => {
    ({ instance: command, logger } = await buildTestingModule(
      CollectCommand,
      DEPENDENCIES,
    ));
  });

  beforeEach(() => {
    collect.mockReset();
    readExitCode = captureExitCode();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CollectCommand, DEPENDENCIES);

    expect(instance).toBeInstanceOf(CollectCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(CollectCommand, DEPENDENCIES);
  });

  it("reads its flags", () => {
    expect(command.parseCheck()).toBe(true);
    expect(command.parseWrite()).toBe(true);
    expect(command.parseConfig("custom.config.ts")).toBe("custom.config.ts");
    expect(command.parseDescription("Words.")).toBe("Words.");
    expect(command.parseFormat("json")).toBe("json");
    expect(command.parseOutputJson("a.json")).toBe("a.json");
    expect(command.parseOutputMarkdown("A.md")).toBe("A.md");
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

  it("hands the flags and the working directory to the run, printing what it returns", async () => {
    expect.hasAssertions();

    const output = captureOutput();
    const result: CollectResult = {
      entries: [
        { context: { path: "A.md" }, level: "info", message: "🪙 Wrote it" },
      ],
      failed: false,
      printed: "- **a**:\n",
    };

    collect.mockResolvedValue(result);
    await command.run([], { config: "coinagerie.config.ts" });

    expect(collect).toHaveBeenCalledWith(
      { config: "coinagerie.config.ts" },
      process.cwd(),
    );
    expect(output.stdout()).toBe("- **a**:\n");
    expect(logger.info).toHaveBeenCalledWith("🪙 Wrote it", undefined, {
      path: "A.md",
    });
    expect(readExitCode()).toBeUndefined();
  });

  it("prints nothing and fails the exit code when the run failed", async () => {
    expect.hasAssertions();

    const output = captureOutput();

    collect.mockResolvedValue({
      entries: [{ context: { reason: "x" }, level: "error", message: "🪙 No" }],
      failed: true,
      printed: undefined,
    });
    await command.run([]);

    expect(collect).toHaveBeenCalledWith({}, process.cwd());
    expect(output.stdout()).toBe("");
    expect(logger.error).toHaveBeenCalledWith("🪙 No", undefined, {
      reason: "x",
    });
    expect(readExitCode()).toBe(1);
  });
});
