import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LibraryTextsService } from "../../../../../library/modules/library-texts/library-texts.service";

import { LiteratureLibraryScanService } from "./literature-library-scan.service";

import type { LoggerService } from "@codebase/observability";

describe(LiteratureLibraryScanService, () => {
  let service: LiteratureLibraryScanService;
  const libraryTexts = createMock<LibraryTextsService>();
  const providers = [{ provide: LibraryTextsService, useValue: libraryTexts }];

  beforeAll(async () => {
    const built = await buildTestingModule(LiteratureLibraryScanService, {
      providers,
    });
    service = built.instance;
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      LiteratureLibraryScanService,
      { providers },
    );

    expect(instance).toBeInstanceOf(LiteratureLibraryScanService);
  });

  it("sets logger context", () => {
    const logger = createMock<LoggerService>();

    const built = new LiteratureLibraryScanService(libraryTexts, logger);

    expect(built).toBeDefined();
    expect(logger.setContext).toHaveBeenCalledWith(
      "LiteratureLibraryScanService",
    );
  });

  it("names each stored text's author, parents and slug", async () => {
    libraryTexts.listKeys.mockResolvedValueOnce([
      { author: "virgil", path: "book-1/line-1", source: "perseus" },
    ]);

    await expect(service.scanLibrary()).resolves.toStrictEqual([
      {
        authorSlug: "virgil",
        path: "book-1/line-1",
        pathParts: ["book-1"],
        provider: "perseus",
        textSlug: "line-1",
        title: "Line 1",
      },
    ]);
  });

  it("qualifies the slug of a work present in two providers so each collection keeps its own Text", async () => {
    libraryTexts.listKeys.mockResolvedValueOnce([
      { author: "cicero", path: "aeneid", source: "perseus" },
      { author: "cicero", path: "unique", source: "perseus" },
      { author: "cicero", path: "aeneid", source: "latin-library" },
    ]);

    const entries = await service.scanLibrary();

    expect(
      entries.map((entry) => [entry.provider, entry.textSlug]),
    ).toStrictEqual([
      ["perseus", "aeneid--perseus"],
      ["perseus", "unique"],
      ["latin-library", "aeneid"],
    ]);
    expect(entries[0]?.title).toBe("Aeneid");
  });
});
