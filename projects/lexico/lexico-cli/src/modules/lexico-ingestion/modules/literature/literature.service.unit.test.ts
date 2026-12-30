import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Author, Line, Text, Token, Word } from "@codebase/lexico-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import {
  buildTestingModule,
  type BuiltTestingModule,
} from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../../../testing/mocks";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibraryTextsService } from "../../../library/modules/library-texts/library-texts.service";
import { NumeralsService } from "../../../numerals/numerals.service";

import { LiteratureService } from "./literature.service";
import { LiteratureAttributesService } from "./modules/literature-attributes/literature-attributes.service";
import { LiteratureLineParsingService } from "./modules/literature-line-parsing/literature-line-parsing.service";
import { LiteratureLibraryScanService } from "./modules/literature-text-ingestion/literature-library-scan.service";
import { LiteratureTextIngestionService } from "./modules/literature-text-ingestion/literature-text-ingestion.service";
import { LiteratureWordLinkingService } from "./modules/literature-word-linking/literature-word-linking.service";
import { LiteratureWordNormalizationService } from "./modules/literature-word-linking/modules/literature-word-normalization/literature-word-normalization.service";

import type { LibraryEntry } from "./literature.types";
import type { EntityManager, Repository } from "typeorm";

/** The Aeneid by Vergil, or another entry of a library. */
function entry(overrides: Partial<LibraryEntry> = {}): LibraryEntry {
  return {
    authorSlug: "vergil",
    path: "aeneid",
    pathParts: [],
    provider: "perseus",
    textSlug: "aeneid",
    title: "Aeneid",
    ...overrides,
  };
}

