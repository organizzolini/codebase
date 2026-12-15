import { RunService } from "@codometer/core";
import { ConfigurationModule as CodometerConfigurationModule } from "@codometer/input";
import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ChangesCommand } from "./changes.command";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { MetricCollection } from "@codometer/output";

const collection: MetricCollection = { failures: [], rows: [] };

/** What the ChangesCommand is built with. */
const DEPENDENCIES = {
  imports: [CodometerConfigurationModule],
  mocks: [RunService],
} satisfies TestingModuleOptions;

describe(ChangesCommand, () => {
  let command: ChangesCommand;
  let logger: LoggerService;
  let runService: RunService;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      ChangesCommand,
      DEPENDENCIES,
    );

    command = instance;
    logger = await module.resolve(LoggerService);
    runService = module.get(RunService);
  });

  beforeEach(() => {
    vi.mocked(runService.collectChanges).mockReturnValue(collection);
    vi.mocked(runService.emitChanges).mockResolvedValue();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ChangesCommand, DEPENDENCIES);

    expect(instance).toBeInstanceOf(ChangesCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ChangesCommand, DEPENDENCIES);
  });

  it.each([
    { flag: "--baseline", parse: "parseBaseline" },
    { flag: "--baseline-url", parse: "parseBaselineUrl" },
    { flag: "--markdown", parse: "parseMarkdown" },
    { flag: "--output", parse: "parseOutput" },
  ] as const)("reads $flag, treating an empty value as absent", ({ parse }) => {
    expect(command[parse]("value")).toBe("value");
    expect(command[parse]("")).toBeUndefined();
    expect(command[parse](undefined)).toBeUndefined();
    // An empty shell variable reaches commander as a valueless flag, which it
    // reports as `true`; rendering that would link to the word "true".
    expect(command[parse](true)).toBeUndefined();
  });

  it("defaults the directory to the process working directory", () => {
    expect(command.parseDirectory("/some/directory")).toBe("/some/directory");
    expect(command.parseDirectory(undefined)).toBe(process.cwd());
  });

  it("hands its options and the working directory to the run", async () => {
    const options = { baseline: ".baseline", output: "section.md" };

    await command.run([], options);

    expect(runService.collectChanges).toHaveBeenCalledExactlyOnceWith(
      options,
      process.cwd(),
    );
    expect(runService.emitChanges).toHaveBeenCalledExactlyOnceWith(
      options,
      collection,
    );
  });

  it("logs how many rows and failures it collected, before it emits them", async () => {
    vi.mocked(runService.collectChanges).mockReturnValue({
      failures: [],
      rows: [createMock<MetricCollection["rows"][number]>()],
    });

    await command.run([], {});

    expect(logger.info).toHaveBeenCalledWith(
      "⏲️ Collected the codometer change report",
      undefined,
      { failures: 0, rows: 1 },
    );
    expect(logger.info).toHaveBeenCalledBefore(
      vi.mocked(runService.emitChanges),
    );
  });
});
