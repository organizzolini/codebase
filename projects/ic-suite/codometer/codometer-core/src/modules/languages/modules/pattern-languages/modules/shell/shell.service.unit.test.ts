import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { writeSourceFiles } from "../../../../../../../testing/source-files";
import { SourceFilesService } from "../../../../../discovery/modules/source-files/source-files.service";

import { ShellService } from "./shell.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

describe(ShellService, () => {
  let service: ShellService;
  let loggerService: DeepMocked<LoggerService>;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(ShellService, {
      providers: [SourceFilesService],
    });

    service = instance;
    loggerService = await module.resolve(LoggerService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ShellService, {
      providers: [SourceFilesService],
    });

    expect(instance).toBeInstanceOf(ShellService);
  });

  it("counts functions, variables, and control flow", () => {
    const { files: shellFiles, workingDirectory } = writeSourceFiles({
      "setup.sh": [
        "#!/usr/bin/env bash",
        "# Sets the workspace up",
        "set -euo pipefail",
        "export TARGET=main",
        "readonly RETRIES=3",
        "install_dependencies() {",
        "  for attempt in 1 2 3; do",
        "    if pnpm install | tee install.log; then",
        "      return 0",
        "    fi",
        "  done",
        "}",
      ].join("\n"),
    });

    const result = service.analyze({ shellFiles, workingDirectory });

    expect(result.files).toBe(1);
    expect(result.shebangs).toBe(1);
    expect(result.comments).toBe(1);
    expect(result.functions).toBe(1);
    expect(result.exports).toBe(1);
    expect(result.variables).toBe(1);
    expect(result.loops).toBe(1);
    expect(result.conditionals).toBe(1);
    expect(result.pipelines).toBe(1);
  });

  it("reads a logical or as one expression rather than two pipelines", () => {
    const { files: shellFiles, workingDirectory } = writeSourceFiles({
      "guard.sh": "command -v uv || echo missing\n",
    });

    const result = service.analyze({ shellFiles, workingDirectory });

    expect(result.pipelines).toBe(0);
  });

  it("recognizes the function keyword form and a case statement", () => {
    const { files: shellFiles, workingDirectory } = writeSourceFiles({
      "dispatch.sh": [
        "function dispatch {",
        "  case $1 in",
        "    start) echo starting ;;",
        "  esac",
        "}",
        "declare -x DISPATCH_MODE=fast",
      ].join("\n"),
    });

    const result = service.analyze({ shellFiles, workingDirectory });

    expect(result.functions).toBe(1);
    expect(result.conditionals).toBe(1);
    expect(result.exports).toBe(1);
  });

  it("skips an unreadable file and warns", () => {
    const result = service.analyze({
      shellFiles: ["missing.sh"],
      workingDirectory: "/repo",
    });

    expect(result.files).toBe(0);
    expect(loggerService.warn).toHaveBeenCalledWith(
      "🐚 Skipped shell analysis",
      undefined,
      expect.objectContaining({ filePath: "missing.sh" }),
    );
  });
});
