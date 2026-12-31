import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { writeSourceFiles } from "../../../../../../../testing/source-files";
import { SourceFilesService } from "../../../../../discovery/modules/source-files/source-files.service";

import { SqlService } from "./sql.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

describe(SqlService, () => {
  let service: SqlService;
  let loggerService: DeepMocked<LoggerService>;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(SqlService, {
      providers: [SourceFilesService],
    });

    service = instance;
    loggerService = await module.resolve(LoggerService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SqlService, {
      providers: [SourceFilesService],
    });

    expect(instance).toBeInstanceOf(SqlService);
  });

  it("counts statements and the clauses inside them", () => {
    const { files: sqlFiles, workingDirectory } = writeSourceFiles({
      "schema.sql": [
        "-- Seed the entries",
        "CREATE TABLE entry (id integer);",
        "WITH recent AS (SELECT id FROM entry)",
        "SELECT e.id FROM entry e INNER JOIN recent r ON r.id = e.id;",
        "UPDATE entry SET id = 2;",
        "DELETE FROM entry;",
      ].join("\n"),
    });

    const result = service.analyze({ sqlFiles, workingDirectory });

    expect(result.files).toBe(1);
    expect(result.statements).toBe(4);
    expect(result.creates).toBe(1);
    expect(result.selects).toBe(2);
    expect(result.joins).toBe(1);
    expect(result.commonTableExpressions).toBe(1);
    expect(result.updates).toBe(1);
    expect(result.deletes).toBe(1);
    expect(result.comments).toBe(1);
  });

  it("does not read a keyword inside a comment as a clause", () => {
    const { files: sqlFiles, workingDirectory } = writeSourceFiles({
      "notes.sql": "/* SELECT is explained here */\nSELECT 1;\n",
    });

    const result = service.analyze({ sqlFiles, workingDirectory });

    expect(result.comments).toBe(1);
    expect(result.selects).toBe(1);
  });

  it("counts no statements in a script that is only comments", () => {
    const { files: sqlFiles, workingDirectory } = writeSourceFiles({
      "notes.sql": "-- nothing to run here\n-- still nothing\n",
    });

    const result = service.analyze({ sqlFiles, workingDirectory });

    expect(result.comments).toBe(2);
    expect(result.statements).toBe(0);
  });

  it("skips an unreadable file and warns", () => {
    const result = service.analyze({
      sqlFiles: ["missing.sql"],
      workingDirectory: "/repo",
    });

    expect(result.files).toBe(0);
    expect(loggerService.warn).toHaveBeenCalledWith(
      "🗄️ Skipped SQL analysis",
      undefined,
      expect.objectContaining({ filePath: "missing.sql" }),
    );
  });
});
