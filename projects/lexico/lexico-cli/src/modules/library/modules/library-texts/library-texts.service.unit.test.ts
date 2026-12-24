import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LibrarySource, LibraryText } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { StoredTextService } from "../../../stored-text/stored-text.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { LibraryTextsService } from "./library-texts.service";

import type { LibraryTextsReplacement } from "./library-texts.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { Repository } from "typeorm";

describe(LibraryTextsService, () => {
  const repository = createMock<Repository<LibraryText>>();
  let logger: BuiltTestingModule<LibraryTextsService>["logger"];
  let service: LibraryTextsService;

  const providers = [
    LibrarySourcesService,
    StoredTextService,
    { provide: getRepositoryToken(LibrarySource), useValue: {} },
    { provide: getRepositoryToken(LibraryText), useValue: repository },
  ];

  const build = async (): Promise<void> => {
    const built = await buildTestingModule(LibraryTextsService, {
      providers,
    });
    service = built.instance;
    logger = built.logger;
  };

  const replacement = (
    overrides: Partial<LibraryTextsReplacement> = {},
  ): LibraryTextsReplacement => ({
    isWhole: true,
    options: {},
    range: {},
    source: "perseus",
    texts: new Map([["vergil/aeneid", "Arma\0"]]),
    ...overrides,
  });

  beforeEach(async () => {
    vi.resetAllMocks();
    repository.find.mockResolvedValue([]);
    await build();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryTextsService, {
      providers,
    });

    expect(instance).toBeInstanceOf(LibraryTextsService);
  });

  it.each([
    [{}, true],
    [{ end: "perseus/a/z" }, true],
    [{ start: "perseus/z" }, true],
    [{ end: "csel/z" }, false],
    [{ start: "thelatinlibrary/a" }, false],
    [{ start: "perseus0" }, false],
  ])("covers perseus with %o: %s", (range, covered) => {
    expect(service.coversSource("perseus", range)).toBe(covered);
  });

  it("saves texts without NULs and removes the ones no longer produced", async () => {
    repository.find.mockResolvedValue([
      Object.assign(new LibraryText(), {
        author: "vergil",
        path: "gone",
        source: "perseus",
      }),
    ]);

    await service.replace(replacement());

    expect(repository.upsert).toHaveBeenCalledWith(
      [expect.objectContaining({ content: "Arma", path: "aeneid" })],
      expect.objectContaining({ skipUpdateIfNoValuesChanged: true }),
    );
    expect(repository.delete).toHaveBeenCalledTimes(1);
    expect(logger.info).toHaveBeenCalledWith("📍 Reached position", undefined, {
      position: "perseus/vergil/aeneid",
    });
  });

  it.each([
    ["a source that did not load whole", { isWhole: false }],
    ["a source that gave nothing", { texts: new Map<string, string>() }],
    ["--text", { options: { text: "vergil/aeneid" } }],
    ["another --author", { options: { author: "cicero" } }],
  ])("removes nothing under %s", async (_name, overrides) => {
    repository.find.mockResolvedValue([
      Object.assign(new LibraryText(), {
        author: "vergil",
        path: "gone",
        source: "perseus",
      }),
    ]);

    await service.replace(replacement(overrides));

    expect(repository.delete).not.toHaveBeenCalled();
  });

  it("fails on a key that is no longer stored", async () => {
    repository.findOneBy.mockResolvedValueOnce(null);

    await expect(
      service.readContent({ author: "a", path: "b", source: "c" }),
    ).rejects.toThrow("No stored text c/a/b");
  });
});
