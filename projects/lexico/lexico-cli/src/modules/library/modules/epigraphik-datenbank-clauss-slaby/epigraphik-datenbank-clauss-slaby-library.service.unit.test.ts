import { createMock, type DeepMocked } from "@golevelup/ts-vitest";
import { QueryFailedError } from "typeorm";
// `obj` is the field name the EDCS API returns, not an abbreviation this code chose.
// cspell:ignore obj fundort inschrifttyp datierung
import { beforeEach, describe, expect, it, vi } from "vitest";

import { type Author, textCollection } from "@codebase/lexico-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { emptyLibrary } from "../../../../../testing/library-sources";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { StoredTextService } from "../../../stored-text/stored-text.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { EpigraphikDatenbankClaussSlabyLibraryService } from "./epigraphik-datenbank-clauss-slaby-library.service";

import type { LoadedLibrary } from "../../library.types";
import type { LoggerService } from "@codebase/observability";

/** Sample EDCS records: full, partial, empty-text, and two invalid shapes. */
const sampleRecords = {
  data: [
    {
      obj: {
        datierung_bis: 50,
        datierung_von: -50,
        "edcs-id": "EDCS-1",
        fundort: "Ostia",
        inschriften: [["<p>AVE <b>ROMA</b></p>", null, [], []]],
        inschrifttyp: "Grabinschrift",
        material: "Marmor",
        provinz: "Roma",
      },
    },
    {
      obj: {
        "edcs-id": "EDCS-2",
        inschriften: [["HIC SITUS EST", null, [], []]],
        provinz: "Roma",
      },
    },
    {
      obj: {
        "edcs-id": "EDCS-3",
        inschriften: [["VALE", null, [], []]],
        provinz: "Hispania",
      },
    },
    {
      obj: {
        "edcs-id": "EDCS-4",
        inschriften: [["", null, [], []]],
        provinz: "Roma",
      },
    },
    { obj: { inschriften: [["NO ID", null, [], []]], provinz: "Roma" } },
    { obj: { "edcs-id": "EDCS-6", provinz: "Roma" } },
    {
      obj: {
        edcsId: "EDCS-7",
        fundort: null,
        inschriften: [["VIVAS", null, [], []]],
        provinz: "Hispania",
      },
    },
    {
      obj: {
        "edcs-id": "EDCS-8",
        inschriften: [["VALE", null, [], []]],
        provinz: null,
      },
    },
  ],
};

