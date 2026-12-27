import { createMock } from "@golevelup/ts-vitest";
import { QueryFailedError } from "typeorm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { resetCommandTestHarness } from "../../../../../testing/command-harness";
import {
  emptyLibrary,
  serveRepository,
  teiDocument,
} from "../../../../../testing/library-sources";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { TeiSourcesService } from "./tei-sources.service";

import type { LoadedLibrary } from "../../library.types";
import type { TeiCorpus, TeiLoad } from "./tei-sources.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";

describe(TeiSourcesService, () => {
  const librarySources = createMock<LibrarySourcesService>();
  const providers = [
    { provide: LibrarySourcesService, useValue: librarySources },
    IngestionRunService,
  ];
  const corpus: TeiCorpus = {
    collection: "Perseus",
    isText: (path) => path.endsWith(".xml"),
    repository: "owner/texts",
    source: "texts",
  };
  let service: TeiSourcesService;
  let logger: BuiltTestingModule<TeiSourcesService>["logger"];

  beforeAll(async () => {
    const built = await buildTestingModule(TeiSourcesService, { providers });

    service = built.instance;
    logger = built.logger;
  });

  beforeEach(() => {
    resetCommandTestHarness();
    librarySources.save.mockResolvedValue(undefined);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TeiSourcesService, {
      providers,
    });

    expect(instance).toBeInstanceOf(TeiSourcesService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(TeiSourcesService, { providers });
  });

  describe("download", () => {
    it("stores the corpus's texts in the range, in path order", async () => {
      serveRepository(
        ["c.xml", "b.xml", "b.txt", "a.xml"],
        () => new Response("<xml/>"),
      );

      await service.download(corpus, { start: "b" });

      expect(librarySources.save.mock.calls).toStrictEqual([
        ["texts", "b.xml", "<xml/>"],
        ["texts", "c.xml", "<xml/>"],
      ]);
    });

    it("logs a refused file with its status, and goes on", async () => {
      serveRepository(
        ["a.xml", "b.xml"],
        () => new Response("", { status: 403 }),
      );

      await expect(service.download(corpus, {})).rejects.toThrow(
        "was stored, of 2 tried",
      );

      expect(librarySources.save).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith(
        "📥 Failed fetching",
        undefined,
        {
          fileUrl: "https://raw.githubusercontent.com/owner/texts/master/a.xml",
          status: 403,
        },
      );
      expect(logger.info).toHaveBeenCalledWith(
        "📍 Reached position",
        undefined,
        {
          position: "b.xml",
        },
      );
    });

    it("logs a broken connection once, with its stack, and goes on", async () => {
      serveRepository(["a.xml", "b.xml"], () => {
        throw new Error("reset");
      });

      await expect(service.download(corpus, {})).rejects.toThrow(
        "was stored, of 2 tried",
      );

      expect(librarySources.save).not.toHaveBeenCalled();
      expect(vi.mocked(logger.error).mock.calls).toStrictEqual(
        ["a.xml", "b.xml"].map((xmlPath) => [
          "📥 Failed downloading",
          expect.stringContaining("Error: reset\n    at ") as string,
          { xmlPath },
        ]),
      );
    });

    it("stops when a file cannot be saved", async () => {
      serveRepository(["a.xml"], () => new Response("<xml/>"));
      librarySources.save.mockRejectedValueOnce(new Error("no database"));

      await expect(service.download(corpus, {})).rejects.toThrow("no database");
    });

    it.each([
      ["refused", new Response("", { status: 403 })],
      ["of another shape", Response.json({ tree: [{ path: 1 }] })],
    ])("stops when the tree is %s", async (_name, response) => {
      vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(response));

      await expect(service.download(corpus, {})).rejects.toThrow(
        /tree of owner\/texts/,
      );
    });
  });

  describe("load", () => {
    /** Loads one stored file, whose text is its body's. */
    const load = async (
      xml: Error | string,
      overrides: Partial<TeiLoad> = {},
    ): Promise<LoadedLibrary> => {
      const library = emptyLibrary();
      librarySources.listPaths.mockResolvedValueOnce(["a.xml", "README.md"]);
      if (xml instanceof Error) {
        librarySources.readContent.mockRejectedValueOnce(xml);
      } else {
        librarySources.readContent.mockResolvedValueOnce(xml);
      }
      await service.load({
        corpus,
        library,
        readAttributes: () => ({}),
        readTexts: ({ $, title, titleSlug }) => {
          const content = $("body").text().trim();
          return content ? [{ content, path: titleSlug, title }] : [];
        },
        ...overrides,
      });
      return library;
    };

    /** A document by Vergil whose header goes on with this. */
    const vergil = (header: string): string =>
      `<TEI><titleStmt><author>Vergil</author><title>Aeneid</title>${header}<body>arma</body></TEI>`;

    it("renders a text with its names and address", async () => {
      const library = await load(teiDocument("Aeneid", "arma"));

      expect(library).toStrictEqual({
        kept: new Set(),
        texts: new Map([
          [
            "gaius-test/aeneid",
            [
              "---",
              "author: gaius-test",
              "collection: Perseus",
              "type: text",
              "text_metadata:",
              "  source_url: https://raw.githubusercontent.com/owner/texts/master/a.xml",
              "title: Aeneid",
              "---",
              "",
              "# Aeneid",
              "",
              "arma",
              "",
            ].join("\n"),
          ],
        ]),
        unreadable: new Set(),
      });
    });

    it.each([
      [
        "the printed book",
        "<publisher>Other</publisher><biblStruct><publisher>Publisher</publisher><date>Rome 1901</date></biblStruct>",
        ["print_year: 1901", "publisher: Publisher"],
      ],
      [
        "the source itself",
        "<publisher>Publisher</publisher><date>1899</date>",
        ["print_year: 1899", "publisher: Publisher"],
      ],
    ])("reads the edition from %s", async (_name, description, lines) => {
      const library = await load(
        vergil(
          `<editor>One</editor><editor>Two</editor></titleStmt><sourceDesc>${description}</sourceDesc>`,
        ),
        {
          readAttributes: () => ({ edition: "First", workIdentifier: "urn:1" }),
        },
      );

      const markdown = library.texts.get("vergil/aeneid");
      for (const line of [
        ...lines,
        "edition: First",
        "editors: One, Two",
        "work_identifier: urn:1",
      ]) {
        expect(markdown).toContain(`\n${line}\n`);
      }
    });

    it("leaves out the year of a date that has none", async () => {
      const library = await load(
        vergil("</titleStmt><sourceDesc><date>s.d.</date></sourceDesc>"),
      );

      expect(library.texts.get("vergil/aeneid")).toBeDefined();
      expect(library.texts.get("vergil/aeneid")).not.toContain("print_year");
    });

    it.each([
      [{ author: "vergil" }, 1],
      [{ author: "ovid" }, 0],
      [{ text: "vergil/aeneid" }, 1],
      [{ text: "vergil/georgics" }, 0],
    ])("loads only the text that %o chooses", async (options, size) => {
      const library = await load(vergil("</titleStmt>"), { options });

      expect(library.texts.size).toBe(size);
      expect(library.unreadable.size).toBe(0);
    });

    it.each([
      ["cut off", vergil("</titleStmt>").replace("</TEI>", "")],
      ["empty", vergil("</titleStmt>").replace("arma", "")],
    ])("keeps what a file whose body is %s gave before", async (_name, xml) => {
      const library = await load(xml);

      expect(library.texts.size).toBe(0);
      expect([...library.kept]).toStrictEqual(["vergil/aeneid"]);
      expect(library.unreadable.size).toBe(0);
      expect(logger.warn).toHaveBeenCalledWith(
        "📜 Skipping empty or invalid text",
        undefined,
        {
          text: "vergil/aeneid",
          xmlPath: "a.xml",
        },
      );
    });

    it.each([
      ["is not TEI", "<html/>"],
      ["is cut off before its names end", "<TEI><titleStmt><author>Ver"],
      ["names no title", vergil("</titleStmt>").replace("Aeneid", "")],
      ["cannot be read", new Error("gone")],
    ])("marks a file unreadable when it %s", async (_name, xml) => {
      const library = await load(xml);

      expect([...library.unreadable]).toStrictEqual(["a.xml"]);
      expect(library.texts.size).toBe(0);
    });

    it.each([
      ["<titleStmt/>", 0],
      ["", 1],
    ])(
      "gives a corpus's own names to a file of header %o",
      async (header, unreadable) => {
        const library = await load(`<TEI>${header}<body>arma</body></TEI>`, {
          corpus: {
            ...corpus,
            defaultNames: { author: "Nobody", title: "Nothing" },
          },
        });

        expect([...library.texts.keys()]).toStrictEqual(["nobody/nothing"]);
        expect(library.unreadable.size).toBe(unreadable);
      },
    );

    it("marks a load with no stored XML as not whole", async () => {
      const library = emptyLibrary();
      librarySources.listPaths.mockResolvedValueOnce(["README.md"]);

      await service.load({
        corpus,
        library,
        readAttributes: () => ({}),
        readTexts: () => [],
      });

      expect(library.unreadable.size).toBe(1);
      expect(logger.error).toHaveBeenCalledTimes(1);
    });

    it("warns of a file it cannot read, and goes on", async () => {
      const library = emptyLibrary();
      librarySources.listPaths.mockResolvedValueOnce(["a.xml", "b.xml"]);
      librarySources.readContent
        .mockRejectedValueOnce(new Error("bad file"))
        .mockResolvedValueOnce(vergil("</titleStmt>"));

      await service.load({
        corpus,
        library,
        readAttributes: () => ({}),
        readTexts: ({ title, titleSlug }) => [
          { content: "arma", path: titleSlug, title },
        ],
      });

      expect([...library.unreadable]).toStrictEqual(["a.xml"]);
      expect([...library.texts.keys()]).toStrictEqual(["vergil/aeneid"]);
      expect(logger.warn).toHaveBeenCalledWith(
        "📜 Failed processing",
        undefined,
        { reason: "Error: bad file", xmlPath: "a.xml" },
      );
    });

    it("logs how far it is", async () => {
      await load(vergil("</titleStmt>"));

      expect(logger.info).toHaveBeenCalledWith(
        "📜 Completed processing",
        undefined,
        {
          current: 1,
          percent: 100,
          total: 1,
          xmlPath: "a.xml",
        },
      );
    });

    it("stops when the database fails to give a file", async () => {
      const failure = new QueryFailedError(
        "SELECT 1",
        [],
        new Error("Connection terminated"),
      );

      await expect(load(failure)).rejects.toBe(failure);
    });
  });
});
