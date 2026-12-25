import { createMock, type DeepMocked } from "@golevelup/ts-vitest";
import * as cheerio from "cheerio";
import { QueryFailedError } from "typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Author } from "@codebase/lexico-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibraryService } from "../../library.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { PerseusLibraryTextExtractionService } from "./modules/perseus-library-text-extraction/perseus-library-text-extraction.service";
import { PerseusLibraryService } from "./perseus-library.service";

import type { LoadedLibrary } from "../../library.types";
import type { PerseusMarkdownFile } from "./perseus.types";
import type { LoggerService } from "@codebase/observability";
import type { AnyNode } from "domhandler";

describe(PerseusLibraryService, () => {
  const logger: DeepMocked<LoggerService> = createMock<LoggerService>();

  const perseusLibraryTextExtractionProvider = {
    extractTextNodes:
      vi.fn<
        (args: {
          $: cheerio.CheerioAPI;
          $element: cheerio.Cheerio<AnyNode>;
          currentPath: string[];
          currentTitle: string;
          filesToWrite: PerseusMarkdownFile[];
          rawTitle: string;
        }) => void
      >(),
  } as unknown as PerseusLibraryTextExtractionService;

  const librarySources = createMock<LibrarySourcesService>();

  const perseusLibraryProvider = new PerseusLibraryService(
    perseusLibraryTextExtractionProvider,
    logger,
    new LibraryService(),
    librarySources,
    new IngestionRunService(),
  );

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PerseusLibraryService, {
      mocks: [
        IngestionRunService,
        LibrarySourcesService,
        LibraryService,
        PerseusLibraryTextExtractionService,
      ],
    });

    expect(instance).toBeInstanceOf(PerseusLibraryService);
  });

  it("names itself in what it logs", async () => {
    await expectLoggerContext(PerseusLibraryService, {
      mocks: [
        IngestionRunService,
        LibrarySourcesService,
        LibraryService,
        PerseusLibraryTextExtractionService,
      ],
    });
  });

  it("should initialize the provider instance", () => {
    expect(perseusLibraryProvider).toBeDefined();
    expect(perseusLibraryProvider.name).toBe("perseus");
  });

  it("should filter by author and text options", () => {
    const isFilteredOut = (
      perseusLibraryProvider as unknown as {
        isFilteredOut: (
          rawAuthor: string,
          rawTitle: string,
          options?: { author?: string; text?: string },
        ) => boolean;
      }
    ).isFilteredOut.bind(perseusLibraryProvider);

    expect(isFilteredOut("Vergil", "Aeneid", { author: "other" })).toBe(true);
    expect(isFilteredOut("Vergil", "Aeneid", { text: "vergil/georgics" })).toBe(
      true,
    );
    expect(isFilteredOut("Vergil", "Aeneid", { author: "vergil" })).toBe(false);
  });

  it("should extract perseus metadata from xml and path", () => {
    const page = cheerio.load(
      `<TEI>
        <titleStmt><editor>Editor One</editor></titleStmt>
        <sourceDesc><biblStruct><publisher>Publisher</publisher><date>1901</date></biblStruct></sourceDesc>
      </TEI>`,
      { xml: true },
    );

    const extractPerseusMetadata = (
      perseusLibraryProvider as unknown as {
        extractPerseusMetadata: (
          page: cheerio.CheerioAPI,
          relativeSourcePath: string,
        ) => Record<string, unknown>;
      }
    ).extractPerseusMetadata.bind(perseusLibraryProvider);

    const metadata = extractPerseusMetadata(
      page,
      "phi0959/phi006/perseus-lat2/phi0959.phi006.perseus-lat2.xml",
    );

    expect(metadata).toStrictEqual(
      expect.objectContaining({
        cts_urn: "urn:cts:latinLit:phi0959.phi006.perseus-lat2",
        editors: ["Editor One"],
        print_publication_date: "1901",
        publisher: "Publisher",
      }),
    );
  });

  it("should collect the stored xml paths and report when there are none", async () => {
    librarySources.listPaths.mockResolvedValueOnce([
      "data/aeneid.xml",
      "README.md",
    ]);
    const collectSourceXmlPaths = (
      perseusLibraryProvider as unknown as {
        collectSourceXmlPaths: () => Promise<string[]>;
      }
    ).collectSourceXmlPaths.bind(perseusLibraryProvider);

    const paths = await collectSourceXmlPaths();
    librarySources.listPaths.mockResolvedValueOnce([]);
    const missing = await collectSourceXmlPaths();

    expect(librarySources.listPaths).toHaveBeenCalledWith("perseus");
    expect(paths).toStrictEqual(["data/aeneid.xml"]);
    expect(missing).toStrictEqual([]);
    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it("should load source xml file and extract author and title", async () => {
    librarySources.readContent.mockResolvedValueOnce(
      `<TEI><titleStmt><author>Vergil</author><title>Aeneid</title></titleStmt></TEI>`,
    );

    const loadSourceXmlFile = (
      perseusLibraryProvider as unknown as {
        loadSourceXmlFile: (args: { xmlPath: string }) => Promise<{
          $: cheerio.CheerioAPI;
          rawAuthor: string;
          rawTitle: string;
        }>;
      }
    ).loadSourceXmlFile.bind(perseusLibraryProvider);

    const loaded = await loadSourceXmlFile({
      xmlPath: "/virtual/perseus/aeneid.xml",
    });

    expect(loaded.rawAuthor).toBe("Vergil");
    expect(loaded.rawTitle).toBe("Aeneid");
  });

  it("should get or create author entities", () => {
    const getOrCreatePerseusAuthor = (
      perseusLibraryProvider as unknown as {
        getOrCreatePerseusAuthor: (args: {
          authorSlug: string;
          authorsMap: Map<string, Author>;
          rawAuthor: string;
          relativeSourcePath: string;
        }) => Author;
      }
    ).getOrCreatePerseusAuthor.bind(perseusLibraryProvider);

    const authorsMap = new Map<string, Author>();
    const first = getOrCreatePerseusAuthor({
      authorSlug: "vergil",
      authorsMap,
      rawAuthor: "Vergil",
      relativeSourcePath: "aeneid.xml",
    });
    const second = getOrCreatePerseusAuthor({
      authorSlug: "vergil",
      authorsMap,
      rawAuthor: "Vergil",
      relativeSourcePath: "aeneid.xml",
    });

    expect(first).toBe(second);
    expect(authorsMap.size).toBe(1);
  });

  it("should process source xml files and skip missing metadata", async () => {
    vi.spyOn(
      perseusLibraryProvider as unknown as {
        loadSourceXmlFile: (args: { xmlPath: string }) => Promise<{
          $: cheerio.CheerioAPI;
          rawAuthor: string;
          rawTitle: string;
        }>;
      },
      "loadSourceXmlFile",
    ).mockResolvedValueOnce({
      $: cheerio.load("<TEI></TEI>", { xml: true }),
      rawAuthor: "",
      rawTitle: "",
    });

    const addSourceTextForAuthorSpy = vi.spyOn(
      perseusLibraryProvider as unknown as {
        addSourceTextForAuthor: (args: {
          $: cheerio.CheerioAPI;
          author: Author;
          authorSlug: string;
          library: LoadedLibrary;
          metadata: Record<string, unknown>;
          rawTitle: string;
          relativeSourcePath: string;
          titleSlug: string;
        }) => Promise<void>;
      },
      "addSourceTextForAuthor",
    );

    await (
      perseusLibraryProvider as unknown as {
        processSourceXmlFile: (args: {
          authorsMap: Map<string, Author>;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
          xmlPath: string;
        }) => Promise<void>;
      }
    ).processSourceXmlFile({
      authorsMap: new Map<string, Author>(),
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      xmlPath: "/virtual/perseus/aeneid.xml",
    });

    expect(addSourceTextForAuthorSpy).not.toHaveBeenCalled();
  });

  it("should skip source xml file when filter excludes author or text", async () => {
    vi.spyOn(
      perseusLibraryProvider as unknown as {
        loadSourceXmlFile: (args: { xmlPath: string }) => Promise<{
          $: cheerio.CheerioAPI;
          rawAuthor: string;
          rawTitle: string;
        }>;
      },
      "loadSourceXmlFile",
    ).mockResolvedValueOnce({
      $: cheerio.load("<TEI></TEI>", { xml: true }),
      rawAuthor: "Vergil",
      rawTitle: "Aeneid",
    });

    const addSourceTextForAuthorSpy = vi.spyOn(
      perseusLibraryProvider as unknown as {
        addSourceTextForAuthor: (args: {
          $: cheerio.CheerioAPI;
          author: Author;
          authorSlug: string;
          library: LoadedLibrary;
          metadata: Record<string, unknown>;
          rawTitle: string;
          relativeSourcePath: string;
          titleSlug: string;
        }) => Promise<void>;
      },
      "addSourceTextForAuthor",
    );

    await (
      perseusLibraryProvider as unknown as {
        processSourceXmlFile: (args: {
          authorsMap: Map<string, Author>;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
          xmlPath: string;
        }) => Promise<void>;
      }
    ).processSourceXmlFile({
      authorsMap: new Map<string, Author>(),
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      options: { author: "other" },
      xmlPath: "/virtual/perseus/aeneid.xml",
    });

    expect(addSourceTextForAuthorSpy).not.toHaveBeenCalled();
  });

  it("should process source xml file and forward resolved values", async () => {
    const page = cheerio.load(
      `<TEI><titleStmt><author>Vergil</author><title>Aeneid</title></titleStmt><body/></TEI>`,
      { xml: true },
    );

    vi.spyOn(
      perseusLibraryProvider as unknown as {
        loadSourceXmlFile: (args: { xmlPath: string }) => Promise<{
          $: cheerio.CheerioAPI;
          rawAuthor: string;
          rawTitle: string;
        }>;
      },
      "loadSourceXmlFile",
    ).mockResolvedValueOnce({
      $: page,
      rawAuthor: "Vergil",
      rawTitle: "Aeneid",
    });

    const addSourceTextForAuthorSpy = vi
      .spyOn(
        perseusLibraryProvider as unknown as {
          addSourceTextForAuthor: (args: {
            $: cheerio.CheerioAPI;
            author: Author;
            authorSlug: string;
            library: LoadedLibrary;
            metadata: Record<string, unknown>;
            rawTitle: string;
            relativeSourcePath: string;
            titleSlug: string;
          }) => Promise<void>;
        },
        "addSourceTextForAuthor",
      )
      .mockResolvedValue(undefined);

    const authorsMap = new Map<string, Author>();
    await (
      perseusLibraryProvider as unknown as {
        processSourceXmlFile: (args: {
          authorsMap: Map<string, Author>;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
          xmlPath: string;
        }) => Promise<void>;
      }
    ).processSourceXmlFile({
      authorsMap,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      xmlPath: "phi0959/phi006/perseus-lat2/source.xml",
    });

    expect(addSourceTextForAuthorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        authorSlug: "vergil",
        library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
        rawTitle: "Aeneid",
        relativeSourcePath: "phi0959/phi006/perseus-lat2/source.xml",
        titleSlug: "aeneid",
      }),
    );
    expect(authorsMap.get("vergil")).toBeDefined();
  });

  it("should process perseus file and log progress", async () => {
    vi.spyOn(
      perseusLibraryProvider as unknown as {
        processSourceXmlFile: (args: {
          authorsMap: Map<string, Author>;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
          xmlPath: string;
        }) => Promise<void>;
      },
      "processSourceXmlFile",
    ).mockResolvedValue(undefined);

    await (
      perseusLibraryProvider as unknown as {
        processPerseusFile: (args: {
          authorsMap: Map<string, Author>;
          index: number;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
          total: number;
          xmlPath: string;
        }) => Promise<void>;
      }
    ).processPerseusFile({
      authorsMap: new Map<string, Author>(),
      index: 0,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      total: 2,
      xmlPath: "/virtual/perseus/aeneid.xml",
    });

    expect((logger.info as ReturnType<typeof vi.fn>).mock.calls).toStrictEqual(
      expect.arrayContaining([
        [
          "📜 Starting processing",
          undefined,
          { xmlPath: "/virtual/perseus/aeneid.xml" },
        ],
        [
          "📜 Completed processing",
          undefined,
          {
            current: 1,
            percent: 50,
            total: 2,
            xmlPath: "/virtual/perseus/aeneid.xml",
          },
        ],
      ]),
    );
  });

  it("should log warning when processing a file fails", async () => {
    vi.spyOn(
      perseusLibraryProvider as unknown as {
        processSourceXmlFile: (args: {
          authorsMap: Map<string, Author>;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
          xmlPath: string;
        }) => Promise<void>;
      },
      "processSourceXmlFile",
    ).mockRejectedValue(new Error("boom"));

    await (
      perseusLibraryProvider as unknown as {
        processPerseusFile: (args: {
          authorsMap: Map<string, Author>;
          index: number;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
          total: number;
          xmlPath: string;
        }) => Promise<void>;
      }
    ).processPerseusFile({
      authorsMap: new Map<string, Author>(),
      index: 1,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      total: 2,
      xmlPath: "/virtual/perseus/bad.xml",
    });

    expect((logger.warn as ReturnType<typeof vi.fn>).mock.calls).toStrictEqual(
      expect.arrayContaining([
        [
          "📜 Failed processing",
          undefined,
          expect.objectContaining({ xmlPath: "/virtual/perseus/bad.xml" }),
        ],
      ]),
    );
  });

  it.each([
    [
      "extraction metadata",
      { editors: ["Editor One"] },
      ["author: vergil", "type: text", "editors: Editor One"],
    ],
    [
      "Perseus collection and typed edition fields",
      {
        cts_urn: "urn:cts:latinLit:phi0959.phi006.perseus-lat2",
        print_publication_date: "1901",
        publisher: "Publisher",
      },
      [
        "collection: Perseus",
        "print_year: 1901",
        "publisher: Publisher",
        "work_identifier: urn:cts:latinLit:phi0959.phi006.perseus-lat2",
      ],
    ],
  ])("should load markdown with %s", (_name, metadata, lines) => {
    vi.spyOn(
      perseusLibraryTextExtractionProvider,
      "extractTextNodes",
    ).mockImplementation(
      ({ filesToWrite }: { filesToWrite: PerseusMarkdownFile[] }) => {
        filesToWrite.push({
          content: "Sample text",
          relativePath: "aeneid/book-1.md",
          title: "Book 1",
        });
      },
    );
    const library: LoadedLibrary = {
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    };

    (
      perseusLibraryProvider as unknown as {
        addSourceTexts: (args: Record<string, unknown>) => void;
      }
    ).addSourceTexts({
      $: cheerio.load("<TEI><body /></TEI>", { xml: true }),
      authorSlug: "vergil",
      library,
      metadata,
      rawTitle: "Aeneid",
      relativeSourcePath: "phi0959/source.xml",
      titleSlug: "aeneid",
    });

    const markdown = library.texts.get("vergil/aeneid/book-1") ?? "";

    expect(markdown).toContain("# Book 1\n\nSample text\n");
    expect(markdown).toContain(
      "source_url: https://raw.githubusercontent.com/PerseusDL/canonical-latinLit/master/phi0959/source.xml",
    );
    for (const line of lines) expect(markdown).toContain(line);
  });

  it("should add a text entity and load its markdown", () => {
    const addSourceTextsSpy = vi
      .spyOn(
        perseusLibraryProvider as unknown as {
          addSourceTexts: (args: {
            $: cheerio.CheerioAPI;
            authorSlug: string;
            library: LoadedLibrary;
            metadata: Record<string, unknown>;
            rawTitle: string;
            relativeSourcePath: string;
            titleSlug: string;
          }) => void;
        },
        "addSourceTexts",
      )
      .mockReturnValue(undefined);

    const author = new Author();
    author.slug = "vergil";
    author.texts = [];

    (
      perseusLibraryProvider as unknown as {
        addSourceTextForAuthor: (args: {
          $: cheerio.CheerioAPI;
          author: Author;
          authorSlug: string;
          library: LoadedLibrary;
          metadata: Record<string, unknown>;
          rawTitle: string;
          relativeSourcePath: string;
          titleSlug: string;
        }) => void;
      }
    ).addSourceTextForAuthor({
      $: cheerio.load("<TEI><body /></TEI>", { xml: true }),
      author,
      authorSlug: "vergil",
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      metadata: { publisher: "Publisher" },
      rawTitle: "Aeneid",
      relativeSourcePath: "perseus/aeneid.xml",
      titleSlug: "aeneid",
    });

    expect(author.texts).toHaveLength(1);
    expect(author.texts[0]?.slug).toBe("aeneid");
    expect(addSourceTextsSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        authorSlug: "vergil",
        rawTitle: "Aeneid",
        titleSlug: "aeneid",
      }),
    );
  });

  it("should ingest from source cache and return authors", async () => {
    vi.spyOn(
      perseusLibraryProvider as unknown as {
        collectSourceXmlPaths: () => Promise<string[]>;
      },
      "collectSourceXmlPaths",
    ).mockResolvedValue(["/virtual/perseus/aeneid.xml"]);

    vi.spyOn(
      perseusLibraryProvider as unknown as {
        processPerseusFile: (args: {
          authorsMap: Map<string, Author>;
          index: number;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
          total: number;
          xmlPath: string;
        }) => Promise<void>;
      },
      "processPerseusFile",
    ).mockImplementation(async ({ authorsMap }): Promise<void> => {
      await Promise.resolve();
      const author = new Author();
      author.slug = "vergil";
      author.texts = [];
      authorsMap.set("vergil", author);
    });

    const authors = await perseusLibraryProvider.ingest({
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    });

    expect(authors).toHaveLength(1);
    expect(authors[0]?.slug).toBe("vergil");
  });

  it("should continue ingest loop when xml path entry is undefined", async () => {
    vi.spyOn(
      perseusLibraryProvider as unknown as {
        collectSourceXmlPaths: () => Promise<string[]>;
      },
      "collectSourceXmlPaths",
    ).mockResolvedValue([
      "/virtual/perseus/aeneid.xml",
      undefined as unknown as string,
    ]);

    const processPerseusFileSpy = vi
      .spyOn(
        perseusLibraryProvider as unknown as {
          processPerseusFile: (args: {
            authorsMap: Map<string, Author>;
            index: number;
            library: LoadedLibrary;
            options?: { author?: string; text?: string };
            total: number;
            xmlPath: string;
          }) => Promise<void>;
        },
        "processPerseusFile",
      )
      .mockResolvedValue(undefined);

    await perseusLibraryProvider.ingest(
      { kept: new Set(), texts: new Map(), unreadable: new Set() },
      { author: "vergil" },
    );

    expect(processPerseusFileSpy).toHaveBeenCalledTimes(1);
    expect(processPerseusFileSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        options: { author: "vergil" },
        xmlPath: "/virtual/perseus/aeneid.xml",
      }),
    );
  });

  it.each([
    ["no stored XML", []],
    ["an unreadable file", ["data/a-lat1.xml"]],
  ])("should mark a load with %s as not whole", async (_name, paths) => {
    librarySources.listPaths.mockResolvedValueOnce(paths);
    librarySources.readContent.mockRejectedValueOnce(new Error("gone"));
    const library: LoadedLibrary = {
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    };

    await perseusLibraryProvider.ingest(library);

    expect(library.unreadable.size).toBeGreaterThan(0);
  });

  it("stops the load when the database fails to give a file", async () => {
    librarySources.listPaths.mockReset();
    librarySources.readContent.mockReset();
    librarySources.listPaths.mockResolvedValueOnce(["data/a-lat1.xml"]);
    const failure = new QueryFailedError(
      "SELECT 1",
      [],
      new Error("Connection terminated"),
    );
    librarySources.readContent.mockRejectedValueOnce(failure);

    await expect(
      perseusLibraryProvider.ingest({
        kept: new Set(),
        texts: new Map(),
        unreadable: new Set(),
      }),
    ).rejects.toBe(failure);
  });

  it("warns of a file it cannot parse, and goes on", async () => {
    librarySources.listPaths.mockReset();
    librarySources.readContent.mockReset();
    librarySources.listPaths.mockResolvedValueOnce(["data/a-lat1.xml"]);
    librarySources.readContent.mockRejectedValueOnce(new Error("bad file"));

    await perseusLibraryProvider.ingest({
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    });

    expect(logger.warn).toHaveBeenCalledWith(
      "📜 Failed processing",
      undefined,
      expect.objectContaining({ xmlPath: "data/a-lat1.xml" }),
    );
  });
});
