import { createMock, type DeepMocked } from "@golevelup/ts-vitest";
import { QueryFailedError } from "typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { type Author, Text } from "@codebase/lexico-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  emptyLibrary,
  LATIN_HOST,
} from "../../../../../testing/library-sources";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibraryService } from "../../library.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { LatinLibraryBuilderService } from "./latin-library-builder.service";
import { LatinLibraryProviderService } from "./latin-library-provider.service";

import type { LoadedLibrary } from "../../library.types";
import type { LoggerService } from "@codebase/observability";

const mocks = [
  IngestionRunService,
  LatinLibraryBuilderService,
  LibrarySourcesService,
  LibraryService,
];

const AENEID = "<p>Arma virumque cano</p>";

describe(LatinLibraryProviderService, () => {
  const logger: DeepMocked<LoggerService> = createMock<LoggerService>();
  const builder = new LatinLibraryBuilderService(new LibraryService());
  const librarySources = createMock<LibrarySourcesService>();
  const provider = new LatinLibraryProviderService(
    builder,
    logger,
    new LibraryService(),
    librarySources,
    new IngestionRunService(),
  );

  /** Ingests a library holding only these stored pages. */
  async function crawl(
    pages: Record<string, string>,
    options?: { author?: string; text?: string },
  ): Promise<{ authors: Author[]; library: LoadedLibrary }> {
    librarySources.findContent.mockImplementation(
      async (_source, pagePath) =>
        await Promise.resolve(pages[pagePath] ?? null),
    );
    const library = emptyLibrary();
    return { authors: await provider.ingest(library, options), library };
  }

  /** The index's author table, or a page that lists links. */
  function links(...hrefs: string[]): string {
    const anchors = hrefs.map(
      (href) => `<a href="${href}">${href.replace(".html", "")}</a>`,
    );
    return `<p><table><tr><td>${anchors.join("")}</td></tr></table></p>`;
  }

  /** The pages of an author, Vergil, with one work. */
  function vergil(work?: string): Record<string, string> {
    return {
      "index.html": links("vergil.html"),
      "vergil.html": `<a href="aeneid.html">Aeneid</a>`,
      ...(work === undefined ? {} : { "aeneid.html": work }),
    };
  }

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LatinLibraryProviderService, {
      mocks,
    });

    expect(instance).toBeInstanceOf(LatinLibraryProviderService);
    expect(instance.name).toBe("thelatinlibrary");
  });

  it("names itself in what it logs", async () => {
    await expectLoggerContext(LatinLibraryProviderService, { mocks });
  });

  it("should group works under the book heading above them", async () => {
    const { authors, library } = await crawl({
      "aeneid.html": AENEID,
      "eclogues.html": "<p>Tu cano</p>",
      "georgics.html": "<p>Quid cano</p>",
      "index.html": links("vergil.html"),
      "vergil.html": `<h3>book i</h3><div><a href="aeneid.html">Aeneid</a> <a href="georgics.html">Georgics</a></div><a href="eclogues.html">Eclogues</a>`,
    });
    const [book, eclogues] = authors[0]?.texts ?? [];

    expect([...library.texts.keys()]).toStrictEqual([
      "vergil/book-i/aeneid",
      "vergil/book-i/georgics",
      "vergil/eclogues",
    ]);
    expect(library.texts.get("vergil/book-i/aeneid")).toContain(
      "# Book I\n\n## Aeneid\n\nArma virumque cano",
    );
    expect(book).toMatchObject({ title: "Book I", type: "book" });
    expect(book?.childTexts.map(({ title }) => title)).toStrictEqual([
      "Aeneid",
      "Georgics",
    ]);
    expect(eclogues).toMatchObject({ title: "Eclogues", type: "text" });
  });

  it("should drop the nickname and book it worked with once done", async () => {
    const { authors } = await crawl({
      ...vergil(AENEID),
      "vergil.html": `<h3>book i</h3><div><a href="aeneid.html">Aeneid</a></div>`,
    });

    expect(authors[0]?.metadata).toStrictEqual({ sourceUrl: "vergil.html" });
    expect(authors[0]?.texts[0]?.childTexts[0]?.metadata).toStrictEqual({
      sourceUrl: `${LATIN_HOST}aeneid.html`,
    });
  });

  it("should add the name and dates an author's page gives", async () => {
    const { authors } = await crawl({
      ...vergil(AENEID),
      "vergil.html": `<h1>Publius Vergilius</h1><h2>70 - 19 B.C.</h2><a href="aeneid.html">Aeneid</a>`,
    });

    expect(authors[0]?.metadata).toStrictEqual({
      birth_year: -70,
      death_year: -19,
      full_name: "Publius Vergilius",
      sourceUrl: "vergil.html",
    });
  });

  it.each([
    ["no address", "<a>Aeneid</a>"],
    ["a navigation page", `<a href="index.html">Index</a>`],
    ["a file that is not a page", `<a href="aeneid.pdf">Aeneid</a>`],
    ["another site", `<a href="https://example.com/aeneid.html">Aeneid</a>`],
    ["the page itself", `<a href="vergil.html">Vergil</a>`],
  ])("should skip a link to %s", async (_target, link) => {
    const { authors } = await crawl({
      ...vergil(AENEID),
      "vergil.html": `<a href="aeneid.html">Aeneid</a>${link}`,
    });

    expect(authors[0]?.texts.map(({ title }) => title)).toStrictEqual([
      "Aeneid",
    ]);
  });

  it("should read an author named like a folder from inside that folder", async () => {
    const { library } = await crawl({
      "addison/hymnus.html": "<p>Hymnus feliciter</p>",
      "addison/index.html": `<a href="hymnus.html">Hymnus</a>`,
      "index.html": links("addison"),
    });

    expect([...library.texts.keys()]).toStrictEqual(["addison/hymnus"]);
  });

  it("should read an author without links as one text of its own", async () => {
    const { authors, library } = await crawl({
      ...vergil(),
      "vergil.html": AENEID,
    });

    expect(authors[0]?.texts).toHaveLength(1);
    expect(authors[0]?.texts[0]).toMatchObject({
      metadata: { sourceUrl: `${LATIN_HOST}vergil.html` },
      title: "vergil",
    });
    expect([...library.texts.keys()]).toStrictEqual(["vergil/vergil"]);
    expect(library.kept).toStrictEqual(new Set(["vergil"]));
    expect(library.unreadable).toStrictEqual(new Set());
  });

  it("should turn removal off for an author without links or text", async () => {
    const { library } = await crawl({ ...vergil(), "vergil.html": "<p></p>" });

    expect(library.kept).toStrictEqual(new Set(["vergil", "vergil/vergil"]));
    expect(library.unreadable).toStrictEqual(
      new Set([`${LATIN_HOST}vergil.html`]),
    );
  });

  it("should replace a category with the authors it lists, all in order", async () => {
    const { authors, library } = await crawl({
      ...vergil(AENEID),
      "ennius.html": `<a href="annales.html">Annales</a>`,
      "index.html": links("vergil.html", "misc.html"),
      "misc.html": links("ennius.html", "classics.html"),
    });

    expect(authors.map(({ slug }) => slug)).toStrictEqual(["ennius", "vergil"]);
    expect(library.unreadable).toStrictEqual(new Set());
  });

  it("should turn removal off for a category that lists no author", async () => {
    const { authors, library } = await crawl({
      "index.html": links("misc.html"),
      "misc.html": links("classics.html"),
    });

    expect(authors).toStrictEqual([]);
    expect(library.unreadable).toStrictEqual(new Set(["misc.html"]));
  });

  it.each(["index", "misc"])(
    "should turn removal off for an author the %s page gives no address",
    async (listing) => {
      const author = builder.makeAuthor("Vergil", "vergil", {});
      if (listing === "index") {
        vi.spyOn(builder, "buildRootAuthors").mockReturnValue([author]);
      } else {
        vi.spyOn(builder, "buildCategoryAuthor").mockReturnValue(author);
      }

      const { library } = await crawl({
        "index.html": links("misc.html"),
        "misc.html": links("vergil.html"),
      });

      expect(library.unreadable).toStrictEqual(new Set(["no page for vergil"]));
    },
  );

  it.each([
    [undefined, ["cato/agri", "vergil/aeneid", "vergil/georgics"]],
    [{ author: "vergil" }, ["vergil/aeneid", "vergil/georgics"]],
    [{ author: "vergil", text: "vergil/aeneid" }, ["vergil/aeneid"]],
    [{ author: "other" }, []],
  ])("should read only what %j asks for", async (options, expected) => {
    const { authors, library } = await crawl(
      {
        "aeneid.html": AENEID,
        "agri.html": "<p>Est cano</p>",
        "cato.html": `<a href="agri.html">Agri</a>`,
        "georgics.html": "<p>Quid cano</p>",
        "index.html": links("vergil.html", "cato.html"),
        "vergil.html": `<a href="aeneid.html">Aeneid</a><a href="georgics.html">Georgics</a>`,
      },
      options,
    );

    expect([...library.texts.keys()]).toStrictEqual(expected);
    expect(authors).toHaveLength(2);
  });

  it("should log how far through an author's works it is", async () => {
    await crawl({
      ...vergil(AENEID),
      "georgics.html": "<p></p>",
      "vergil.html": `<a href="aeneid.html">Aeneid</a><a href="georgics.html">Georgics</a>`,
    });
    const works = logger.info.mock.calls
      .filter(([message]) => String(message).startsWith("📜"))
      .map(([message, , details]) => [message, details]);

    expect(works).toStrictEqual([
      ["📜 Starting work", { textSlug: "vergil/aeneid" }],
      [
        "📜 Completed work",
        { current: 1, percent: 50, textSlug: "vergil/aeneid", total: 2 },
      ],
      ["📜 Starting work", { textSlug: "vergil/georgics" }],
    ]);
  });

  it.each([
    ["", ["index.html"]],
    ["authors/", ["authors/index.html"]],
    ["/vergil/aeneid.html", ["vergil/aeneid.html"]],
    ["addison", ["addison", "addison/index.html"]],
  ])("should read the stored page of %j", async (href, asked) => {
    librarySources.findContent.mockImplementation(
      async (_source, pagePath) =>
        await Promise.resolve(
          pagePath === asked.at(-1) ? "<html></html>" : null,
        ),
    );

    const page = await (
      provider as unknown as {
        readStoredPage: (urlString: string, host: string) => Promise<string>;
      }
    ).readStoredPage(`${LATIN_HOST}${href}`, LATIN_HOST);

    expect(page).toBe("<html></html>");
    expect(librarySources.findContent.mock.calls).toStrictEqual(
      asked.map((pagePath) => ["latin-library", pagePath]),
    );
  });

  it("should fail when a page is not stored", async () => {
    await expect(crawl({})).rejects.toThrow("No stored page index.html");
  });

  describe("a work that cannot be read", () => {
    it("should keep a work whose page holds no text", async () => {
      const { library } = await crawl(vergil("<p></p>"));

      expect(library.texts.size).toBe(0);
      expect(library.kept).toStrictEqual(new Set(["vergil/aeneid"]));
    });

    it.each([
      ["", "vergil/aeneid"],
      ["Book I", "vergil/book-i/aeneid"],
    ])(
      "should keep a work without an address under the book %j",
      async (book, key) => {
        const work = Object.assign(new Text(), { title: "Aeneid" });
        vi.spyOn(builder, "buildTextEntityForLink").mockReturnValue(work);
        vi.spyOn(builder, "findRawBookHeading").mockReturnValue(book);

        const { library } = await crawl(vergil(AENEID));

        expect(library.kept).toStrictEqual(new Set([key]));
      },
    );

    it("should keep a work that fails", async () => {
      vi.spyOn(builder, "parseWorkParagraphs").mockImplementation(() => {
        throw new Error("no paragraphs");
      });

      const { library } = await crawl(vergil(AENEID));

      expect(library.kept).toStrictEqual(new Set(["vergil/aeneid"]));
      expect(logger.error).toHaveBeenCalledWith(
        "📕 Failed fetching work",
        expect.stringContaining("no paragraphs"),
        { textSlug: "vergil/aeneid", title: "Aeneid" },
      );
    });

    it("should keep a work whose page is not stored", async () => {
      const { library } = await crawl(vergil());

      expect(library.kept).toStrictEqual(new Set(["vergil/aeneid"]));
    });

    it("should stop the load when the database fails", async () => {
      const failure = new QueryFailedError(
        "SELECT 1",
        [],
        new Error("Connection terminated"),
      );
      vi.spyOn(builder, "parseWorkParagraphs").mockImplementation(() => {
        throw failure;
      });

      await expect(crawl(vergil(AENEID))).rejects.toBe(failure);
    });
  });
});
