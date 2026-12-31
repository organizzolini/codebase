import { beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { writeSourceFiles } from "../../../../../testing/source-files";

import { SourceFilesService } from "./source-files.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

describe(SourceFilesService, () => {
  let service: SourceFilesService;
  let loggerService: DeepMocked<LoggerService>;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(SourceFilesService);

    service = instance;
    loggerService = await module.resolve(LoggerService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SourceFilesService);

    expect(instance).toBeInstanceOf(SourceFilesService);
  });

  it("hands over each file's text and name, in order", () => {
    const read = vi.fn<(content: string, filePath: string) => void>();

    service.readEach({
      ...writeSourceFiles({ "a.sql": "select 1;", "b.sql": "select 2;" }),
      read,
      skippedMessage: "🗄️ Skipped SQL analysis",
    });

    expect(read.mock.calls).toStrictEqual([
      ["select 1;", "a.sql"],
      ["select 2;", "b.sql"],
    ]);
    expect(loggerService.warn).not.toHaveBeenCalled();
  });

  it("reports a file it cannot read and still reads the rest", () => {
    const { workingDirectory } = writeSourceFiles({ "a.sql": "select 1;" });
    const read = vi.fn<(content: string, filePath: string) => void>();

    service.readEach({
      files: ["missing.sql", "a.sql"],
      read,
      skippedMessage: "🗄️ Skipped SQL analysis",
      workingDirectory,
    });

    expect(read).toHaveBeenCalledExactlyOnceWith("select 1;", "a.sql");
    expect(loggerService.warn).toHaveBeenCalledExactlyOnceWith(
      "🗄️ Skipped SQL analysis",
      undefined,
      {
        filePath: "missing.sql",
        reason: expect.stringContaining("ENOENT") as string,
      },
    );
  });

  it.each<[string, unknown, string]>([
    ["an Error's message", new Error("Unclosed block"), "Unclosed block"],
    ["a thrown value that is not an Error", "not an Error", "not an Error"],
  ])("reports %s when counting a file fails", (_description, error, reason) => {
    service.readEach({
      ...writeSourceFiles({ "a.sql": "" }),
      read: () => {
        throw error;
      },
      skippedMessage: "🗄️ Skipped SQL analysis",
    });

    expect(loggerService.warn).toHaveBeenCalledExactlyOnceWith(
      "🗄️ Skipped SQL analysis",
      undefined,
      { filePath: "a.sql", reason },
    );
  });
});