describe(EpigraphikDatenbankClaussSlabyLibraryService, () => {
  const logger: DeepMocked<LoggerService> = createMock<LoggerService>();

  const librarySources = createMock<LibrarySourcesService>();

  const provider = new EpigraphikDatenbankClaussSlabyLibraryService(
    librarySources,
    new StoredTextService(),
    logger,
    new IngestionRunService(),
  );
  let library: LoadedLibrary;

  /** Runs ingest over one chunk of the sample records and returns the Authors. */
  async function ingestSample(options?: { text?: string }): Promise<Author[]> {
    librarySources.listPaths.mockResolvedValueOnce(["chunk-0.json"]);
    librarySources.readContent.mockResolvedValueOnce(
      JSON.stringify(sampleRecords),
    );
    return provider.ingest(library, options);
  }

  /** The markdown loaded for the text of the given slug. */
  function writtenMarkdown(slug: string): string | undefined {
    return [...library.texts].find(([key]) => key.endsWith(`/${slug}`))?.[1];
  }

  beforeEach(() => {
    vi.clearAllMocks();
    library = emptyLibrary();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      EpigraphikDatenbankClaussSlabyLibraryService,
      {
        mocks: [IngestionRunService, LibrarySourcesService, StoredTextService],
      },
    );

    expect(instance).toBeInstanceOf(
      EpigraphikDatenbankClaussSlabyLibraryService,
    );
  });

  it("names itself in what it logs", async () => {
    await expectLoggerContext(EpigraphikDatenbankClaussSlabyLibraryService, {
      mocks: [IngestionRunService, LibrarySourcesService, StoredTextService],
    });
  });

  it("should initialize the provider instance", () => {
    expect(provider).toBeDefined();
    expect(provider.name).toBe("epigraphik-datenbank-clauss-slaby");
  });

  it("should write one province book per province without holding the inscriptions", async () => {
    const authors = await ingestSample();

    const books = authors[0]?.texts ?? [];

    expect(books.map((book) => [book.title, book.type])).toStrictEqual([
      ["Roma", "book"],
      ["Hispania", "book"],
      ["Unknown Province", "book"],
    ]);
    expect(books.every((book) => book.childTexts.length === 0)).toBe(true);
  });

  it("should give each inscription its EDCS id as title, slug, and line label", async () => {
    await ingestSample();

    expect(
      [...library.texts.keys()].map((key) => key.split("/").slice(-2)),
    ).toStrictEqual([
      ["roma", "edcs-1"],
      ["roma", "edcs-2"],
      ["hispania", "edcs-3"],
      ["hispania", "edcs-7"],
      ["unknown-province", "edcs-8"],
    ]);
    expect(writtenMarkdown("edcs-1")).toContain("# EDCS-1");
    expect(writtenMarkdown("edcs-1")).toContain("**EDCS-1** AVE ROMA");
  });

  it("should write every attribute the record provides into frontmatter", async () => {
    await ingestSample();

    const content = writtenMarkdown("edcs-1");

    expect(content).toContain(`collection: ${textCollection.edcs}`);
    expect(content).toContain("province: Roma");
    expect(content).toContain("find_spot: Ostia");
    expect(content).toContain("inscription_type: Grabinschrift");
    expect(content).toContain("material: Marmor");
    expect(content).toContain("start_year: -50");
    expect(content).toContain("end_year: 50");
  });

  it("should omit attributes a partial record does not provide", async () => {
    await ingestSample();

    const content = writtenMarkdown("edcs-2");

    expect(content).toContain(`collection: ${textCollection.edcs}`);
    expect(content).toContain("province: Roma");
    expect(content).not.toContain("find_spot");
    expect(content).not.toContain("start_year");
    expect(content).toContain("**EDCS-2** HIC SITUS EST");
  });

  it("should skip records without inscription text and log invalid records without stopping", async () => {
    await ingestSample();

    expect(writtenMarkdown("edcs-4")).toBeUndefined();
    expect(writtenMarkdown("edcs-6")).toBeUndefined();
    expect(library.texts.size).toBe(5);
    expect(library.unreadable.size).toBeGreaterThan(0);
    expect(logger.warn).toHaveBeenCalledWith(
      "📄 Skipped invalid EDCS record",
      undefined,
      expect.objectContaining({ file: "chunk-0.json", index: 4 }),
    );
    expect(logger.warn).toHaveBeenCalledWith(
      "📄 Skipped invalid EDCS record",
      undefined,
      expect.objectContaining({ file: "chunk-0.json", index: 5 }),
    );
  });

  it("should honor the text filter against an inscription's slug", async () => {
    await ingestSample({
      text: "epigraphik-datenbank-clauss-slaby/hispania/edcs-3",
    });

    expect([...library.texts.keys()]).toStrictEqual([
      "epigraphik-datenbank-clauss-slaby/hispania/edcs-3",
    ]);
  });

  it("should stream a large province chunk by chunk without accumulating it", async () => {
    const chunkCount = 5;
    const perChunk = 400;
    const chunk = (chunkIndex: number): string =>
      JSON.stringify({
        data: Array.from({ length: perChunk }, (_unused, index) => ({
          obj: {
            "edcs-id": `EDCS-${chunkIndex}-${index}`,
            fundort: "Ostia",
            inschriften: [["AVE", null, [], []]],
            inschrifttyp: "Grabinschrift",
            material: "Marmor",
            provinz: "Roma",
          },
        })),
      });
    librarySources.listPaths.mockResolvedValueOnce(
      Array.from(
        { length: chunkCount },
        (_unused, index) => `chunk-${index}.json`,
      ),
    );
    for (let index = 0; index < chunkCount; index++) {
      librarySources.readContent.mockResolvedValueOnce(chunk(index));
    }

    const authors = await provider.ingest(library);

    expect(library.texts.size).toBe(chunkCount * perChunk);
    expect(library.unreadable.size).toBe(0);
    expect(authors[0]?.texts).toHaveLength(1);
    expect(authors[0]?.texts[0]?.childTexts).toHaveLength(0);
  });

  it.each([
    [undefined, "A", 1],
    ["epigraphik-datenbank-clauss-slaby/roma/edcs-1", "B", 0],
  ])(
    "should keep one text of a duplicate EDCS id under --text %s",
    async (text, kept, warnings) => {
      librarySources.listPaths.mockResolvedValueOnce(["chunk-0.json"]);
      librarySources.readContent.mockResolvedValueOnce(
        JSON.stringify({
          data: ["EDCS-1", "edcs 1"].map((id, index) => ({
            obj: {
              "edcs-id": id,
              inschriften: [[index === 0 ? "A" : "B", null]],
              provinz: "Roma",
            },
          })),
        }),
      );

      await provider.ingest(library, text === undefined ? {} : { text });

      expect(writtenMarkdown("edcs-1")).toContain(`** ${kept}\n`);
      expect(library.unreadable.size).toBe(0);
      expect(
        logger.warn.mock.calls.filter(
          ([message]) => message === "📄 Skipped duplicate EDCS id",
        ),
      ).toHaveLength(warnings);
    },
  );

  it("should drop the escaped NULs a record parses into", async () => {
    librarySources.listPaths.mockResolvedValueOnce(["chunk-0.json"]);
    librarySources.readContent.mockResolvedValueOnce(
      JSON.stringify(sampleRecords).replace(
        "HIC SITUS",
        String.raw`HIC\u0000 SITUS`,
      ),
    );

    await provider.ingest(library);

    expect(writtenMarkdown("edcs-2")).toContain("**EDCS-2** HIC SITUS EST");
  });

  it("should mark a load with an unreadable chunk as not whole", async () => {
    librarySources.listPaths.mockResolvedValueOnce(["chunk-0.json"]);
    librarySources.readContent.mockResolvedValueOnce("<html>");

    await provider.ingest(library);

    expect(library.unreadable.size).toBeGreaterThan(0);
    expect(logger.warn).toHaveBeenCalledWith(
      "📄 Failed reading chunk file",
      undefined,
      expect.objectContaining({ file: "chunk-0.json" }),
    );
  });

  it("should log attribute coverage and warn when an attribute is missing nearly everywhere", async () => {
    librarySources.listPaths.mockResolvedValueOnce(["chunk-0.json"]);
    librarySources.readContent.mockResolvedValueOnce(
      JSON.stringify({
        data: Array.from({ length: 20 }, (_unused, index) => ({
          obj: {
            datierung_bis: 5,
            datierung_von: 1,
            "edcs-id": `EDCS-${index}`,
            inschriften: [["AVE", null]],
            inschrifttyp: "Grabinschrift",
            material: "Marmor",
            provinz: "Roma",
          },
        })),
      }),
    );

    await provider.ingest(library);

    expect(logger.info).toHaveBeenCalledWith(
      "📊 Measured EDCS attribute coverage",
      undefined,
      {
        missing: { find_spot: 20 },
        records: 20,
      },
    );
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("missing on nearly every record"),
      undefined,
      { affected: ["find_spot"], records: 20 },
    );
  });

  it("should not warn about missing attributes on a handful of records", async () => {
    await ingestSample();

    expect(logger.warn).not.toHaveBeenCalledWith(
      expect.stringContaining("missing on nearly every record"),
      expect.anything(),
      expect.anything(),
    );
  });

  it("should leave the written texts alone when no chunk is stored", async () => {
    librarySources.listPaths.mockResolvedValueOnce([]);

    const authors = await provider.ingest(library);

    expect(authors).toStrictEqual([]);
    expect(library.unreadable.size).toBeGreaterThan(0);
    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it("should return empty when author filter does not match", async () => {
    const authors = await provider.ingest(library, {
      author: "other-provider",
    });

    expect(authors).toStrictEqual([]);
  });

  it("stops the load when the database fails to give a chunk", async () => {
    librarySources.listPaths.mockResolvedValueOnce(["chunk-0.json"]);
    const failure = new QueryFailedError(
      "SELECT 1",
      [],
      new Error("Connection terminated"),
    );
    librarySources.readContent.mockRejectedValueOnce(failure);

    await expect(provider.ingest(library)).rejects.toBe(failure);
  });
});
