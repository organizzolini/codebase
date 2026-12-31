import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { writeSourceFiles } from "../../../../../../../testing/source-files";
import { SourceFilesService } from "../../../../../discovery/modules/source-files/source-files.service";

import { TomlService } from "./toml.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

describe(TomlService, () => {
  let service: TomlService;
  let loggerService: DeepMocked<LoggerService>;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(TomlService, {
      providers: [SourceFilesService],
    });

    service = instance;
    loggerService = await module.resolve(LoggerService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TomlService, {
      providers: [SourceFilesService],
    });

    expect(instance).toBeInstanceOf(TomlService);
  });

  it("counts tables, keys, and arrays", () => {
    const { files: tomlFiles, workingDirectory } = writeSourceFiles({
      "pyproject.toml": [
        "# Project metadata",
        "[project]",
        'name = "codebase"',
        "dependencies = [",
        '  "pydantic",',
        "]",
        "[[tool.uv.index]]",
        'url = "https://pypi.org"',
      ].join("\n"),
    });

    const result = service.analyze({ tomlFiles, workingDirectory });

    expect(result.files).toBe(1);
    expect(result.tables).toBe(1);
    expect(result.arrayTables).toBe(1);
    expect(result.keys).toBe(3);
    expect(result.arrays).toBe(1);
    expect(result.comments).toBe(1);
  });

  it("reads a hash inside a multi-line string as content", () => {
    const { files: tomlFiles, workingDirectory } = writeSourceFiles({
      "docs.toml": [
        'description = """',
        "# not a comment",
        "[not a table]",
        '"""',
        "after = 1",
      ].join("\n"),
    });

    const result = service.analyze({ tomlFiles, workingDirectory });

    expect(result.comments).toBe(0);
    expect(result.tables).toBe(0);
    expect(result.keys).toBe(2);
  });

  it("ignores a line that assigns nothing", () => {
    const { files: tomlFiles, workingDirectory } = writeSourceFiles({
      "sparse.toml": "[table]\n\nbare-word-with-no-assignment\n",
    });

    const result = service.analyze({ tomlFiles, workingDirectory });

    expect(result.tables).toBe(1);
    expect(result.keys).toBe(0);
  });

  it("skips an unreadable file and warns", () => {
    const result = service.analyze({
      tomlFiles: ["missing.toml"],
      workingDirectory: "/repo",
    });

    expect(result.files).toBe(0);
    expect(loggerService.warn).toHaveBeenCalledWith(
      "🧰 Skipped TOML analysis",
      undefined,
      expect.objectContaining({ filePath: "missing.toml" }),
    );
  });
});
