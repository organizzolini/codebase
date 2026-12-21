import { RunService } from "@codependix/core";
import { ConfigurationService } from "@codependix/input";
import { ReportingService } from "@codependix/output";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode, captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PathCommand } from "./path.command";

import type { LoggerService } from "@codebase/observability";

describe(PathCommand, () => {
  let readExitCode: () => typeof process.exitCode;
  let command: PathCommand;
  let configurationService: ConfigurationService;
  let loggerService: LoggerService;
  let reportingService: ReportingService;
  let runService: RunService;

  beforeEach(() => {
    configurationService = createMock<ConfigurationService>();
    loggerService = createMock<LoggerService>();
    reportingService = createMock<ReportingService>();
    runService = createMock<RunService>();
    command = new PathCommand(
      configurationService,
      loggerService,
      reportingService,
      runService,
    );

    readExitCode = captureExitCode();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PathCommand, {
      mocks: [ConfigurationService, ReportingService, RunService],
    });

    expect(instance).toBeInstanceOf(PathCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PathCommand, {
      mocks: [ConfigurationService, ReportingService, RunService],
    });
  });

  describe("parsing options", () => {
    it("parses config option", () => {
      vi.mocked(configurationService.parseOptionalOption).mockReturnValue(
        "custom.config.ts",
      );

      expect(command.parseConfig("custom.config.ts")).toBe("custom.config.ts");
    });

    it("parses directory option", () => {
      vi.mocked(configurationService.parsePathOption).mockReturnValue(
        "/custom/dir",
      );

      expect(command.parseDirectory("/custom/dir")).toBe("/custom/dir");
    });

    it("parses exclude and include options", () => {
      vi.mocked(configurationService.parseCommaDelimitedOption).mockReturnValue(
        ["a", "b"],
      );

      expect(command.parseExclude("a,b")).toStrictEqual(["a", "b"]);
      expect(command.parseInclude("a,b")).toStrictEqual(["a", "b"]);
    });

    it("parses toggle flags", () => {
      expect(command.parseFileImports()).toBe(true);
      expect(command.parseNoFileImports()).toBe(false);
      expect(command.parseNestjsModules()).toBe(true);
      expect(command.parseNoNestjsModules()).toBe(false);
      expect(command.parseNxProjects()).toBe(true);
      expect(command.parseNoNxProjects()).toBe(false);
    });

    it("parses format, projects, and tags options", () => {
      vi.mocked(configurationService.parseOptionalOption).mockImplementation(
        (value) => value,
      );

      expect(command.parseFormat("json")).toBe("json");
      expect(command.parseProjects("proj-*")).toBe("proj-*");
      expect(command.parseTags("tag-a")).toBe("tag-a");
    });
  });

  describe("run", () => {
    it("logs every rejection and fails", async () => {
      vi.mocked(runService.findPath).mockResolvedValue({
        content: undefined,
        rejection: {
          kind: "command-line",
          reasons: ["first reason", "second reason"],
        },
      });

      await command.run(["only-one"]);

      expect(reportingService.reportRejection).toHaveBeenCalledWith({
        kind: "command-line",
        reasons: ["first reason", "second reason"],
      });
    });

    it("reports a configuration rejection the same way", async () => {
      const rejection = {
        kind: "configuration",
        reasons: ["Configuration file not found: missing.config.ts"],
      } as const;

      vi.mocked(runService.findPath).mockResolvedValue({
        content: undefined,
        rejection,
      });

      await command.run(["app", "lib"], { config: "missing.config.ts" });

      expect(reportingService.reportRejection).toHaveBeenCalledWith(rejection);
    });

    it("runs the service for the working directory and prints the report", async () => {
      const output = captureOutput();

      vi.mocked(runService.findPath).mockResolvedValue({
        content: "`app` → `lib`",
        rejection: undefined,
      });

      await command.run(["app", "lib"], { format: "markdown" });

      expect(runService.findPath).toHaveBeenCalledExactlyOnceWith(
        ["app", "lib"],
        { format: "markdown" },
        process.cwd(),
      );
      expect(output.stdout()).toBe("`app` → `lib`\n");
      expect(readExitCode() ?? 0).toBe(0);
    });

    it("hands what the run threw to reportingService.reportFailure", async () => {
      const error = new Error("Failed query");

      vi.mocked(runService.findPath).mockRejectedValue(error);

      await command.run(["app", "lib"]);

      expect(reportingService.reportFailure).toHaveBeenCalledWith(error);
    });
  });
});
