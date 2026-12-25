import { createMock, type DeepMocked } from "@golevelup/ts-vitest";
import * as cheerio from "cheerio";
import { QueryFailedError } from "typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Author, type Text } from "@codebase/lexico-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibraryService } from "../../library.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { CorpusScriptorumEcclesiasticorumLatinorumLibraryService } from "./corpus-scriptorum-ecclesiasticorum-latinorum-library.service";

import type { LoadedLibrary } from "../../library.types";
import type { LoggerService } from "@codebase/observability";

describe(CorpusScriptorumEcclesiasticorumLatinorumLibraryService, () => {
  const logger: DeepMocked<LoggerService> = createMock<LoggerService>();

  const librarySources = createMock<LibrarySourcesService>();

  const corpusScriptorumEcclesiasticorumLatinorumLibraryProvider =
    new CorpusScriptorumEcclesiasticorumLatinorumLibraryService(
      logger,
      new LibraryService(),
      librarySources,
      new IngestionRunService(),
    );

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      CorpusScriptorumEcclesiasticorumLatinorumLibraryService,
      {
        mocks: [IngestionRunService, LibrarySourcesService, LibraryService],
      },
    );

    expect(instance).toBeInstanceOf(
      CorpusScriptorumEcclesiasticorumLatinorumLibraryService,
    );
  });

  it("names itself in what it logs", async () => {
    await expectLoggerContext(
      CorpusScriptorumEcclesiasticorumLatinorumLibraryService,
      {
        mocks: [IngestionRunService, LibrarySourcesService, LibraryService],
      },
    );
  });

  it("should initialize the provider instance", () => {
    expect(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    ).toBeDefined();
    expect(corpusScriptorumEcclesiasticorumLatinorumLibraryProvider.name).toBe(
      "corpus-scriptorum-ecclesiasticorum-latinorum",
    );
  });

  it("should check author and text filters", () => {
    const checkTextFilter = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        checkTextFilter: (
          options: undefined | { author?: string; text?: string },
          authorSlug: string,
          textSlug: string,
        ) => boolean;
      }
    ).checkTextFilter.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    expect(
      checkTextFilter({ author: "other" }, "vergil", "vergil/aeneid"),
    ).toBe(true);
    expect(
      checkTextFilter({ text: "vergil/georgics" }, "vergil", "vergil/aeneid"),
    ).toBe(true);
    expect(
      checkTextFilter({ author: "vergil" }, "vergil", "vergil/aeneid"),
    ).toBe(false);
  });

  it("should extract metadata and paragraphs from xml", () => {
    const page = cheerio.load(
      `<TEI>
        <titleStmt>
          <editor>Editor One</editor>
          <editor>Editor Two</editor>
        </titleStmt>
        <sourceDesc>
          <biblStruct>
            <publisher>Publisher</publisher>
            <date>1900</date>
          </biblStruct>
        </sourceDesc>
        <body>
          <p n="1">sample <note>ignore</note> content</p>
          <l>verse</l>
        </body>
      </TEI>`,
      { xml: true },
    );

    const getMetadata = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        getMetadata: (page: cheerio.CheerioAPI) => Record<string, string>;
      }
    ).getMetadata.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    const extractParagraphs = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        extractParagraphs: (page: cheerio.CheerioAPI) => string[];
      }
    ).extractParagraphs.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    const metadata = getMetadata(page);
    const paragraphs = extractParagraphs(page);

    expect(metadata).toStrictEqual(
      expect.objectContaining({
        editors: "Editor One, Editor Two",
        print_publication_date: "1900",
        publisher: "Publisher",
      }),
    );
    expect(paragraphs).toStrictEqual(["**1** sample content", "verse"]);
  });

  it("should skip empty paragraphs after note cleanup", () => {
    const page = cheerio.load(
      `<TEI>
        <body>
          <p><note>remove me</note></p>
          <p>kept line</p>
        </body>
      </TEI>`,
      { xml: true },
    );

    const extractParagraphs = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        extractParagraphs: (cheerioApi: cheerio.CheerioAPI) => string[];
      }
    ).extractParagraphs.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    const paragraphs = extractParagraphs(page);

    expect(paragraphs).toStrictEqual(["kept line"]);
  });

  it("should extract metadata using fallback sourceDesc selectors", () => {
    const page = cheerio.load(
      `<TEI>
        <titleStmt><editor>Editor</editor></titleStmt>
        <sourceDesc>
          <publisher>Fallback Publisher</publisher>
          <date>1899</date>
        </sourceDesc>
      </TEI>`,
      { xml: true },
    );

    const getMetadata = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        getMetadata: (cheerioApi: cheerio.CheerioAPI) => Record<string, string>;
      }
    ).getMetadata.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    const metadata = getMetadata(page);

    expect(metadata).toStrictEqual(
      expect.objectContaining({
        editors: "Editor",
        print_publication_date: "1899",
        publisher: "Fallback Publisher",
      }),
    );
  });

  it("should skip textpart div wrappers that contain child p or l nodes", () => {
    const page = cheerio.load(
      `<TEI>
        <body>
          <div type="textpart"><p>nested</p></div>
          <div type="textpart">outer text</div>
        </body>
      </TEI>`,
      { xml: true },
    );

    const extractParagraphs = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        extractParagraphs: (cheerioApi: cheerio.CheerioAPI) => string[];
      }
    ).extractParagraphs.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    const paragraphs = extractParagraphs(page);

    expect(paragraphs).toStrictEqual(["nested", "outer text"]);
  });

  it("should read the edition statement into metadata", () => {
    const page = cheerio.load(
      `<TEI><teiHeader><editionStmt><edition>First edition</edition></editionStmt></teiHeader></TEI>`,
      { xml: true },
    );
    const getMetadata = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        getMetadata: (page: cheerio.CheerioAPI) => Record<string, string>;
      }
    ).getMetadata.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    expect(getMetadata(page)).toStrictEqual({ edition: "First edition" });
  });

  it("should write CSEL collection and typed attributes to markdown frontmatter", () => {
    const buildCselTextContent = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        buildCselTextContent: (args: {
          authorSlug: string;
          metadata: Record<string, string>;
          paragraphs: string[];
          rawTitle: string;
          relativeSourcePath: string;
        }) => null | string;
      }
    ).buildCselTextContent.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    const markdown = buildCselTextContent({
      authorSlug: "vergil",
      metadata: {
        edition: "First edition",
        editors: "Editor One, Editor Two",
        print_publication_date: "1900",
        publisher: "Publisher",
      },
      paragraphs: ["sample content verse"],
      rawTitle: "Aeneid",
      relativeSourcePath: "data/aeneid.xml",
    });

    expect(markdown).toContain("collection: CSEL");
    expect(markdown).toContain("edition: First edition");
    expect(markdown).toContain("editors: Editor One, Editor Two");
    expect(markdown).toContain("print_year: 1900");
    expect(markdown).toContain("publisher: Publisher");
    expect(markdown).not.toContain("print_publication_date");
  });

  it("should build markdown content and return null for invalid text", () => {
    const buildCselTextContent = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        buildCselTextContent: (args: {
          authorSlug: string;
          metadata: Record<string, string>;
          paragraphs: string[];
          rawTitle: string;
          relativeSourcePath: string;
        }) => null | string;
      }
    ).buildCselTextContent.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    const markdown = buildCselTextContent({
      authorSlug: "vergil",
      metadata: { publisher: "Publisher" },
      paragraphs: ["sample content verse"],
      rawTitle: "Aeneid",
      relativeSourcePath: "data/aeneid.xml",
    });

    const invalid = buildCselTextContent({
      authorSlug: "vergil",
      metadata: {},
      paragraphs: ["12345"],
      rawTitle: "Aeneid",
      relativeSourcePath: "data/aeneid.xml",
    });

    expect(markdown).toContain("title: Aeneid");
    expect(markdown).toContain("source_url");
    expect(invalid).toBeNull();
  });

  it("should create text entity and attach source metadata", () => {
    const createCselTextEntity = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        createCselTextEntity: (args: {
          metadata: Record<string, string>;
          rawTitle: string;
          relativeSourcePath: string;
          titleSlug: string;
        }) => Text;
      }
    ).createCselTextEntity.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    const textEntity = createCselTextEntity({
      metadata: { publisher: "Publisher" },
      rawTitle: "Aeneid",
      relativeSourcePath: "data/aeneid.xml",
      titleSlug: "aeneid",
    });

    expect(textEntity.title).toBe("Aeneid");
    expect(textEntity.slug).toBe("aeneid");
    expect(textEntity.metadata).toStrictEqual(
      expect.objectContaining({
        publisher: "Publisher",
        sourceUrl: "data/aeneid.xml",
      }),
    );
  });

  it("should collect the stored xml paths and report when there are none", async () => {
    librarySources.listPaths.mockResolvedValueOnce([
      "data/aeneid.xml",
      "README.md",
    ]);
    const collectSourceXmlPaths = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        collectSourceXmlPaths: () => Promise<string[]>;
      }
    ).collectSourceXmlPaths.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    const paths = await collectSourceXmlPaths();
    librarySources.listPaths.mockResolvedValueOnce([]);
    const missing = await collectSourceXmlPaths();

    expect(paths).toStrictEqual(["data/aeneid.xml"]);
    expect(missing).toStrictEqual([]);
    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it("should parse source xml metadata and apply filters", async () => {
    librarySources.readContent.mockResolvedValueOnce(
      `<TEI><titleStmt><author>Vergil</author><title>Aeneid</title></titleStmt><body><p>sample</p></body></TEI>`,
    );

    const parseSourceXmlFile = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        parseSourceXmlFile: (args: {
          options: undefined | { author?: string; text?: string };
          xmlPath: string;
        }) => Promise<null | {
          $: cheerio.CheerioAPI;
          resolved: {
            authorSlug: string;
            metadata: Record<string, string>;
            rawAuthor: string;
            rawTitle: string;
            relativeSourcePath: string;
            textSlug: string;
            titleSlug: string;
          };
        }>;
      }
    ).parseSourceXmlFile.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    const parsed = await parseSourceXmlFile({
      options: { author: "vergil" },
      xmlPath: "data/aeneid.xml",
    });

    librarySources.readContent.mockResolvedValueOnce(
      `<TEI><titleStmt><author>Vergil</author><title>Aeneid</title></titleStmt><body><p>sample</p></body></TEI>`,
    );
    const filtered = await parseSourceXmlFile({
      options: { author: "other" },
      xmlPath: "/tmp/csel/data/aeneid.xml",
    });

    expect(parsed?.resolved.authorSlug).toBe("vergil");
    expect(parsed?.resolved.titleSlug).toBe("aeneid");
    expect(filtered).toBeNull();
  });

  it("should resolve missing author and title using unknown fallbacks", () => {
    const page = cheerio.load(`<TEI><titleStmt></titleStmt></TEI>`, {
      xml: true,
    });

    const resolveSourceXmlMetadata = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        resolveSourceXmlMetadata: (args: {
          $: cheerio.CheerioAPI;
          options: undefined | { author?: string; text?: string };
          xmlPath: string;
        }) => null | {
          authorSlug: string;
          metadata: Record<string, string>;
          rawAuthor: string;
          rawTitle: string;
          relativeSourcePath: string;
          textSlug: string;
          titleSlug: string;
        };
      }
    ).resolveSourceXmlMetadata.bind(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider,
    );

    const resolved = resolveSourceXmlMetadata({
      $: page,
      options: undefined,
      xmlPath: "/tmp/csel/data/unknown.xml",
    });

    expect(resolved).toStrictEqual(
      expect.objectContaining({
        authorSlug: "unknown-author",
        rawAuthor: "Unknown Author",
        rawTitle: "Unknown Title",
        titleSlug: "unknown-title",
      }),
    );
  });

  it("should reuse existing author from map when creating source entries", () => {
    const existingAuthor = new Author();
    existingAuthor.name = "Vergil";
    existingAuthor.slug = "vergil";
    existingAuthor.texts = [];

    const authorsMap = new Map<string, Author>([["vergil", existingAuthor]]);

    const author = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        getOrCreateAuthor: (args: {
          authorSlug: string;
          authorsMap: Map<string, Author>;
          rawAuthor: string;
          relativeSourcePath: string;
        }) => Author;
      }
    ).getOrCreateAuthor({
      authorSlug: "vergil",
      authorsMap,
      rawAuthor: "Vergil",
      relativeSourcePath: "data/aeneid.xml",
    });

    expect(author).toBe(existingAuthor);
    expect(authorsMap.size).toBe(1);
  });

  it("should stop processing source file when parsed metadata is null", async () => {
    const parseSourceXmlFileSpy = vi
      .spyOn(
        corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
          parseSourceXmlFile: (args: {
            options: undefined | { author?: string; text?: string };
            xmlPath: string;
          }) => Promise<null | Record<string, unknown>>;
        },
        "parseSourceXmlFile",
      )
      .mockResolvedValue(null);

    const addSourceTextForAuthorSpy = vi.spyOn(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        addSourceTextForAuthor: (args: {
          $: cheerio.CheerioAPI;
          author: Author;
          library: LoadedLibrary;
          resolved: {
            authorSlug: string;
            metadata: Record<string, string>;
            rawTitle: string;
            relativeSourcePath: string;
            titleSlug: string;
          };
        }) => boolean;
      },
      "addSourceTextForAuthor",
    );

    await (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        processSourceXmlFile: (args: {
          authorsMap: Map<string, Author>;
          index: number;
          library: LoadedLibrary;
          options: undefined | { author?: string; text?: string };
          totalFiles: number;
          xmlPath: string;
        }) => Promise<void>;
      }
    ).processSourceXmlFile({
      authorsMap: new Map(),
      index: 0,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      options: undefined,
      totalFiles: 1,
      xmlPath: "/tmp/csel/aeneid.xml",
    });

    expect(parseSourceXmlFileSpy).toHaveBeenCalledTimes(1);
    expect(addSourceTextForAuthorSpy).not.toHaveBeenCalled();
  });

  it("should log warning when processing source file throws", async () => {
    vi.spyOn(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        parseSourceXmlFile: (args: {
          options: undefined | { author?: string; text?: string };
          xmlPath: string;
        }) => Promise<null | Record<string, unknown>>;
      },
      "parseSourceXmlFile",
    ).mockRejectedValue(new Error("parse failure"));

    await (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        processSourceXmlFile: (args: {
          authorsMap: Map<string, Author>;
          index: number;
          library: LoadedLibrary;
          options: undefined | { author?: string; text?: string };
          totalFiles: number;
          xmlPath: string;
        }) => Promise<void>;
      }
    ).processSourceXmlFile({
      authorsMap: new Map(),
      index: 0,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      options: undefined,
      totalFiles: 1,
      xmlPath: "/tmp/csel/aeneid.xml",
    });

    expect(logger.warn).toHaveBeenCalledWith(
      "📜 Failed processing",
      undefined,
      expect.objectContaining({ xmlPath: "/tmp/csel/aeneid.xml" }),
    );
  });

  it("should process source file, append text, and log completion", async () => {
    vi.useFakeTimers();

    const page = cheerio.load(
      `<TEI><body><p>sample content verse</p></body></TEI>`,
      { xml: true },
    );

    vi.spyOn(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        parseSourceXmlFile: (args: {
          options: undefined | { author?: string; text?: string };
          xmlPath: string;
        }) => Promise<null | {
          $: cheerio.CheerioAPI;
          resolved: {
            authorSlug: string;
            metadata: Record<string, string>;
            rawAuthor: string;
            rawTitle: string;
            relativeSourcePath: string;
            textSlug: string;
            titleSlug: string;
          };
        }>;
      },
      "parseSourceXmlFile",
    ).mockResolvedValue({
      $: page,
      resolved: {
        authorSlug: "vergil",
        metadata: {},
        rawAuthor: "Vergil",
        rawTitle: "Aeneid",
        relativeSourcePath: "data/aeneid.xml",
        textSlug: "vergil/aeneid",
        titleSlug: "aeneid",
      },
    });

    vi.spyOn(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        addSourceTextForAuthor: (args: {
          $: cheerio.CheerioAPI;
          author: Author;
          library: LoadedLibrary;
          resolved: {
            authorSlug: string;
            metadata: Record<string, string>;
            rawTitle: string;
            relativeSourcePath: string;
            titleSlug: string;
          };
        }) => boolean;
      },
      "addSourceTextForAuthor",
    ).mockResolvedValue(true);

    const promise = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        processSourceXmlFile: (args: {
          authorsMap: Map<string, Author>;
          index: number;
          library: LoadedLibrary;
          options: undefined | { author?: string; text?: string };
          totalFiles: number;
          xmlPath: string;
        }) => Promise<void>;
      }
    ).processSourceXmlFile({
      authorsMap: new Map(),
      index: 0,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      options: undefined,
      totalFiles: 2,
      xmlPath: "/tmp/csel/aeneid.xml",
    });

    await vi.runAllTimersAsync();
    await promise;

    expect(logger.info).toHaveBeenCalledWith(
      "📜 Completed processing",
      undefined,
      expect.objectContaining({ xmlPath: "/tmp/csel/aeneid.xml" }),
    );

    vi.useRealTimers();
  });

  it("should warn and stop source processing when author text write returns false", async () => {
    const page = cheerio.load(`<TEI><body><p>sample</p></body></TEI>`, {
      xml: true,
    });

    vi.spyOn(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        parseSourceXmlFile: (args: {
          options: undefined | { author?: string; text?: string };
          xmlPath: string;
        }) => Promise<null | {
          $: cheerio.CheerioAPI;
          resolved: {
            authorSlug: string;
            metadata: Record<string, string>;
            rawAuthor: string;
            rawTitle: string;
            relativeSourcePath: string;
            textSlug: string;
            titleSlug: string;
          };
        }>;
      },
      "parseSourceXmlFile",
    ).mockResolvedValue({
      $: page,
      resolved: {
        authorSlug: "vergil",
        metadata: {},
        rawAuthor: "Vergil",
        rawTitle: "Aeneid",
        relativeSourcePath: "data/aeneid.xml",
        textSlug: "vergil/aeneid",
        titleSlug: "aeneid",
      },
    });

    vi.spyOn(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        addSourceTextForAuthor: (args: {
          $: cheerio.CheerioAPI;
          author: Author;
          library: LoadedLibrary;
          resolved: {
            authorSlug: string;
            metadata: Record<string, string>;
            rawTitle: string;
            relativeSourcePath: string;
            titleSlug: string;
          };
        }) => boolean;
      },
      "addSourceTextForAuthor",
    ).mockReturnValue(false);

    await (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        processSourceXmlFile: (args: {
          authorsMap: Map<string, Author>;
          index: number;
          library: LoadedLibrary;
          options: undefined | { author?: string; text?: string };
          totalFiles: number;
          xmlPath: string;
        }) => Promise<void>;
      }
    ).processSourceXmlFile({
      authorsMap: new Map(),
      index: 0,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      options: undefined,
      totalFiles: 1,
      xmlPath: "/tmp/csel/aeneid.xml",
    });

    expect(logger.warn).toHaveBeenCalledWith(
      "📜 Skipping empty or invalid text",
      undefined,
      {
        textSlug: "vergil/aeneid",
      },
    );
  });

  it("should return false from addSourceTextForAuthor when no paragraphs are extracted", () => {
    const library: LoadedLibrary = {
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    };
    const author = new Author();
    author.slug = "vergil";
    author.texts = [];

    vi.spyOn(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        extractParagraphs: (cheerioApi: cheerio.CheerioAPI) => string[];
      },
      "extractParagraphs",
    ).mockReturnValue([]);

    const success = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        addSourceTextForAuthor: (args: {
          $: cheerio.CheerioAPI;
          author: Author;
          library: LoadedLibrary;
          resolved: {
            authorSlug: string;
            metadata: Record<string, string>;
            rawTitle: string;
            relativeSourcePath: string;
            titleSlug: string;
          };
        }) => boolean;
      }
    ).addSourceTextForAuthor({
      $: cheerio.load(`<TEI></TEI>`, { xml: true }),
      author,
      library,
      resolved: {
        authorSlug: "vergil",
        metadata: {},
        rawTitle: "Aeneid",
        relativeSourcePath: "data/aeneid.xml",
        titleSlug: "aeneid",
      },
    });

    expect(success).toBe(false);
    expect(library.texts.size).toBe(0);
  });

  it("should write source text for author", () => {
    const library: LoadedLibrary = {
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    };
    const author = new Author();
    author.slug = "vergil";
    author.texts = [];

    const page = cheerio.load(
      `<TEI><body><p>sample content verse</p></body></TEI>`,
      {
        xml: true,
      },
    );

    const result = (
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        addSourceTextForAuthor: (args: {
          $: cheerio.CheerioAPI;
          author: Author;
          library: LoadedLibrary;
          resolved: {
            authorSlug: string;
            metadata: Record<string, string>;
            rawTitle: string;
            relativeSourcePath: string;
            titleSlug: string;
          };
        }) => boolean;
      }
    ).addSourceTextForAuthor({
      $: page,
      author,
      library,
      resolved: {
        authorSlug: "vergil",
        metadata: {},
        rawTitle: "Aeneid",
        relativeSourcePath: "data/aeneid.xml",
        titleSlug: "aeneid",
      },
    });

    expect(result).toBe(true);
    expect(library.texts.get("vergil/aeneid")).toContain(
      "sample content verse",
    );
  });

  it("should ingest xml files from local source cache", async () => {
    vi.spyOn(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        collectSourceXmlPaths: () => Promise<null | string[]>;
      },
      "collectSourceXmlPaths",
    ).mockResolvedValue(["/tmp/csel/aeneid.xml"]);

    vi.spyOn(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        processSourceXmlFile: (args: {
          authorsMap: Map<string, Author>;
          index: number;
          library: LoadedLibrary;
          options: undefined | { author?: string; text?: string };
          totalFiles: number;
          xmlPath: string;
        }) => Promise<void>;
      },
      "processSourceXmlFile",
    ).mockImplementation(async ({ authorsMap }): Promise<void> => {
      await Promise.resolve();
      const author = new Author();
      author.slug = "vergil";
      author.texts = [];
      authorsMap.set("vergil", author);
    });

    const authors =
      await corpusScriptorumEcclesiasticorumLatinorumLibraryProvider.ingest({
        kept: new Set(),
        texts: new Map(),
        unreadable: new Set(),
      });

    expect(authors).toHaveLength(1);
    expect(authors[0]?.slug).toBe("vergil");
  });

  it("should return empty authors when source xml collection fails", async () => {
    vi.spyOn(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        collectSourceXmlPaths: () => Promise<null | string[]>;
      },
      "collectSourceXmlPaths",
    ).mockResolvedValueOnce([]);

    const authors =
      await corpusScriptorumEcclesiasticorumLatinorumLibraryProvider.ingest({
        kept: new Set(),
        texts: new Map(),
        unreadable: new Set(),
      });

    expect(authors).toStrictEqual([]);
  });

  it("should skip undefined xml entries during ingest loop", async () => {
    vi.spyOn(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
        collectSourceXmlPaths: () => Promise<null | string[]>;
      },
      "collectSourceXmlPaths",
    ).mockResolvedValueOnce([
      undefined as unknown as string,
      "/tmp/csel/data/aeneid.xml",
    ]);

    const processSourceXmlFileSpy = vi
      .spyOn(
        corpusScriptorumEcclesiasticorumLatinorumLibraryProvider as unknown as {
          processSourceXmlFile: (args: {
            authorsMap: Map<string, Author>;
            index: number;
            library: LoadedLibrary;
            options: undefined | { author?: string; text?: string };
            totalFiles: number;
            xmlPath: string;
          }) => Promise<void>;
        },
        "processSourceXmlFile",
      )
      .mockResolvedValue(undefined);

    const authors =
      await corpusScriptorumEcclesiasticorumLatinorumLibraryProvider.ingest({
        kept: new Set(),
        texts: new Map(),
        unreadable: new Set(),
      });

    expect(processSourceXmlFileSpy).toHaveBeenCalledTimes(1);
    expect(processSourceXmlFileSpy).toHaveBeenCalledWith(
      expect.objectContaining({ xmlPath: "/tmp/csel/data/aeneid.xml" }),
    );
    expect(authors).toStrictEqual([]);
  });

  it.each([
    ["an unreadable file", undefined],
    ["a file that is not TEI", "<html/>"],
  ])("should mark a load with %s as not whole", async (_name, xml) => {
    librarySources.listPaths.mockResolvedValueOnce(["data/a-lat1.xml"]);
    if (xml === undefined) {
      librarySources.readContent.mockRejectedValueOnce(new Error("gone"));
    } else {
      librarySources.readContent.mockResolvedValueOnce(xml);
    }
    const library: LoadedLibrary = {
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    };

    await corpusScriptorumEcclesiasticorumLatinorumLibraryProvider.ingest(
      library,
    );

    expect(library.unreadable.size).toBeGreaterThan(0);
  });

  it("stops the load when the database fails to give a file", async () => {
    librarySources.listPaths.mockResolvedValueOnce(["data/a-lat1.xml"]);
    const failure = new QueryFailedError(
      "SELECT 1",
      [],
      new Error("Connection terminated"),
    );
    librarySources.readContent.mockRejectedValueOnce(failure);

    await expect(
      corpusScriptorumEcclesiasticorumLatinorumLibraryProvider.ingest({
        kept: new Set(),
        texts: new Map(),
        unreadable: new Set(),
      }),
    ).rejects.toBe(failure);
  });

  it("warns of a file it cannot parse, and goes on", async () => {
    librarySources.listPaths.mockResolvedValueOnce(["data/a-lat1.xml"]);
    librarySources.readContent.mockRejectedValueOnce(new Error("bad file"));

    await corpusScriptorumEcclesiasticorumLatinorumLibraryProvider.ingest({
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
