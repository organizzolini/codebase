import { createMock, type DeepMocked } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LiteratureLibraryScanService } from "./literature-library-scan.service";

import type * as FileSystemHelpers from "@codebase/testing/file-system";
import type { Dirent } from "node:fs";

vi.mock("node:fs/promises", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

function createDirectoryEntry(name: string): Dirent {
  return {
    isDirectory: (): boolean => true,
    isFile: (): boolean => false,
    name,
  } as unknown as Dirent;
}

function createFileEntry(name: string): Dirent {
  return {
    isDirectory: (): boolean => false,
    isFile: (): boolean => true,
    name,
  } as unknown as Dirent;
}

describe(LiteratureLibraryScanService, () => {
  let service: LiteratureLibraryScanService;
  let readdirMock: ReturnType<typeof vi.fn>;
  let logger: DeepMocked<LoggerService>;

  beforeAll(async () => {
    const built = await buildTestingModule(LiteratureLibraryScanService);

    service = built.instance;
    logger = built.mock(LoggerService);
  });

  beforeEach(async () => {
    vi.resetModules();
    const module = await import("node:fs/promises");
    readdirMock = vi.mocked(module.readdir);
    readdirMock.mockReset();

    logger = createMock<LoggerService>();
    service = new LiteratureLibraryScanService(logger);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LiteratureLibraryScanService);

    expect(instance).toBeInstanceOf(LiteratureLibraryScanService);
  });

  it("sets logger context", () => {
    expect(logger.setContext).toHaveBeenCalledWith(
      "LiteratureLibraryScanService",
    );
  });

  describe("scanLibrary", () => {
    it("silently returns empty list when data directory does not exist yet", async () => {
      const missingDirectoryError = Object.assign(new Error("missing"), {
        code: "ENOENT",
      });
      readdirMock.mockRejectedValueOnce(missingDirectoryError);

      const entries = await service.scanLibrary();

      expect(entries).toStrictEqual([]);
      expect(logger.warn).not.toHaveBeenCalled();
    });

    it("warns when the library directory cannot be read for another reason", async () => {
      readdirMock.mockRejectedValueOnce(new Error("permission denied"));

      const entries = await service.scanLibrary();

      expect(entries).toStrictEqual([]);
      expect(logger.warn).toHaveBeenCalledWith(
        "⚠️ Failed reading the library directory",
        undefined,
        expect.objectContaining({ reason: "permission denied" }),
      );
    });

    it("stringifies non-Error rejections when the library directory cannot be read", async () => {
      readdirMock.mockRejectedValueOnce("permission denied string");

      const entries = await service.scanLibrary();

      expect(entries).toStrictEqual([]);
      expect(logger.warn).toHaveBeenCalledWith(
        "⚠️ Failed reading the library directory",
        undefined,
        expect.objectContaining({ reason: "permission denied string" }),
      );
    });

    it("recursively collects markdown files and ignores non-markdown files", async () => {
      readdirMock
        // providers in data/library
        .mockResolvedValueOnce([
          createDirectoryEntry("perseus"),
          createFileEntry("README.md"),
        ])
        // authors in data/library/perseus
        .mockResolvedValueOnce([
          createDirectoryEntry("virgil"),
          createFileEntry("ignore.txt"),
        ])
        // files in data/library/perseus/virgil
        .mockResolvedValueOnce([
          createDirectoryEntry("book-1"),
          createFileEntry("aeneid.md"),
          createFileEntry("metadata.json"),
        ])
        // files in nested data/library/perseus/virgil/book-1
        .mockResolvedValueOnce([
          createFileEntry("line-1.md"),
          createFileEntry("line-1.txt"),
        ]);

      const entries = await service.scanLibrary();

      expect(entries).toHaveLength(2);
      expect(entries).toStrictEqual(
        expect.arrayContaining([
          expect.objectContaining({
            authorSlug: "virgil",
            pathParts: [],
            provider: "perseus",
            textSlug: "aeneid",
            title: "Aeneid",
          }),
          expect.objectContaining({
            authorSlug: "virgil",
            pathParts: ["book-1"],
            provider: "perseus",
            textSlug: "line-1",
            title: "Line 1",
          }),
        ]),
      );
      expect(entries.every((entry) => entry.fullPath.endsWith(".md"))).toBe(
        true,
      );
    });

    it("qualifies the slug of a work present in two providers so each collection keeps its own Text", async () => {
      readdirMock
        .mockResolvedValueOnce([
          createDirectoryEntry("perseus"),
          createDirectoryEntry("latin-library"),
        ])
        .mockResolvedValueOnce([createDirectoryEntry("cicero")])
        .mockResolvedValueOnce([
          createFileEntry("aeneid.md"),
          createFileEntry("unique.md"),
        ])
        .mockResolvedValueOnce([createDirectoryEntry("cicero")])
        .mockResolvedValueOnce([createFileEntry("aeneid.md")]);

      const entries = await service.scanLibrary();

      const slugs = entries.map((entry) => [entry.provider, entry.textSlug]);

      expect(slugs).toStrictEqual([
        ["perseus", "aeneid--perseus"],
        ["perseus", "unique"],
        ["latin-library", "aeneid"],
      ]);
      expect(entries[0]?.title).toBe("Aeneid");
    });

    it("ignores non-directory provider and author entries", async () => {
      readdirMock
        .mockResolvedValueOnce([
          createFileEntry("not-a-provider.md"),
          createDirectoryEntry("latin-library"),
        ])
        .mockResolvedValueOnce([
          createFileEntry("not-an-author.md"),
          createDirectoryEntry("cicero"),
        ])
        .mockResolvedValueOnce([createFileEntry("de-work.md")]);

      const entries = await service.scanLibrary();

      expect(entries).toHaveLength(1);
      expect(entries[0]).toMatchObject({
        authorSlug: "cicero",
        provider: "latin-library",
        textSlug: "de-work",
      });
    });
  });
});