describe(LiteratureService, () => {
  const libraryTexts = createMock<LibraryTextsService>();
  const libraryScan = createMock<LiteratureLibraryScanService>();
  const authors = createMock<Repository<Author>>();
  const lines = createMock<Repository<Line>>();
  const texts = createMock<Repository<Text>>();
  const tokens = createMock<Repository<Token>>();
  const words = createMock<Repository<Word>>();
  const repositories = new Map<unknown, unknown>([
    [Line, lines],
    [Text, texts],
    [Token, tokens],
  ]);
  const manager = {
    getRepository: (entity: unknown) => repositories.get(entity),
    transaction: async (
      run: (entityManager: EntityManager) => Promise<void>,
    ) => {
      await run(manager as unknown as EntityManager);
    },
  };

  const providers = [
    IngestionRunService,
    LiteratureAttributesService,
    LiteratureLineParsingService,
    LiteratureTextIngestionService,
    LiteratureWordLinkingService,
    LiteratureWordNormalizationService,
    NumeralsService,
    { provide: getRepositoryToken(Author), useValue: authors },
    {
      provide: getRepositoryToken(Token),
      useValue: createRepositoryMock<Token>(),
    },
    {
      provide: getRepositoryToken(Text),
      useValue: Object.assign(texts, { manager }),
    },
    { provide: getRepositoryToken(Word), useValue: words },
    { provide: LibraryTextsService, useValue: libraryTexts },
    { provide: LiteratureLibraryScanService, useValue: libraryScan },
  ];

  let logger: BuiltTestingModule<LiteratureService>["logger"];
  let service: LiteratureService;

  beforeEach(async () => {
    vi.clearAllMocks();
    // Each repository answers with what was saved to it.
    authors.findOneOrFail.mockImplementation(
      async () =>
        await Promise.resolve(
          Object.assign(new Author(), authors.upsert.mock.lastCall?.[0], {
            id: "author-id",
          }),
        ),
    );
    texts.findOneOrFail.mockImplementation(async () => {
      const saved = texts.upsert.mock.lastCall?.[0] as Text;
      return await Promise.resolve(
        Object.assign(new Text(), saved, { id: `id of ${saved.slug}` }),
      );
    });
    lines.find.mockImplementation(
      async () =>
        await Promise.resolve(
          lines.upsert.mock.calls.flatMap(([saved]) =>
            (saved as Line[]).map((line) =>
              Object.assign(new Line(), line, { id: `line-${line.index}` }),
            ),
          ),
        ),
    );
    words.find.mockResolvedValue([
      Object.assign(new Word(), { data: "amo", id: "word-1" }),
      Object.assign(new Word(), { data: "cano", id: "word-2" }),
    ]);
    libraryTexts.readContent.mockResolvedValue("I. amo");
    // A new service each time, as it keeps the words it has read.
    ({ instance: service, logger } = await buildTestingModule(
      LiteratureService,
      { providers },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LiteratureService, {
      providers,
    });

    expect(instance).toBeInstanceOf(LiteratureService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(LiteratureService, { providers });
  });

  it("should list the stored library texts", async () => {
    libraryScan.scanLibrary.mockResolvedValueOnce([entry()]);

    await expect(service.scanLibrary()).resolves.toStrictEqual([entry()]);
  });

  it("should ingest each author's texts together, logging how far it is", async () => {
    await service.ingestAllAuthors([
      entry(),
      entry({ authorSlug: "unknown-author" }),
      entry({ path: "georgics", textSlug: "georgics", title: "Georgics" }),
    ]);

    expect(authors.upsert.mock.calls.map(([author]) => author)).toStrictEqual([
      { name: expect.stringContaining("Vergil") as string, slug: "vergil" },
      { name: "Unknown Author", slug: "unknown-author" },
    ]);
    expect(texts.upsert.mock.calls.map(([text]) => text)).toMatchObject([
      { slug: "vergil/aeneid", title: "Aeneid", type: "text" },
      { slug: "vergil/georgics", title: "Georgics", type: "text" },
      { slug: "unknown-author/aeneid", title: "Aeneid", type: "text" },
    ]);
    expect(logger.info).toHaveBeenLastCalledWith(
      "👤 Completed author",
      undefined,
      { authorSlug: "unknown-author", current: 2, percent: 100, total: 2 },
    );
  });

  it("should save each parent text once, under its own parent", async () => {
    const pathParts = ["book-1", "section-a"];
    await service.ingestAllAuthors([
      entry({ pathParts }),
      entry({ pathParts, textSlug: "duplicate" }),
      entry({ textSlug: "root" }),
    ]);

    expect(
      texts.upsert.mock.calls.map(([text]) => {
        const { parentText, slug, title, type } = text as Text;
        return [slug, title, type, parentText?.id];
      }),
    ).toStrictEqual([
      ["vergil/book-1", "Book 1", "book", undefined],
      ["vergil/book-1/section-a", "Section A", "book", "id of vergil/book-1"],
      [
        "vergil/book-1/section-a/aeneid",
        "Aeneid",
        "text",
        "id of vergil/book-1/section-a",
      ],
      [
        "vergil/book-1/section-a/duplicate",
        "Aeneid",
        "text",
        "id of vergil/book-1/section-a",
      ],
      ["vergil/root", "Aeneid", "text", undefined],
    ]);
  });

  it("should soft-delete replaced texts before ingesting an EDCS author", async () => {
    texts.find.mockResolvedValueOnce([
      Object.assign(new Text(), { id: "old-part" }),
    ]);

    await service.ingestAllAuthors([
      entry({
        authorSlug: "edcs",
        provider: "epigraphik-datenbank-clauss-slaby",
      }),
    ]);

    expect(texts.softDelete).toHaveBeenCalledWith(["old-part"]);
  });

  it("should save the lines and tokens of a text, linked to known words", async () => {
    libraryTexts.readContent.mockResolvedValue("I. Amo, rosa\n\nII. amo");

    await service.ingestAllAuthors([entry()]);

    expect(lines.upsert.mock.calls.flatMap(([line]) => line)).toMatchObject([
      { data: "I. Amo, rosa", index: 0, label: "1" },
      { data: "II. amo", index: 1, label: "2" },
    ]);
    expect(
      tokens.upsert.mock.calls
        .flatMap(([saved]) => saved as Token[])
        .filter(({ data }) => !/^[.I]+$/.test(data))
        .map(({ data, index, isPunctuation, line, word }) => [
          line.id,
          index,
          data,
          isPunctuation,
          word?.id,
        ]),
    ).toStrictEqual([
      ["line-0", 2, "Amo", false, "word-1"],
      ["line-0", 3, ",", true, undefined],
      ["line-0", 4, "rosa", false, undefined],
      ["line-1", 2, "amo", false, "word-1"],
    ]);
    expect(texts.update).toHaveBeenCalledWith(
      { id: "id of vergil/aeneid" },
      { lineCount: 2, recognisedWordCount: 2, wordCount: 5 },
    );
  });

  it("should read the dictionary's words once for every text", async () => {
    await service.ingestAllAuthors([entry(), entry({ textSlug: "georgics" })]);

    expect(words.find).toHaveBeenCalledTimes(1);
    expect(logger.info).toHaveBeenCalledWith("📖 Cached words", undefined, {
      count: 2,
    });
  });

  it("should warn of a text without lines", async () => {
    libraryTexts.readContent.mockResolvedValue("# heading");

    await service.ingestAllAuthors([entry()]);

    expect(logger.warn).toHaveBeenCalledWith(
      "📜 Missing lines in text",
      undefined,
      { slug: "vergil/aeneid" },
    );
    expect(tokens.upsert).not.toHaveBeenCalled();
  });

  describe("frontmatter", () => {
    /** Ingests a text whose frontmatter is this. */
    async function ingest(frontmatter: string): Promise<void> {
      libraryTexts.readContent.mockResolvedValue(
        `---\n${frontmatter}\n---\n\nI. amo`,
      );
      await service.ingestAllAuthors([entry()]);
    }

    it("should save the fields it knows and log the invalid ones", async () => {
      await ingest(
        "collection: Perseus\nprint_year: unknown\nwork_identifier: phi0959",
      );

      expect(texts.upsert.mock.lastCall?.[0]).toStrictEqual({
        author: { id: "author-id" },
        collection: "Perseus",
        slug: "vergil/aeneid",
        title: "Aeneid",
        type: "text",
        workIdentifier: "phi0959",
      });
      expect(logger.warn).toHaveBeenCalledWith(
        "🏷️ Ignoring invalid text fields",
        undefined,
        { invalidFields: ["print_year"], slug: "vergil/aeneid" },
      );
    });

    it("should save a text's metadata", async () => {
      await ingest("print_year: 1901\ntext_metadata:\n  meter: hexameter");

      expect(texts.upsert.mock.lastCall?.[0]).toMatchObject({
        printYear: 1901,
      });
      expect(texts.save.mock.lastCall?.[0]).toMatchObject({
        metadata: { meter: "hexameter" },
      });
    });

    it("should merge an author's metadata into what is saved", async () => {
      authors.findOneOrFail.mockResolvedValueOnce(
        Object.assign(new Author(), {
          id: "author-id",
          metadata: { region: "italy" },
          slug: "vergil",
        }),
      );

      await ingest("author_metadata:\n  era: classical");

      expect(authors.save.mock.lastCall?.[0]).toMatchObject({
        metadata: { era: "classical", region: "italy" },
      });
    });

    it.each(["invalid: [", "null", "- a list"])(
      "should ingest a text whose frontmatter is %j as if it had none",
      async (frontmatter) => {
        await ingest(frontmatter);

        expect(lines.upsert).toHaveBeenCalledTimes(1);
        expect(texts.save).not.toHaveBeenCalled();
        expect(logger.error).not.toHaveBeenCalled();
      },
    );
  });
});
