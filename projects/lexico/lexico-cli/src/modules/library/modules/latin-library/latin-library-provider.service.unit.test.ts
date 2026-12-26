import { createMock, type DeepMocked } from "@golevelup/ts-vitest";
import * as cheerio from "cheerio";
import { QueryFailedError } from "typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Author, Text } from "@codebase/lexico-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibraryService } from "../../library.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { LatinLibraryBuilderService } from "./latin-library-builder.service";
import { LatinLibraryProviderService } from "./latin-library-provider.service";

import type { LoadedLibrary } from "../../library.types";
import type { LoggerService } from "@codebase/observability";
import type { AnyNode } from "domhandler";

describe(LatinLibraryProviderService, () => {
  const logger: DeepMocked<LoggerService> = createMock<LoggerService>();

  const latinLibraryBuilder = {
    buildCategoryAuthor:
      vi.fn<
        (html: string, authorUrl: URL, $: cheerio.CheerioAPI) => Author | null
      >(),
    buildRootAuthors: vi.fn<(html: string) => Author[]>(),
    buildTextEntityForLink: vi.fn<(href: string, author: Author) => Text>(),
    buildWorkMarkdownContent: vi.fn<() => Record<string, unknown>>(),
    extractAuthorPageMetadata: vi.fn<() => Record<string, unknown>>(),
    findRawBookHeading:
      vi.fn<(anchorElement: AnyNode, $: cheerio.CheerioAPI) => string>(),
    getTextSlug: vi.fn<(work: Text, author: Author) => string>(),
    isExternalOrSelfLink:
      vi.fn<(absoluteUrl: string, authorUrlObject: URL) => boolean>(),
    isSkippedHref: vi.fn<(href: string) => boolean>(),
    isTextFileHref: vi.fn<(href: string) => boolean>(),
    parseWorkParagraphs: vi.fn<($work: cheerio.CheerioAPI) => string[]>(),
  } as unknown as LatinLibraryBuilderService;

  const librarySources = createMock<LibrarySourcesService>();

  const latinLibraryProvider = new LatinLibraryProviderService(
    latinLibraryBuilder,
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
    const { instance } = await buildTestingModule(LatinLibraryProviderService, {
      mocks: [
        IngestionRunService,
        LatinLibraryBuilderService,
        LibrarySourcesService,
        LibraryService,
      ],
    });

    expect(instance).toBeInstanceOf(LatinLibraryProviderService);
  });

  it("names itself in what it logs", async () => {
    await expectLoggerContext(LatinLibraryProviderService, {
      mocks: [
        IngestionRunService,
        LatinLibraryBuilderService,
        LibrarySourcesService,
        LibraryService,
      ],
    });
  });

  it("should initialize the provider instance", () => {
    expect(latinLibraryProvider).toBeDefined();
    expect(latinLibraryProvider.name).toBe("thelatinlibrary");
  });

  it("should add texts into grouped books", () => {
    const author = new Author();
    author.texts = [];

    const textEntity = new Text();
    textEntity.childTexts = [];
    textEntity.metadata = { sourceUrl: "aeneid.html" };
    textEntity.slug = "aeneid";
    textEntity.title = "Aeneid";
    textEntity.type = "text";

    (
      latinLibraryProvider as unknown as {
        addTextToBook: (args: {
          author: Author;
          book: string;
          booksMap: Map<string, Text>;
          textEntity: Text;
        }) => void;
      }
    ).addTextToBook({
      author,
      book: "Book I",
      booksMap: new Map<string, Text>(),
      textEntity,
    });

    expect(author.texts).toHaveLength(1);
    expect(author.texts[0]?.type).toBe("book");
    expect(author.texts[0]?.childTexts[0]?.title).toBe("Aeneid");
    expect(author.texts[0]?.childTexts[0]?.metadata).toStrictEqual(
      expect.objectContaining({ book: "Book I" }),
    );
  });

  it("should initialize metadata when adding text to book", () => {
    const author = new Author();
    author.texts = [];

    const textEntity = new Text();
    textEntity.childTexts = [];
    textEntity.slug = "georgics";
    textEntity.title = "Georgics";
    textEntity.type = "text";

    (
      latinLibraryProvider as unknown as {
        addTextToBook: (args: {
          author: Author;
          book: string;
          booksMap: Map<string, Text>;
          textEntity: Text;
        }) => void;
      }
    ).addTextToBook({
      author,
      book: "Book II",
      booksMap: new Map<string, Text>(),
      textEntity,
    });

    expect(textEntity.metadata).toStrictEqual({ book: "Book II" });
  });

  it("should cleanup author and child metadata", () => {
    const author = new Author();
    const childText = new Text();
    childText.metadata = { book: "Book I", sourceUrl: "aeneid.html" };
    childText.type = "text";

    const bookText = new Text();
    bookText.childTexts = [childText];
    bookText.metadata = { sourceUrl: "book.html" };
    bookText.type = "book";

    author.metadata = { nickname: "vergil", sourceUrl: "vergil.html" };
    author.texts = [bookText];

    (
      latinLibraryProvider as unknown as {
        cleanupAuthorMetadata: (author: Author) => void;
      }
    ).cleanupAuthorMetadata(author);

    expect(author.metadata["nickname"]).toBeUndefined();
    expect(childText.metadata["book"]).toBeUndefined();
  });

  it("should process text links and add book-grouped text", () => {
    const page = cheerio.load(
      `<h3>book i</h3><div><a href="aeneid.html">Aeneid</a></div>`,
    );
    const anchorElement = page("a").first().get(0);

    if (!anchorElement) {
      throw new Error("Expected anchor element");
    }

    const author = new Author();
    author.slug = "vergil";
    author.texts = [];

    latinLibraryBuilder.isSkippedHref = vi
      .fn<(href: string) => boolean>()
      .mockReturnValue(false);
    latinLibraryBuilder.isTextFileHref = vi
      .fn<(href: string) => boolean>()
      .mockReturnValue(true);
    latinLibraryBuilder.isExternalOrSelfLink = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue(false) as never;
    latinLibraryBuilder.findRawBookHeading = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue("book i") as never;

    const textEntity = new Text();
    textEntity.childTexts = [];
    textEntity.metadata = { sourceUrl: "aeneid.html" };
    textEntity.slug = "aeneid";
    textEntity.title = "Aeneid";
    textEntity.type = "text";

    latinLibraryBuilder.buildTextEntityForLink = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue(textEntity) as never;

    (
      latinLibraryProvider as unknown as {
        processTextLink: (args: {
          $: cheerio.CheerioAPI;
          anchor: Parameters<cheerio.CheerioAPI>[0];
          author: Author;
          authorUrlObject: URL;
          booksMap: Map<string, Text>;
        }) => void;
      }
    ).processTextLink({
      $: page,
      anchor: anchorElement,
      author,
      authorUrlObject: new URL("https://www.thelatinlibrary.com/vergil.html"),
      booksMap: new Map<string, Text>(),
    });

    expect(author.texts).toHaveLength(1);
    expect(author.texts[0]?.type).toBe("book");
    expect(author.texts[0]?.childTexts).toHaveLength(1);
  });

  it("should process author page without merging metadata when no additions found", async () => {
    const author = new Author();
    author.name = "Vergil";
    author.metadata = { nickname: "vergil", sourceUrl: "vergil.html" };
    author.slug = "vergil";
    author.texts = [];

    vi.spyOn(
      latinLibraryProvider as unknown as {
        readStoredPage: (urlString: string, host: string) => Promise<string>;
      },
      "readStoredPage",
    ).mockResolvedValue("<html><body></body></html>");

    latinLibraryBuilder.extractAuthorPageMetadata = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue({}) as never;

    const collectAuthorTextsSpy = vi
      .spyOn(
        latinLibraryProvider as unknown as {
          collectAuthorTexts: (args: { authorUrlObject: URL }) => void;
        },
        "collectAuthorTexts",
      )
      .mockImplementation(() => {});

    await (
      latinLibraryProvider as unknown as {
        processAuthorPage: (
          authorToProcess: Author,
          host: string,
        ) => Promise<void>;
      }
    ).processAuthorPage(author, "https://www.thelatinlibrary.com/");

    expect(author.metadata).toStrictEqual({
      nickname: "vergil",
      sourceUrl: "vergil.html",
    });
    expect(collectAuthorTextsSpy).toHaveBeenCalledTimes(1);
  });

  it("should merge additional author metadata when extracted metadata is non-empty", async () => {
    const author = new Author();
    author.name = "Vergil";
    author.metadata = { nickname: "vergil", sourceUrl: "vergil.html" };
    author.slug = "vergil";
    author.texts = [];

    vi.spyOn(
      latinLibraryProvider as unknown as {
        readStoredPage: (urlString: string, host: string) => Promise<string>;
      },
      "readStoredPage",
    ).mockResolvedValue("<html><body></body></html>");

    latinLibraryBuilder.extractAuthorPageMetadata = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue({ period: "Classical" }) as never;

    vi.spyOn(
      latinLibraryProvider as unknown as {
        collectAuthorTexts: (args: { authorUrlObject: URL }) => void;
      },
      "collectAuthorTexts",
    ).mockImplementation(() => {});

    await (
      latinLibraryProvider as unknown as {
        processAuthorPage: (
          authorToProcess: Author,
          host: string,
        ) => Promise<void>;
      }
    ).processAuthorPage(author, "https://www.thelatinlibrary.com/");

    expect(author.metadata).toStrictEqual({
      nickname: "vergil",
      period: "Classical",
      sourceUrl: "vergil.html",
    });
  });

  it("should skip invalid text links", () => {
    const page = cheerio.load(`<a href="index.html">Index</a>`);
    const anchorElement = page("a").first().get(0);

    if (!anchorElement) {
      throw new Error("Expected anchor element");
    }

    const author = new Author();
    author.slug = "vergil";
    author.texts = [];

    latinLibraryBuilder.isSkippedHref = vi
      .fn<(href: string) => boolean>()
      .mockReturnValue(true);

    (
      latinLibraryProvider as unknown as {
        processTextLink: (args: {
          $: cheerio.CheerioAPI;
          anchor: Parameters<cheerio.CheerioAPI>[0];
          author: Author;
          authorUrlObject: URL;
          booksMap: Map<string, Text>;
        }) => void;
      }
    ).processTextLink({
      $: page,
      anchor: anchorElement,
      author,
      authorUrlObject: new URL("https://www.thelatinlibrary.com/vergil.html"),
      booksMap: new Map<string, Text>(),
    });

    expect(author.texts).toHaveLength(0);
  });

  it("should skip processTextLink when href is missing", () => {
    const page = cheerio.load(`<a>No href</a>`);
    const anchorElement = page("a").first().get(0);

    if (!anchorElement) {
      throw new Error("Expected anchor element");
    }

    const author = new Author();
    author.slug = "vergil";
    author.texts = [];

    (
      latinLibraryProvider as unknown as {
        processTextLink: (args: {
          $: cheerio.CheerioAPI;
          anchor: Parameters<cheerio.CheerioAPI>[0];
          author: Author;
          authorUrlObject: URL;
          booksMap: Map<string, Text>;
        }) => void;
      }
    ).processTextLink({
      $: page,
      anchor: anchorElement,
      author,
      authorUrlObject: new URL("https://www.thelatinlibrary.com/vergil.html"),
      booksMap: new Map<string, Text>(),
    });

    expect(author.texts).toHaveLength(0);
  });

  it("should delegate root author building to the builder", () => {
    const author = new Author();
    author.slug = "vergil";
    author.texts = [];

    latinLibraryBuilder.buildRootAuthors = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue([author]) as never;

    const authors = (
      latinLibraryProvider as unknown as {
        buildRootAuthors: (html: string) => Author[];
      }
    ).buildRootAuthors("<html></html>");

    expect(authors).toStrictEqual([author]);
    expect(latinLibraryBuilder.buildRootAuthors).toHaveBeenCalledWith(
      "<html></html>",
    );
  });

  it("should delegate category author building to the builder", () => {
    const page = cheerio.load(
      `<table><tr><td><a href="vergil.html">Vergil</a></td></tr></table>`,
    );
    const anchorElement = page("a").first().get(0);

    if (!anchorElement) {
      throw new Error("Expected anchor element");
    }

    const author = new Author();
    author.slug = "vergil";
    author.texts = [];

    latinLibraryBuilder.buildCategoryAuthor = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue(author) as never;

    const result = (
      latinLibraryProvider as unknown as {
        buildCategoryAuthor: (
          anchorElement: AnyNode,
          cheerioApi: cheerio.CheerioAPI,
        ) => Author | null;
      }
    ).buildCategoryAuthor(anchorElement, page);

    expect(result).toBe(author);
    expect(latinLibraryBuilder.buildCategoryAuthor).toHaveBeenCalledWith(
      anchorElement,
      page,
    );
  });

  it("should skip processTextLink for external links", () => {
    const page = cheerio.load(`<a href="aeneid.html">Aeneid</a>`);
    const anchorElement = page("a").first().get(0);

    if (!anchorElement) {
      throw new Error("Expected anchor element");
    }

    const author = new Author();
    author.slug = "vergil";
    author.texts = [];

    latinLibraryBuilder.isSkippedHref = vi
      .fn<(href: string) => boolean>()
      .mockReturnValue(false);
    latinLibraryBuilder.isTextFileHref = vi
      .fn<(href: string) => boolean>()
      .mockReturnValue(true);
    latinLibraryBuilder.isExternalOrSelfLink = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue(true) as never;

    (
      latinLibraryProvider as unknown as {
        processTextLink: (args: {
          $: cheerio.CheerioAPI;
          anchor: Parameters<cheerio.CheerioAPI>[0];
          author: Author;
          authorUrlObject: URL;
          booksMap: Map<string, Text>;
        }) => void;
      }
    ).processTextLink({
      $: page,
      anchor: anchorElement,
      author,
      authorUrlObject: new URL("https://www.thelatinlibrary.com/vergil.html"),
      booksMap: new Map<string, Text>(),
    });

    expect(author.texts).toHaveLength(0);
  });

  it("should add text directly when no book heading exists", () => {
    const page = cheerio.load(`<a href="aeneid.html">Aeneid</a>`);
    const anchorElement = page("a").first().get(0);

    if (!anchorElement) {
      throw new Error("Expected anchor element");
    }

    const author = new Author();
    author.slug = "vergil";
    author.texts = [];

    latinLibraryBuilder.isSkippedHref = vi
      .fn<(href: string) => boolean>()
      .mockReturnValue(false);
    latinLibraryBuilder.isTextFileHref = vi
      .fn<(href: string) => boolean>()
      .mockReturnValue(true);
    latinLibraryBuilder.isExternalOrSelfLink = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue(false) as never;
    latinLibraryBuilder.findRawBookHeading = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue(undefined) as never;

    const textEntity = new Text();
    textEntity.type = "text";
    textEntity.title = "Aeneid";
    textEntity.slug = "aeneid";
    textEntity.metadata = { sourceUrl: "aeneid.html" };

    latinLibraryBuilder.buildTextEntityForLink = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue(textEntity) as never;

    (
      latinLibraryProvider as unknown as {
        processTextLink: (args: {
          $: cheerio.CheerioAPI;
          anchor: Parameters<cheerio.CheerioAPI>[0];
          author: Author;
          authorUrlObject: URL;
          booksMap: Map<string, Text>;
        }) => void;
      }
    ).processTextLink({
      $: page,
      anchor: anchorElement,
      author,
      authorUrlObject: new URL("https://www.thelatinlibrary.com/vergil.html"),
      booksMap: new Map<string, Text>(),
    });

    expect(author.texts).toHaveLength(1);
    expect(author.texts[0]?.type).toBe("text");
  });

  it("should skip writing work when no valid content exists", async () => {
    const author = new Author();
    author.slug = "vergil";

    const work = new Text();
    work.slug = "vergil/aeneid";
    work.title = "Aeneid";
    work.metadata = { sourceUrl: "aeneid.html" };

    const readStoredPageSpy = vi
      .spyOn(
        latinLibraryProvider as unknown as {
          readStoredPage: (urlString: string, host: string) => Promise<string>;
        },
        "readStoredPage",
      )
      .mockResolvedValue("<html><body></body></html>");

    latinLibraryBuilder.parseWorkParagraphs = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue([]) as never;

    const result = await (
      latinLibraryProvider as unknown as {
        writeWorkText: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          work: Text;
        }) => Promise<boolean>;
      }
    ).writeWorkText({
      author,
      host: "https://www.thelatinlibrary.com/",
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      work,
    });

    expect(result).toBe(false);
    expect(readStoredPageSpy).toHaveBeenCalledTimes(1);
  });

  it("should write work markdown when content is valid", async () => {
    const author = new Author();
    author.slug = "vergil";

    latinLibraryBuilder.getTextSlug = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue("vergil/aeneid") as never;

    const work = new Text();
    work.slug = "vergil/aeneid";
    work.title = "Aeneid";
    work.metadata = { sourceUrl: "aeneid.html" };

    vi.spyOn(
      latinLibraryProvider as unknown as {
        readStoredPage: (urlString: string, host: string) => Promise<string>;
      },
      "readStoredPage",
    ).mockResolvedValue("<html><body><p>arma virumque cano</p></body></html>");

    latinLibraryBuilder.parseWorkParagraphs = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue(["arma virumque cano"]) as never;
    latinLibraryBuilder.buildWorkMarkdownContent = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue("# Aeneid\n\narma virumque cano") as never;

    const library: LoadedLibrary = {
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    };
    const result = await (
      latinLibraryProvider as unknown as {
        writeWorkText: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          work: Text;
        }) => Promise<boolean>;
      }
    ).writeWorkText({
      author,
      host: "https://www.thelatinlibrary.com/",
      library,
      work,
    });

    expect(result).toBe(true);
    expect([...library.texts]).toStrictEqual([
      ["vergil/aeneid", "# Aeneid\n\narma virumque cano"],
    ]);
  });

  it("should process work and log completion progress", async () => {
    latinLibraryBuilder.getTextSlug = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue("vergil/aeneid") as never;

    vi.spyOn(
      latinLibraryProvider as unknown as {
        writeWorkText: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          work: Text;
        }) => Promise<boolean>;
      },
      "writeWorkText",
    ).mockResolvedValue(true);

    const author = new Author();
    author.slug = "vergil";

    const work = new Text();
    work.slug = "vergil/aeneid";
    work.title = "Aeneid";

    await (
      latinLibraryProvider as unknown as {
        processWork: (args: {
          author: Author;
          host: string;
          index: number;
          library: LoadedLibrary;
          textFilter: string | undefined;
          total: number;
          work: Text;
        }) => Promise<void>;
      }
    ).processWork({
      author,
      host: "https://www.thelatinlibrary.com/",
      index: 0,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      textFilter: undefined,
      total: 2,
      work,
    });

    expect((logger.info as ReturnType<typeof vi.fn>).mock.calls).toStrictEqual(
      expect.arrayContaining([
        ["📜 Starting work", undefined, { textSlug: "vergil/aeneid" }],
        [
          "📜 Completed work",
          undefined,
          { current: 1, percent: 50, textSlug: "vergil/aeneid", total: 2 },
        ],
      ]),
    );
  });

  it("should stop processWork before completion log when writeWorkText returns false", async () => {
    latinLibraryBuilder.getTextSlug = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue("vergil/aeneid") as never;

    vi.spyOn(
      latinLibraryProvider as unknown as {
        writeWorkText: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          work: Text;
        }) => Promise<boolean>;
      },
      "writeWorkText",
    ).mockResolvedValue(false);

    const author = new Author();
    author.slug = "vergil";

    const work = new Text();
    work.slug = "vergil/aeneid";
    work.title = "Aeneid";

    await (
      latinLibraryProvider as unknown as {
        processWork: (args: {
          author: Author;
          host: string;
          index: number;
          library: LoadedLibrary;
          textFilter: string | undefined;
          total: number;
          work: Text;
        }) => Promise<void>;
      }
    ).processWork({
      author,
      host: "https://www.thelatinlibrary.com/",
      index: 0,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      textFilter: undefined,
      total: 2,
      work,
    });

    expect((logger.info as ReturnType<typeof vi.fn>).mock.calls).toStrictEqual(
      expect.arrayContaining([
        ["📜 Starting work", undefined, { textSlug: "vergil/aeneid" }],
      ]),
    );
    expect(
      (logger.info as ReturnType<typeof vi.fn>).mock.calls,
    ).not.toStrictEqual(
      expect.arrayContaining([
        [
          "📜 Completed work",
          undefined,
          { current: 1, percent: 50, textSlug: "vergil/aeneid", total: 2 },
        ],
      ]),
    );
  });

  it("should skip processWork when text filter does not match", async () => {
    latinLibraryBuilder.getTextSlug = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue("vergil/aeneid") as never;

    const writeWorkTextSpy = vi.spyOn(
      latinLibraryProvider as unknown as {
        writeWorkText: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          work: Text;
        }) => Promise<boolean>;
      },
      "writeWorkText",
    );

    const author = new Author();
    author.slug = "vergil";

    const work = new Text();
    work.slug = "vergil/aeneid";
    work.title = "Aeneid";

    await (
      latinLibraryProvider as unknown as {
        processWork: (args: {
          author: Author;
          host: string;
          index: number;
          library: LoadedLibrary;
          textFilter: string | undefined;
          total: number;
          work: Text;
        }) => Promise<void>;
      }
    ).processWork({
      author,
      host: "https://www.thelatinlibrary.com/",
      index: 0,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      textFilter: "vergil/georgics",
      total: 2,
      work,
    });

    expect(writeWorkTextSpy).not.toHaveBeenCalled();
  });

  it("should log error when processWork write step throws", async () => {
    latinLibraryBuilder.getTextSlug = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue("vergil/aeneid") as never;

    vi.spyOn(
      latinLibraryProvider as unknown as {
        writeWorkText: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          work: Text;
        }) => Promise<boolean>;
      },
      "writeWorkText",
    ).mockRejectedValue(new Error("boom"));

    const author = new Author();
    author.slug = "vergil";

    const work = new Text();
    work.slug = "vergil/aeneid";
    work.title = "Aeneid";

    await (
      latinLibraryProvider as unknown as {
        processWork: (args: {
          author: Author;
          host: string;
          index: number;
          library: LoadedLibrary;
          textFilter: string | undefined;
          total: number;
          work: Text;
        }) => Promise<void>;
      }
    ).processWork({
      author,
      host: "https://www.thelatinlibrary.com/",
      index: 0,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      textFilter: undefined,
      total: 2,
      work,
    });

    expect((logger.error as ReturnType<typeof vi.fn>).mock.calls).toStrictEqual(
      expect.arrayContaining([
        [
          "📕 Failed fetching work",
          expect.any(String),
          { textSlug: "vergil/aeneid", title: "Aeneid" },
        ],
      ]),
    );
  });

  it("should log the reason when processWork rejects with non-Error", async () => {
    latinLibraryBuilder.getTextSlug = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue("vergil/aeneid") as never;

    vi.spyOn(
      latinLibraryProvider as unknown as {
        writeWorkText: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          work: Text;
        }) => Promise<boolean>;
      },
      "writeWorkText",
    ).mockRejectedValue("boom");

    const author = new Author();
    author.slug = "vergil";

    const work = new Text();
    work.slug = "vergil/aeneid";
    work.title = "Aeneid";

    await (
      latinLibraryProvider as unknown as {
        processWork: (args: {
          author: Author;
          host: string;
          index: number;
          library: LoadedLibrary;
          textFilter: string | undefined;
          total: number;
          work: Text;
        }) => Promise<void>;
      }
    ).processWork({
      author,
      host: "https://www.thelatinlibrary.com/",
      index: 0,
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      textFilter: undefined,
      total: 2,
      work,
    });

    expect(logger.error).toHaveBeenCalledWith(
      "📕 Failed fetching work",
      "boom",
      { textSlug: "vergil/aeneid", title: "Aeneid" },
    );
  });

  it.each([
    ["", ["index.html"]],
    ["authors/", ["authors/index.html"]],
    ["/vergil/aeneid.html", ["vergil/aeneid.html"]],
    ["addison", ["addison", "addison/index.html"]],
  ])("should read the stored page of %j", async (href, asked) => {
    librarySources.findContent.mockReset();
    librarySources.findContent.mockImplementation(
      async (_source, pagePath) =>
        await Promise.resolve(
          pagePath === asked.at(-1) ? "<html></html>" : null,
        ),
    );

    const page = await (
      latinLibraryProvider as unknown as {
        readStoredPage: (urlString: string, host: string) => Promise<string>;
      }
    ).readStoredPage(
      `https://www.thelatinlibrary.com/${href}`,
      "https://www.thelatinlibrary.com/",
    );

    expect(page).toBe("<html></html>");
    expect(librarySources.findContent.mock.calls).toStrictEqual(
      asked.map((pagePath) => ["latin-library", pagePath]),
    );
  });

  it("should fail when a page is not stored", async () => {
    librarySources.findContent.mockResolvedValue(null);

    await expect(
      (
        latinLibraryProvider as unknown as {
          readStoredPage: (urlString: string, host: string) => Promise<string>;
        }
      ).readStoredPage(
        "https://www.thelatinlibrary.com/gone.html",
        "https://www.thelatinlibrary.com/",
      ),
    ).rejects.toThrow("No stored page gone.html");
  });

  it("should resolve links on a directory-style author page against that directory", async () => {
    const author = new Author();
    author.name = "Addison";
    author.metadata = { nickname: "addison", sourceUrl: "addison" };
    author.slug = "addison";
    author.texts = [];

    vi.spyOn(
      latinLibraryProvider as unknown as {
        readStoredPage: (urlString: string, host: string) => Promise<string>;
      },
      "readStoredPage",
    ).mockResolvedValue("<html><body></body></html>");
    latinLibraryBuilder.extractAuthorPageMetadata = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue({}) as never;
    const collectAuthorTextsSpy = vi
      .spyOn(
        latinLibraryProvider as unknown as {
          collectAuthorTexts: (args: { authorUrlObject: URL }) => void;
        },
        "collectAuthorTexts",
      )
      .mockImplementation(() => {});

    await (
      latinLibraryProvider as unknown as {
        processAuthorPage: (
          authorToProcess: Author,
          host: string,
        ) => Promise<void>;
      }
    ).processAuthorPage(author, "https://www.thelatinlibrary.com/");

    expect(collectAuthorTextsSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        authorUrlObject: expect.objectContaining({
          pathname: "/addison/",
        }) as URL,
      }),
    );
  });

  it("should add fallback text when author has no links", () => {
    const author = new Author();
    author.metadata = { nickname: "Vergil", sourceUrl: "vergil.html" };
    author.texts = [];

    const library: LoadedLibrary = {
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    };

    (
      latinLibraryProvider as unknown as {
        collectAuthorTexts: (args: {
          $: cheerio.CheerioAPI;
          author: Author;
          authorUrlObject: URL;
          library: LoadedLibrary;
        }) => void;
      }
    ).collectAuthorTexts({
      $: cheerio.load("<html><body></body></html>"),
      author,
      authorUrlObject: new URL("https://www.thelatinlibrary.com/vergil.html"),
      library,
    });

    expect(library.kept).toStrictEqual(new Set([author.slug]));
    expect(author.texts).toHaveLength(1);
    expect(author.texts[0]?.title).toBe("Vergil");
    expect(author.texts[0]?.metadata).toStrictEqual(
      expect.objectContaining({
        sourceUrl: "https://www.thelatinlibrary.com/vergil.html",
      }),
    );
  });

  it("should cleanup book metadata on direct text entries", () => {
    const author = new Author();
    author.metadata = null;

    const text = new Text();
    text.metadata = { book: "Book I", sourceUrl: "georgics.html" };
    text.slug = "georgics";
    text.title = "Georgics";
    text.type = "text";

    author.texts = [text];

    (
      latinLibraryProvider as unknown as {
        cleanupAuthorMetadata: (author: Author) => void;
      }
    ).cleanupAuthorMetadata(author);

    expect(text.metadata).toStrictEqual({ sourceUrl: "georgics.html" });
  });

  it("should skip cleanup when child and direct text metadata are missing", () => {
    const author = new Author();
    author.metadata = { nickname: "Vergil" };

    const childText = new Text();
    childText.metadata = null;
    childText.slug = "aeneid";
    childText.title = "Aeneid";
    childText.type = "text";

    const bookText = new Text();
    bookText.childTexts = [childText];
    bookText.type = "book";

    const directText = new Text();
    directText.metadata = null;
    directText.slug = "georgics";
    directText.title = "Georgics";
    directText.type = "text";

    author.texts = [bookText, directText];

    (
      latinLibraryProvider as unknown as {
        cleanupAuthorMetadata: (authorToClean: Author) => void;
      }
    ).cleanupAuthorMetadata(author);

    expect(author.metadata["nickname"]).toBeUndefined();
    expect(childText.metadata).toBeNull();
    expect(directText.metadata).toBeNull();
  });

  it("should process each anchor while collecting author texts", () => {
    const author = new Author();
    author.metadata = { nickname: "Vergil", sourceUrl: "vergil.html" };
    author.slug = "vergil";
    author.texts = [new Text()];

    const page = cheerio.load(`
      <body>
        <a href="aeneid.html">Aeneid</a>
        <a href="georgics.html">Georgics</a>
      </body>
    `);

    const processTextLinkSpy = vi
      .spyOn(
        latinLibraryProvider as unknown as {
          processTextLink: (args: {
            $: cheerio.CheerioAPI;
            anchor: AnyNode;
            author: Author;
            authorUrlObject: URL;
            booksMap: Map<string, Text>;
          }) => void;
        },
        "processTextLink",
      )
      .mockImplementation(() => {});

    (
      latinLibraryProvider as unknown as {
        collectAuthorTexts: (args: {
          $: cheerio.CheerioAPI;
          author: Author;
          authorUrlObject: URL;
        }) => void;
      }
    ).collectAuthorTexts({
      $: page,
      author,
      authorUrlObject: new URL("https://www.thelatinlibrary.com/vergil.html"),
    });

    expect(processTextLinkSpy).toHaveBeenCalledTimes(2);
  });

  it("should expand category authors from category pages", async () => {
    const categoryAuthor = new Author();
    categoryAuthor.metadata = {
      nickname: "Category",
      sourceUrl: "christian.html",
    };
    categoryAuthor.slug = "category";
    categoryAuthor.texts = [];

    const expandedAuthor = new Author();
    expandedAuthor.metadata = { nickname: "Expanded", sourceUrl: "exp.html" };
    expandedAuthor.slug = "expanded";
    expandedAuthor.texts = [];

    vi.spyOn(
      latinLibraryProvider as unknown as {
        readStoredPage: (urlString: string, host: string) => Promise<string>;
      },
      "readStoredPage",
    ).mockResolvedValue(
      `<table><tr><td><a href="exp.html">Expanded</a></td></tr></table>`,
    );

    latinLibraryBuilder.buildCategoryAuthor = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue(expandedAuthor) as never;

    const authors = await (
      latinLibraryProvider as unknown as {
        expandCategoryAuthors: (
          rootAuthors: Author[],
          host: string,
          library: LoadedLibrary,
        ) => Promise<Author[]>;
      }
    ).expandCategoryAuthors(
      [categoryAuthor],
      "https://www.thelatinlibrary.com/",
      { kept: new Set(), texts: new Map(), unreadable: new Set() },
    );

    expect(authors).toHaveLength(1);
    expect(authors[0]?.slug).toBe("expanded");
  });

  it("should skip null category author results during expansion", async () => {
    const categoryAuthor = new Author();
    categoryAuthor.metadata = {
      nickname: "Category",
      sourceUrl: "christian.html",
    };
    categoryAuthor.slug = "category";
    categoryAuthor.texts = [];

    vi.spyOn(
      latinLibraryProvider as unknown as {
        readStoredPage: (urlString: string, host: string) => Promise<string>;
      },
      "readStoredPage",
    ).mockResolvedValue(
      `<table><tr><td><a href="exp.html">Expanded</a></td></tr></table>`,
    );

    latinLibraryBuilder.buildCategoryAuthor = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue(null) as never;

    const authors = await (
      latinLibraryProvider as unknown as {
        expandCategoryAuthors: (
          rootAuthors: Author[],
          host: string,
          library: LoadedLibrary,
        ) => Promise<Author[]>;
      }
    ).expandCategoryAuthors(
      [categoryAuthor],
      "https://www.thelatinlibrary.com/",
      { kept: new Set(), texts: new Map(), unreadable: new Set() },
    );

    expect(authors).toStrictEqual([]);
  });

  it("should keep non-category authors without category expansion", async () => {
    const directAuthor = new Author();
    directAuthor.metadata = {
      nickname: "Vergil",
      sourceUrl: "vergil.html",
    };
    directAuthor.slug = "vergil";
    directAuthor.texts = [];

    const buildCategoryAuthorSpy = vi.spyOn(
      latinLibraryProvider as unknown as {
        buildCategoryAuthor: (
          anchorElement: AnyNode,
          cheerioApi: cheerio.CheerioAPI,
        ) => Author | null;
      },
      "buildCategoryAuthor",
    );

    const authors = await (
      latinLibraryProvider as unknown as {
        expandCategoryAuthors: (
          rootAuthors: Author[],
          host: string,
        ) => Promise<Author[]>;
      }
    ).expandCategoryAuthors([directAuthor], "https://www.thelatinlibrary.com/");

    expect(authors).toHaveLength(1);
    expect(authors[0]).toBe(directAuthor);
    expect(buildCategoryAuthorSpy).not.toHaveBeenCalled();
  });

  it("should skip writeAuthorTexts when author option does not match", async () => {
    const processWorkSpy = vi.spyOn(
      latinLibraryProvider as unknown as {
        processWork: (args: {
          author: Author;
          host: string;
          index: number;
          library: LoadedLibrary;
          textFilter: string | undefined;
          total: number;
          work: Text;
        }) => Promise<void>;
      },
      "processWork",
    );

    const author = new Author();
    author.slug = "vergil";
    author.texts = [];

    await (
      latinLibraryProvider as unknown as {
        writeAuthorTexts: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
        }) => Promise<void>;
      }
    ).writeAuthorTexts({
      author,
      host: "https://www.thelatinlibrary.com/",
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      options: { author: "other" },
    });

    expect(processWorkSpy).not.toHaveBeenCalled();
  });

  it("should write and flatten author texts when options author matches", async () => {
    const processWorkSpy = vi
      .spyOn(
        latinLibraryProvider as unknown as {
          processWork: (args: {
            author: Author;
            host: string;
            index: number;
            library: LoadedLibrary;
            textFilter: string | undefined;
            total: number;
            work: Text;
          }) => Promise<void>;
        },
        "processWork",
      )
      .mockResolvedValue(undefined);

    const bookWork = new Text();
    bookWork.slug = "vergil/aeneid";
    bookWork.title = "Aeneid";
    bookWork.type = "text";

    const directWork = new Text();
    directWork.slug = "vergil/georgics";
    directWork.title = "Georgics";
    directWork.type = "text";

    const book = new Text();
    book.type = "book";
    book.childTexts = [bookWork];

    const author = new Author();
    author.slug = "vergil";
    author.texts = [book, directWork];

    await (
      latinLibraryProvider as unknown as {
        writeAuthorTexts: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
        }) => Promise<void>;
      }
    ).writeAuthorTexts({
      author,
      host: "https://www.thelatinlibrary.com/",
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
      options: { author: "vergil", text: "vergil/aeneid" },
    });

    expect(processWorkSpy).toHaveBeenCalledTimes(2);
    expect(processWorkSpy).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        index: 0,
        textFilter: "vergil/aeneid",
        total: 2,
        work: bookWork,
      }),
    );
    expect(processWorkSpy).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        index: 1,
        textFilter: "vergil/aeneid",
        total: 2,
        work: directWork,
      }),
    );
  });

  it("should write author texts without filter options", async () => {
    const processWorkSpy = vi
      .spyOn(
        latinLibraryProvider as unknown as {
          processWork: (args: {
            author: Author;
            host: string;
            index: number;
            library: LoadedLibrary;
            textFilter: string | undefined;
            total: number;
            work: Text;
          }) => Promise<void>;
        },
        "processWork",
      )
      .mockResolvedValue(undefined);

    const directWork = new Text();
    directWork.slug = "vergil/georgics";
    directWork.title = "Georgics";
    directWork.type = "text";

    const author = new Author();
    author.slug = "vergil";
    author.texts = [directWork];

    await (
      latinLibraryProvider as unknown as {
        writeAuthorTexts: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
        }) => Promise<void>;
      }
    ).writeAuthorTexts({
      author,
      host: "https://www.thelatinlibrary.com/",
      library: { kept: new Set(), texts: new Map(), unreadable: new Set() },
    });

    expect(processWorkSpy).toHaveBeenCalledTimes(1);
    expect(processWorkSpy).toHaveBeenCalledWith(
      expect.objectContaining({ textFilter: undefined, total: 1 }),
    );
  });

  it("should ingest from cache and cleanup metadata", async () => {
    librarySources.findContent.mockResolvedValue("<html></html>");

    const author = new Author();
    author.metadata = { nickname: "vergil", sourceUrl: "vergil.html" };
    author.slug = "vergil";
    author.texts = [];

    vi.spyOn(
      latinLibraryProvider as unknown as {
        buildRootAuthors: (html: string) => Author[];
      },
      "buildRootAuthors",
    ).mockReturnValue([author]);

    vi.spyOn(
      latinLibraryProvider as unknown as {
        expandCategoryAuthors: (
          rootAuthors: Author[],
          host: string,
        ) => Promise<Author[]>;
      },
      "expandCategoryAuthors",
    ).mockResolvedValue([author]);

    vi.spyOn(
      latinLibraryProvider as unknown as {
        processAuthorPage: (author: Author, host: string) => Promise<void>;
      },
      "processAuthorPage",
    ).mockResolvedValue(undefined);

    vi.spyOn(
      latinLibraryProvider as unknown as {
        writeAuthorTexts: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
        }) => Promise<void>;
      },
      "writeAuthorTexts",
    ).mockResolvedValue(undefined);

    const authors = await latinLibraryProvider.ingest(
      { kept: new Set(), texts: new Map(), unreadable: new Set() },
      { author: "vergil" },
    );

    expect(authors).toHaveLength(1);
    expect(authors[0]?.metadata?.["nickname"]).toBeUndefined();
  });

  it("should ingest without options and call writeAuthorTexts without options", async () => {
    librarySources.findContent.mockResolvedValue("<html></html>");

    const authorWithNickname = new Author();
    authorWithNickname.metadata = {
      nickname: "Vergil",
      sourceUrl: "vergil.html",
    };
    authorWithNickname.slug = "vergil";
    authorWithNickname.texts = [];

    const authorWithoutNickname = new Author();
    authorWithoutNickname.metadata = { sourceUrl: "unknown.html" };
    authorWithoutNickname.slug = "unknown";
    authorWithoutNickname.texts = [];

    vi.spyOn(
      latinLibraryProvider as unknown as {
        buildRootAuthors: (html: string) => Author[];
      },
      "buildRootAuthors",
    ).mockReturnValue([authorWithNickname, authorWithoutNickname]);

    vi.spyOn(
      latinLibraryProvider as unknown as {
        expandCategoryAuthors: (
          rootAuthors: Author[],
          host: string,
        ) => Promise<Author[]>;
      },
      "expandCategoryAuthors",
    ).mockResolvedValue([authorWithNickname, authorWithoutNickname]);

    vi.spyOn(
      latinLibraryProvider as unknown as {
        processAuthorPage: (author: Author, host: string) => Promise<void>;
      },
      "processAuthorPage",
    ).mockResolvedValue(undefined);

    const writeAuthorTextsSpy = vi
      .spyOn(
        latinLibraryProvider as unknown as {
          writeAuthorTexts: (args: {
            author: Author;
            host: string;
            library: LoadedLibrary;
            options?: { author?: string; text?: string };
          }) => Promise<void>;
        },
        "writeAuthorTexts",
      )
      .mockResolvedValue(undefined);

    await latinLibraryProvider.ingest({
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    });

    expect(writeAuthorTextsSpy).toHaveBeenCalledTimes(2);

    for (const callArguments of writeAuthorTextsSpy.mock.calls) {
      const argumentObject = callArguments[0];

      expect(argumentObject.options).toBeUndefined();
    }
  });

  it("should only process matching author metadata when ingest receives author option", async () => {
    librarySources.findContent.mockResolvedValue("<html></html>");

    const vergil = new Author();
    vergil.metadata = { nickname: "Vergil", sourceUrl: "vergil.html" };
    vergil.slug = "vergil";
    vergil.texts = [];

    const cicero = new Author();
    cicero.metadata = { nickname: "Cicero", sourceUrl: "cicero.html" };
    cicero.slug = "cicero";
    cicero.texts = [];

    vi.spyOn(
      latinLibraryProvider as unknown as {
        buildRootAuthors: (html: string) => Author[];
      },
      "buildRootAuthors",
    ).mockReturnValue([vergil, cicero]);

    vi.spyOn(
      latinLibraryProvider as unknown as {
        expandCategoryAuthors: (
          rootAuthors: Author[],
          host: string,
        ) => Promise<Author[]>;
      },
      "expandCategoryAuthors",
    ).mockResolvedValue([vergil, cicero]);

    const processAuthorPageSpy = vi
      .spyOn(
        latinLibraryProvider as unknown as {
          processAuthorPage: (author: Author, host: string) => Promise<void>;
        },
        "processAuthorPage",
      )
      .mockResolvedValue(undefined);

    vi.spyOn(
      latinLibraryProvider as unknown as {
        writeAuthorTexts: (args: {
          author: Author;
          host: string;
          library: LoadedLibrary;
          options?: { author?: string; text?: string };
        }) => Promise<void>;
      },
      "writeAuthorTexts",
    ).mockResolvedValue(undefined);

    await latinLibraryProvider.ingest(
      { kept: new Set(), texts: new Map(), unreadable: new Set() },
      { author: "vergil" },
    );

    expect(processAuthorPageSpy).toHaveBeenCalledTimes(1);
    expect(processAuthorPageSpy).toHaveBeenCalledWith(
      expect.objectContaining({ slug: "vergil" }),
      "https://www.thelatinlibrary.com/",
      expect.anything(),
    );
  });

  it.each([
    ["a work page is not stored", "aeneid.html"],
    ["a work has no source URL", undefined],
  ])("should keep the work's stored text when %s", async (_name, sourceUrl) => {
    latinLibraryBuilder.getTextSlug = vi
      .fn<(...parameters: unknown[]) => unknown>()
      .mockReturnValue("vergil/aeneid") as never;
    librarySources.findContent.mockResolvedValue(null);
    const work = new Text();
    work.title = "Aeneid";
    work.metadata = sourceUrl === undefined ? {} : { sourceUrl };
    const library: LoadedLibrary = {
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    };

    await (
      latinLibraryProvider as unknown as {
        processWork: (args: Record<string, unknown>) => Promise<void>;
      }
    ).processWork({
      author: new Author(),
      host: "https://www.thelatinlibrary.com/",
      index: 0,
      library,
      textFilter: undefined,
      total: 1,
      work,
    });

    expect(library.kept).toStrictEqual(new Set(["vergil/aeneid"]));
  });

  it.each(["expandCategoryAuthors" as const, "processAuthorPage" as const])(
    "turns removal off in %s for an author without a page",
    async (step) => {
      const author = new Author();
      author.slug = "vergil";
      author.metadata = { nickname: "Vergil" };
      const library: LoadedLibrary = {
        kept: new Set(),
        texts: new Map(),
        unreadable: new Set(),
      };
      const provider = latinLibraryProvider as unknown as Record<
        typeof step,
        (
          authors: Author | Author[],
          host: string,
          library: LoadedLibrary,
        ) => Promise<unknown>
      >;

      await provider[step](
        step === "expandCategoryAuthors" ? [author] : author,
        "https://www.thelatinlibrary.com/",
        library,
      );

      expect(library.unreadable).toStrictEqual(new Set(["no page for vergil"]));
    },
  );

  describe("a work that cannot be read", () => {
    /** Processes one work whose stored page is at `aeneid.html`. */
    async function processWork(library: LoadedLibrary): Promise<void> {
      latinLibraryBuilder.getTextSlug = vi
        .fn<LatinLibraryBuilderService["getTextSlug"]>()
        .mockReturnValue("vergil/aeneid");
      const work = new Text();
      work.metadata = { sourceUrl: "aeneid.html" };
      work.slug = "vergil/aeneid";

      await (
        latinLibraryProvider as unknown as {
          processWork: (args: object) => Promise<void>;
        }
      ).processWork({
        author: Object.assign(new Author(), { slug: "vergil" }),
        host: "https://www.thelatinlibrary.com/",
        index: 0,
        library,
        total: 1,
        work,
      });
    }

    it("stops the load when the database fails", async () => {
      const failure = new QueryFailedError(
        "SELECT 1",
        [],
        new Error("Connection terminated"),
      );
      librarySources.findContent.mockRejectedValueOnce(failure);

      await expect(
        processWork({
          kept: new Set(),
          texts: new Map(),
          unreadable: new Set(),
        }),
      ).rejects.toBe(failure);
    });

    it("skips a work whose page cannot be parsed, keeping its text", async () => {
      librarySources.findContent.mockResolvedValueOnce("<p>arma</p>");
      latinLibraryBuilder.parseWorkParagraphs = vi
        .fn<LatinLibraryBuilderService["parseWorkParagraphs"]>()
        .mockImplementation(() => {
          throw new Error("no paragraphs");
        });
      const library: LoadedLibrary = {
        kept: new Set(),
        texts: new Map(),
        unreadable: new Set(),
      };

      await processWork(library);

      expect(library.kept.size).toBe(1);
      expect(logger.error).toHaveBeenCalledWith(
        "📕 Failed fetching work",
        expect.stringContaining("no paragraphs"),
        expect.objectContaining({ textSlug: "vergil/aeneid" }),
      );
    });
  });
});
