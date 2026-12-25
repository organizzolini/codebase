import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { In } from "typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LibrarySource, LibraryText } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { StoredTextService } from "../../../stored-text/stored-text.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { LibraryTextsService } from "./library-texts.service";

import type { LibraryTextsReplacement } from "./library-texts.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { Repository, SelectQueryBuilder } from "typeorm";

describe(LibraryTextsService, () => {
  const repository = createMock<Repository<LibraryText>>();
  const query = createMock<SelectQueryBuilder<LibraryText>>();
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
    kept: new Set(),
    options: {},
    range: {},
    source: "perseus",
    texts: new Map([["vergil/aeneid", "Arma\0"]]),
    unreadable: new Set(),
    ...overrides,
  });

  /** Vergil's stored paths, as the database answers. */
  const stored = (...paths: string[]): void => {
    query.getRawMany.mockResolvedValue(
      paths.map((path) => ({ author: "vergil", path })),
    );
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    query.select.mockReturnThis();
    query.addSelect.mockReturnThis();
    query.where.mockReturnThis();
    query.getRawMany.mockResolvedValue([]);
    repository.createQueryBuilder.mockReturnValue(query);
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
    stored("gone");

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
    ["a source that did not load whole", { unreadable: new Set(["index"]) }],
    ["a source that gave nothing", { texts: new Map<string, string>() }],
    ["--text", { options: { text: "vergil/aeneid" } }],
    ["another --author", { options: { author: "cicero" } }],
  ])("removes nothing under %s", async (_name, overrides) => {
    stored("gone");

    await service.replace(replacement(overrides));

    expect(repository.delete).not.toHaveBeenCalled();
  });

  it("names the inputs that turned removal off", async () => {
    await service.replace(replacement({ unreadable: new Set(["data/a.xml"]) }));

    expect(logger.warn).toHaveBeenCalledWith(
      "📚 Removing no stored text of the source until its inputs are fixed",
      undefined,
      { inputs: ["data/a.xml"], source: "perseus" },
    );
  });

  it("keeps a kept key and everything nested under it", async () => {
    stored("aeneid/book-1", "aeneid", "aeneid-2");

    await service.replace(replacement({ kept: new Set(["vergil/aeneid"]) }));

    expect(repository.delete).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ path: In(["aeneid-2"]) }),
    );
  });

  it("fails on a key that is no longer stored", async () => {
    repository.findOneBy.mockResolvedValueOnce(null);

    await expect(
      service.readContent({ author: "a", path: "b", source: "c" }),
    ).rejects.toThrow("No stored text c/a/b");
  });
});
