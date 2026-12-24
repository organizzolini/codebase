import { appendFileSync, existsSync, mkdirSync } from "node:fs";

import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { Lexeme, Translation, WiktionaryPage } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";
import { expectLoggerContext } from "@codebase/observability/testing";
import { promptsMock } from "@codebase/testing";
import {
  buildTestingModule,
  mockErrorLogEntries,
} from "@codebase/testing/nestjs";

import {
  resetCommandTestHarness,
  runCommandLine,
} from "../../../../../testing/command-harness";
import { mockStandardInputTerminal } from "../../../../../testing/mocks";
import { LexemesService } from "../../../lexemes/lexemes.service";
import { TranslationsService } from "../../../lexemes/modules/translations/translations.service";
import { ManualService } from "../../../manual/manual.service";
import { IngestionOptionsService } from "../ingestion-options/ingestion-options.service";
import { LexemeFrequencyService } from "../lexeme-frequency/lexeme-frequency.service";

import { DictionaryCommand } from "./dictionary.command";
import { WORD_BATCH_SIZE } from "./modules/wiktionary-pages/wiktionary-pages.constants";
import { WiktionaryPagesService } from "./modules/wiktionary-pages/wiktionary-pages.service";

import type * as FileSystemHelpers from "@codebase/testing/file-system";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { Provider } from "@nestjs/common";

const appendFileSyncMock = vi.mocked(appendFileSync);
const existsSyncMock = vi.mocked(existsSync);
const mkdirSyncMock = vi.mocked(mkdirSync);

vi.mock("node:fs", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

describe(DictionaryCommand, () => {
  let command: DictionaryCommand;

  const lexemesService = {
    existsByLemma: vi.fn<(lemma: string) => Promise<boolean>>(),
    findLexemesByLemmaWithTranslations:
      vi.fn<(lemma: string) => Promise<Lexeme[]>>(),
    parseLexemes:
      vi.fn<(page: WiktionaryPage, offset?: number) => Promise<Lexeme[]>>(),
    saveParsedLexeme: vi.fn<(lexeme: Lexeme) => Promise<Lexeme | null>>(),
  };

  const translationsService = {
    extractTranslationReferences: vi.fn<(data: unknown) => string[]>(),
    findTranslationsWithReferences: vi.fn<() => Promise<Translation[]>>(),
    saveTranslations: vi.fn<() => Promise<void>>(),
  };

  const manualService = {
    ingestManual: vi.fn<() => Promise<void>>(),
  };
  const lexemeFrequencyService = {
    refresh: vi.fn<() => Promise<void>>(),
  };
  const pagesService = {
    countWords: vi.fn<WiktionaryPagesService["countWords"]>(),
    findPage: vi.fn<WiktionaryPagesService["findPage"]>(),
    findWords: vi.fn<WiktionaryPagesService["findWords"]>(),
    hasPage: vi.fn<WiktionaryPagesService["hasPage"]>(),
  };
  const pageOf = (word: string, html = "<p></p>"): WiktionaryPage =>
    Object.assign(new WiktionaryPage(), { html, word });
  let logger: BuiltTestingModule<DictionaryCommand>["logger"];

  const createProviders = (): Provider[] => [
    {
      provide: LexemesService,
      useValue: lexemesService,
    },
    {
      provide: TranslationsService,
      useValue: translationsService,
    },
    {
      provide: ManualService,
      useValue: manualService,
    },
    { provide: LexemeFrequencyService, useValue: lexemeFrequencyService },
    { provide: WiktionaryPagesService, useValue: pagesService },
  ];

  beforeAll(async () => {
    const built = await buildTestingModule(DictionaryCommand, {
      providers: [...createProviders(), IngestionOptionsService],
    });

    command = built.instance;
    logger = built.logger;
  });

  beforeEach(() => {
    resetCommandTestHarness({ unstubGlobals: false });

    existsSyncMock.mockReturnValue(true);
    pagesService.countWords.mockResolvedValue(1);
    pagesService.findWords.mockResolvedValue([]);
    pagesService.findPage.mockImplementation(
      async (word) => await Promise.resolve(pageOf(word)),
    );
    pagesService.hasPage.mockResolvedValue(false);

    promptsMock.mockResolvedValue({ startLemma: null });

    lexemesService.existsByLemma.mockResolvedValue(true);
    lexemesService.findLexemesByLemmaWithTranslations.mockResolvedValue([]);
    lexemesService.parseLexemes.mockResolvedValue([]);
    lexemesService.saveParsedLexeme.mockResolvedValue(null);

    translationsService.extractTranslationReferences.mockReturnValue([]);
    translationsService.findTranslationsWithReferences.mockResolvedValue([]);
    translationsService.saveTranslations.mockResolvedValue(undefined);

    manualService.ingestManual.mockResolvedValue(undefined);

    mockErrorLogEntries(logger);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryCommand, {
      providers: [...createProviders(), IngestionOptionsService],
    });

    expect(instance).toBeInstanceOf(DictionaryCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(DictionaryCommand, {
      providers: [...createProviders(), IngestionOptionsService],
    });
  });

  it("should create output directory when it does not exist", async () => {
    existsSyncMock.mockImplementation((inputPath?: unknown) => {
      if (typeof inputPath === "string" && inputPath.endsWith("/output")) {
        return false;
      }
      return true;
    });

    await buildTestingModule(DictionaryCommand, {
      providers: [
        IngestionOptionsService,
        {
          provide: LexemesService,
          useValue: lexemesService,
        },
        {
          provide: TranslationsService,
          useValue: translationsService,
        },
        {
          provide: ManualService,
          useValue: manualService,
        },
        { provide: LexemeFrequencyService, useValue: lexemeFrequencyService },
        { provide: WiktionaryPagesService, useValue: pagesService },
      ],
    });

    expect(mkdirSyncMock).toHaveBeenCalledWith(
      expect.stringContaining("output"),
      {
        recursive: true,
      },
    );
  });

  it("should page through the words of the range, a batch at a time", async () => {
    const batch = Array.from<string>({ length: WORD_BATCH_SIZE }).fill("amo");
    pagesService.countWords.mockResolvedValue(WORD_BATCH_SIZE + 1);
    pagesService.findWords
      .mockResolvedValueOnce(batch)
      .mockResolvedValueOnce(["bellum"]);
    const processWordSpy = vi
      .spyOn(
        command as unknown as { processWord: () => Promise<void> },
        "processWord",
      )
      .mockResolvedValue(undefined);

    await command.ingestAll("am", "c");

    expect(processWordSpy).toHaveBeenCalledTimes(WORD_BATCH_SIZE + 1);
    expect(pagesService.findWords.mock.calls).toStrictEqual([
      [{ after: undefined, end: "c", limit: WORD_BATCH_SIZE, start: "am" }],
      [{ after: "amo", end: "c", limit: WORD_BATCH_SIZE, start: "am" }],
    ]);
  });

  it("should warn when no page is stored in the range", async () => {
    pagesService.countWords.mockResolvedValue(0);

    await command.ingestAll();

    expect(logger.warn).toHaveBeenCalledWith(
      "📄 Missing wiktionary pages",
      undefined,
      expect.objectContaining({ hint: "Run the wiktionary command first" }),
    );
    expect(pagesService.findWords).not.toHaveBeenCalled();
  });

  it("should log the position and append the error log when a page fails", async () => {
    pagesService.findWords.mockResolvedValue(["amo"]);
    pagesService.findPage.mockResolvedValue(null);

    await command.ingestAll();

    expect(logger.info).toHaveBeenCalledWith("📍 Reached position", undefined, {
      position: "amo",
    });
    expect(appendFileSyncMock).toHaveBeenCalledTimes(1);
  });

  it("should look a word up as written, then without its macrons", async () => {
    pagesService.findPage.mockResolvedValueOnce(null);

    await command.ingestLexeme("amō");

    expect(pagesService.findPage.mock.calls).toStrictEqual([["amō"], ["amo"]]);
  });

  it.each([
    ["Amor", true, 10],
    ["Amor", false, 0],
    ["amor", true, 0],
  ])(
    "should number %s from %s when its lowercase twin is stored: %s",
    async (word, hasTwin, offset) => {
      pagesService.hasPage.mockResolvedValue(hasTwin);

      await command.ingestLexeme(word);

      expect(lexemesService.parseLexemes).toHaveBeenCalledWith(
        expect.anything(),
        offset,
      );
    },
  );

  it("should use a provided wiktionary page without loading it", async () => {
    await command.ingestLexeme("amo", pageOf("amo"));

    expect(pagesService.findPage).not.toHaveBeenCalled();
  });

  it("should throw when the referenced word has no page", async () => {
    pagesService.findPage.mockResolvedValue(null);

    await expect(command.ingestLexeme("amo")).rejects.toThrow(
      "Missing wiktionary page for word: amo",
    );
  });

  it("should process translation matches and map translations", async () => {
    const parentLexeme = new Lexeme();
    parentLexeme.id = "parent";
    parentLexeme.lemma = "amo";
    parentLexeme.partOfSpeech = "verb";
    parentLexeme.disambiguator = 0;
    parentLexeme.principalParts = [];
    parentLexeme.pronunciations = [];
    parentLexeme.forms = [];
    parentLexeme.translations = [];
    parentLexeme.inflection = null;

    const referencedLexeme = new Lexeme();
    referencedLexeme.id = "ref";
    referencedLexeme.lemma = "amare";
    referencedLexeme.partOfSpeech = "verb";
    referencedLexeme.disambiguator = 0;
    referencedLexeme.principalParts = [];
    referencedLexeme.pronunciations = [];
    referencedLexeme.forms = [];
    referencedLexeme.inflection = null;
    referencedLexeme.translations = [
      new Translation("to love", referencedLexeme),
    ];

    lexemesService.findLexemesByLemmaWithTranslations.mockResolvedValueOnce([
      referencedLexeme,
    ]);

    const targetTranslation = new Translation("{*amare*}", parentLexeme);

    await (
      command as unknown as {
        ingestTranslationReference: (translation: Translation) => Promise<void>;
      }
    ).ingestTranslationReference(targetTranslation);

    expect(translationsService.saveTranslations).toHaveBeenCalledTimes(2);
    expect(targetTranslation.data).toBe("");
  });

  it("should warn when translation has no reference markers", async () => {
    const parentLexeme = new Lexeme();
    parentLexeme.id = "parent";
    parentLexeme.lemma = "amo";
    parentLexeme.partOfSpeech = "verb";
    parentLexeme.disambiguator = 0;
    parentLexeme.principalParts = [];
    parentLexeme.pronunciations = [];
    parentLexeme.forms = [];
    parentLexeme.translations = [];
    parentLexeme.inflection = null;

    const plainTranslation = new Translation("simple text", parentLexeme);

    await (
      command as unknown as {
        ingestTranslationReference: (translation: Translation) => Promise<void>;
      }
    ).ingestTranslationReference(plainTranslation);

    expect(logger.warn).toHaveBeenCalledWith(
      "🔗 Missing reference in translation",
      undefined,
      expect.any(Object),
    );
  });

  it("should warn when translation reference has no matching lexeme", async () => {
    const parentLexeme = new Lexeme();
    parentLexeme.id = "parent";
    parentLexeme.lemma = "amo";
    parentLexeme.partOfSpeech = "verb";
    parentLexeme.disambiguator = 0;
    parentLexeme.principalParts = [];
    parentLexeme.pronunciations = [];
    parentLexeme.forms = [];
    parentLexeme.translations = [];
    parentLexeme.inflection = null;

    lexemesService.findLexemesByLemmaWithTranslations.mockResolvedValueOnce([]);

    const targetTranslation = new Translation("{*unknown*}", parentLexeme);

    await (
      command as unknown as {
        ingestTranslationReference: (translation: Translation) => Promise<void>;
      }
    ).ingestTranslationReference(targetTranslation);

    expect(logger.warn).toHaveBeenCalledWith(
      "🔑 Missing lexeme for reference",
      undefined,
      {
        reference: "unknown",
      },
    );
  });

  it("should process translation references by ingesting missing lexemes", async () => {
    const savedLexeme = new Lexeme();
    savedLexeme.id = "saved";
    savedLexeme.lemma = "amo";
    savedLexeme.partOfSpeech = "verb";
    savedLexeme.disambiguator = 0;
    savedLexeme.principalParts = [];
    savedLexeme.pronunciations = [];
    savedLexeme.forms = [];
    savedLexeme.translations = [];
    savedLexeme.inflection = null;

    translationsService.extractTranslationReferences.mockReturnValueOnce([
      "ref-word",
    ]);
    translationsService.findTranslationsWithReferences.mockResolvedValueOnce([
      new Translation("{*amare*}", savedLexeme),
    ]);

    const ingestLexemeSpy = vi
      .spyOn(command, "ingestLexeme")
      .mockResolvedValue(undefined);
    const ingestTranslationReferenceSpy = vi
      .spyOn(
        command as unknown as {
          ingestTranslationReference: (
            translation: Translation,
          ) => Promise<void>;
        },
        "ingestTranslationReference",
      )
      .mockResolvedValue(undefined);

    await (
      command as unknown as {
        processTranslationReferences: (saved: Lexeme) => Promise<void>;
      }
    ).processTranslationReferences(savedLexeme);

    expect(ingestLexemeSpy).toHaveBeenCalledWith(
      "ref-word",
      pageOf("ref-word"),
    );
    expect(ingestTranslationReferenceSpy).toHaveBeenCalledTimes(1);
  });

  it("should ingest lexeme with provided page and resolve references", async () => {
    const savedLexeme = new Lexeme();
    savedLexeme.id = "saved";
    savedLexeme.lemma = "amo";
    savedLexeme.partOfSpeech = "verb";
    savedLexeme.disambiguator = 0;
    savedLexeme.principalParts = [];
    savedLexeme.pronunciations = [];
    savedLexeme.forms = [];
    savedLexeme.translations = [];
    savedLexeme.inflection = null;

    lexemesService.parseLexemes.mockResolvedValueOnce([savedLexeme]);
    lexemesService.saveParsedLexeme.mockResolvedValueOnce(savedLexeme);

    const processTranslationReferencesSpy = vi
      .spyOn(
        command as unknown as {
          processTranslationReferences: (saved: Lexeme) => Promise<void>;
        },
        "processTranslationReferences",
      )
      .mockResolvedValue(undefined);

    await command.ingestLexeme("amo", pageOf("amo"), { current: 1, total: 2 });

    expect(lexemesService.parseLexemes).toHaveBeenCalledTimes(1);
    expect(lexemesService.saveParsedLexeme).toHaveBeenCalledWith(savedLexeme);
    expect(processTranslationReferencesSpy).toHaveBeenCalledWith(savedLexeme);
  });

  it("should skip translation-reference processing when parsed lexeme is not saved", async () => {
    const parsedLexeme = new Lexeme();
    parsedLexeme.lemma = "amo";
    parsedLexeme.partOfSpeech = "verb";
    parsedLexeme.disambiguator = 0;
    parsedLexeme.principalParts = [];
    parsedLexeme.pronunciations = [];
    parsedLexeme.forms = [];
    parsedLexeme.translations = [];
    parsedLexeme.inflection = null;

    lexemesService.parseLexemes.mockResolvedValueOnce([parsedLexeme]);
    lexemesService.saveParsedLexeme.mockResolvedValueOnce(null);

    const processTranslationReferencesSpy = vi.spyOn(
      command as unknown as {
        processTranslationReferences: (saved: Lexeme) => Promise<void>;
      },
      "processTranslationReferences",
    );

    await command.ingestLexeme("amo", pageOf("amo"));

    expect(processTranslationReferencesSpy).not.toHaveBeenCalled();
  });

  it("should throw for lexeme ingestion when html is missing", async () => {
    await expect(
      command.ingestLexeme("amo", pageOf("amo", "")),
    ).rejects.toThrow("Missing HTML in the page for word: amo");
  });

  describe("command line", () => {
    const setStandardInputTerminal = mockStandardInputTerminal();

    beforeEach(() => {
      promptsMock.mockReset();
      const words = ["amo", "aqua", "bellum", "cano", "terra"];
      // A stand-in for the query: the words between the bounds, after the last batch.
      pagesService.findWords.mockImplementation(
        async ({ after, end, start }) =>
          await Promise.resolve(
            words.filter(
              (word) =>
                (!start || word >= start) &&
                (!end || word <= end) &&
                (!after || word > after),
            ),
          ),
      );
      pagesService.countWords.mockResolvedValue(words.length);
      setStandardInputTerminal(false);
    });

    /** Runs `dictionary` with `flags` exactly as the CLI would. */
    async function runDictionary(...flags: string[]): Promise<void> {
      await runCommandLine({
        argv: ["dictionary", ...flags],
        providers: [
          IngestionOptionsService,
          DictionaryCommand,
          { provide: LoggerService, useValue: createMock<LoggerService>() },
          { provide: LexemesService, useValue: lexemesService },
          { provide: TranslationsService, useValue: translationsService },
          { provide: ManualService, useValue: manualService },
          { provide: LexemeFrequencyService, useValue: lexemeFrequencyService },
          { provide: WiktionaryPagesService, useValue: pagesService },
        ],
      });
    }

    /** The words of every Wiktionary page handed to lexeme parsing. */
    function ingestedWords(): string[] {
      return lexemesService.parseLexemes.mock.calls.map(([page]) => page.word);
    }

    it.each([
      ["--start=aqua", "--end=cano"],
      ["-s=aqua", "-e=cano"],
      ["--start=ap", "--end=cz"],
    ])(
      "ingests only the words between %s and %s without prompting",
      async (start, end) => {
        await runDictionary(
          start.replace("-s=", "-s"),
          end.replace("-e=", "-e"),
        );

        expect(ingestedWords()).toStrictEqual(["aqua", "bellum", "cano"]);
        expect(promptsMock).not.toHaveBeenCalled();
        expect(manualService.ingestManual).toHaveBeenCalledTimes(1);
      },
    );

    it("ingests every page without prompting when no bound is given, even on a terminal", async () => {
      setStandardInputTerminal(true);

      await runDictionary();

      expect(ingestedWords()).toHaveLength(5);
      expect(promptsMock).not.toHaveBeenCalled();
    });

    it("takes no bound for a bare --start when standard input is not a terminal", async () => {
      await runDictionary("--start");

      expect(ingestedWords()).toHaveLength(5);
      expect(promptsMock).not.toHaveBeenCalled();
    });

    it("prompts for a bare --start when standard input is a terminal", async () => {
      setStandardInputTerminal(true);
      promptsMock.mockResolvedValueOnce({ choice: "cano" });

      await runDictionary("--start");

      expect(promptsMock).toHaveBeenCalledTimes(1);
      expect(ingestedWords()).toStrictEqual(["cano", "terra"]);
    });

    it("fails instead of ingesting when the word prompt is cancelled", async () => {
      setStandardInputTerminal(true);
      promptsMock.mockResolvedValueOnce({});

      await expect(runDictionary("--end")).rejects.toThrow(
        "Prompt cancelled: Select the ending word",
      );

      expect(ingestedWords()).toStrictEqual([]);
    });

    it("fails when the manual lexemes fail", async () => {
      manualService.ingestManual.mockRejectedValueOnce(
        new Error('null value in column "lexeme_id"'),
      );

      await expect(
        runDictionary("--start=terra", "--end=terra"),
      ).rejects.toThrow('null value in column "lexeme_id"');
      expect(lexemeFrequencyService.refresh).not.toHaveBeenCalled();
    });

    it("refreshes the lemma frequencies once, after the manual lexemes", async () => {
      await runDictionary();

      expect(lexemeFrequencyService.refresh).toHaveBeenCalledExactlyOnceWith();
      expect(manualService.ingestManual).toHaveBeenCalledBefore(
        lexemeFrequencyService.refresh,
      );
    });

    it("refreshes the lemma frequencies when a page was skipped", async () => {
      lexemesService.parseLexemes.mockRejectedValueOnce(new Error("bad page"));

      await runDictionary();

      expect(lexemeFrequencyService.refresh).toHaveBeenCalledExactlyOnceWith();
    });
  });

  describe("error handling and branch guard behavior", () => {
    describe("processWord", () => {
      it.each([
        ["a string", "boom"],
        ["an Error without a stack", new Error("boom")],
      ])(
        "should append %s failure to the error log",
        async (_name, failure) => {
          if (failure instanceof Error) failure.stack = "";
          lexemesService.parseLexemes.mockRejectedValueOnce(failure);
          pagesService.findWords.mockResolvedValue(["amo"]);

          await command.ingestAll();

          expect(appendFileSyncMock).toHaveBeenCalledWith(
            expect.any(String),
            expect.stringContaining("boom"),
          );
        },
      );
    });

    describe("ingestTranslationReference", () => {
      it("should normalize parenthetical references and map fallback lexeme translations", async () => {
        const parentLexeme = new Lexeme();
        parentLexeme.id = "parent";
        parentLexeme.lemma = "amo";
        parentLexeme.partOfSpeech = "verb";
        parentLexeme.disambiguator = 0;
        parentLexeme.principalParts = [];
        parentLexeme.pronunciations = [];
        parentLexeme.forms = [];
        parentLexeme.translations = [];
        parentLexeme.inflection = null;

        const fallbackLexeme = new Lexeme();
        fallbackLexeme.id = "fallback";
        fallbackLexeme.lemma = "amare";
        fallbackLexeme.partOfSpeech = "noun";
        fallbackLexeme.disambiguator = 0;
        fallbackLexeme.principalParts = [];
        fallbackLexeme.pronunciations = [];
        fallbackLexeme.forms = [];
        fallbackLexeme.inflection = null;
        fallbackLexeme.translations = [
          new Translation("to love", fallbackLexeme),
        ];

        lexemesService.findLexemesByLemmaWithTranslations.mockResolvedValueOnce(
          [fallbackLexeme],
        );

        const targetTranslation = new Translation(
          "{*amare (figurative)*}",
          parentLexeme,
        );

        await (
          command as unknown as {
            ingestTranslationReference: (
              translation: Translation,
            ) => Promise<void>;
          }
        ).ingestTranslationReference(targetTranslation);

        expect(
          lexemesService.findLexemesByLemmaWithTranslations,
        ).toHaveBeenCalledWith("amare");
        expect(translationsService.saveTranslations).toHaveBeenNthCalledWith(
          1,
          [expect.objectContaining({ data: "to love" })],
        );
      });

      it("should skip creating mapped translations when fallback lexeme has no translations", async () => {
        const parentLexeme = new Lexeme();
        parentLexeme.id = "parent";
        parentLexeme.lemma = "amo";
        parentLexeme.partOfSpeech = "verb";
        parentLexeme.disambiguator = 0;
        parentLexeme.principalParts = [];
        parentLexeme.pronunciations = [];
        parentLexeme.forms = [];
        parentLexeme.translations = [];
        parentLexeme.inflection = null;

        const fallbackLexeme = new Lexeme();
        fallbackLexeme.id = "fallback";
        fallbackLexeme.lemma = "amare";
        fallbackLexeme.partOfSpeech = "noun";
        fallbackLexeme.disambiguator = 0;
        fallbackLexeme.principalParts = [];
        fallbackLexeme.pronunciations = [];
        fallbackLexeme.forms = [];
        fallbackLexeme.inflection = null;
        (
          fallbackLexeme as unknown as {
            translations?: null | Translation[];
          }
        ).translations = null;

        lexemesService.findLexemesByLemmaWithTranslations.mockResolvedValueOnce(
          [fallbackLexeme],
        );

        const targetTranslation = new Translation("{*amare*}", parentLexeme);

        await (
          command as unknown as {
            ingestTranslationReference: (
              translation: Translation,
            ) => Promise<void>;
          }
        ).ingestTranslationReference(targetTranslation);

        expect(translationsService.saveTranslations).toHaveBeenCalledTimes(1);
        expect(translationsService.saveTranslations).toHaveBeenCalledWith([
          targetTranslation,
        ]);
      });

      it("should handle missing regex capture groups by treating the reference as empty", async () => {
        const parentLexeme = new Lexeme();
        parentLexeme.id = "parent";
        parentLexeme.lemma = "amo";
        parentLexeme.partOfSpeech = "verb";
        parentLexeme.disambiguator = 0;
        parentLexeme.principalParts = [];
        parentLexeme.pronunciations = [];
        parentLexeme.forms = [];
        parentLexeme.translations = [];
        parentLexeme.inflection = null;

        const targetTranslation = new Translation("{*amare*}", parentLexeme);
        const newTranslations: Translation[] = [];

        lexemesService.findLexemesByLemmaWithTranslations.mockResolvedValueOnce(
          [],
        );

        await (
          command as unknown as {
            processTranslationMatch: (
              match: RegExpMatchArray,
              translation: Translation,
              mappedTranslations: Translation[],
            ) => Promise<void>;
          }
        ).processTranslationMatch(
          ["{*amare*}"] as unknown as RegExpMatchArray,
          targetTranslation,
          newTranslations,
        );

        expect(
          lexemesService.findLexemesByLemmaWithTranslations,
        ).toHaveBeenCalledWith("");
        expect(logger.warn).toHaveBeenCalledWith(
          "🔑 Missing lexeme for reference",
          undefined,
          {
            reference: "",
          },
        );
      });
    });
  });

  describe("processTranslationReferences", () => {
    it("should skip recursive ingestion for in-progress, finished, and page-less words", async () => {
      const savedLexeme = new Lexeme();
      savedLexeme.id = "saved";
      savedLexeme.lemma = "amo";
      savedLexeme.partOfSpeech = "verb";
      savedLexeme.disambiguator = 0;
      savedLexeme.principalParts = [];
      savedLexeme.pronunciations = [];
      savedLexeme.forms = [];
      savedLexeme.translations = [];
      savedLexeme.inflection = null;

      (
        command as unknown as {
          inProgressWords: Set<string>;
        }
      ).inProgressWords.add("in-progress");
      (
        command as unknown as {
          ingestedWords: Set<string>;
        }
      ).ingestedWords.add("finished");

      translationsService.extractTranslationReferences.mockReturnValueOnce([
        "in-progress",
        "finished",
        "manual-word",
      ]);
      pagesService.findPage.mockImplementation(
        async (word) =>
          await Promise.resolve(word === "manual-word" ? null : pageOf(word)),
      );
      translationsService.findTranslationsWithReferences.mockResolvedValueOnce(
        [],
      );

      const ingestLexemeSpy = vi
        .spyOn(command, "ingestLexeme")
        .mockResolvedValue(undefined);

      await (
        command as unknown as {
          processTranslationReferences: (saved: Lexeme) => Promise<void>;
        }
      ).processTranslationReferences(savedLexeme);

      expect(lexemesService.existsByLemma).toHaveBeenCalledTimes(1);
      expect(lexemesService.existsByLemma).toHaveBeenCalledWith("manual-word");
      expect(ingestLexemeSpy).not.toHaveBeenCalled();
    });

    it("should extract references from an empty list when saved translations are null", async () => {
      const savedLexeme = new Lexeme();
      savedLexeme.id = "saved";
      savedLexeme.lemma = "amo";
      savedLexeme.partOfSpeech = "verb";
      savedLexeme.disambiguator = 0;
      savedLexeme.principalParts = [];
      savedLexeme.pronunciations = [];
      savedLexeme.forms = [];
      (
        savedLexeme as unknown as {
          translations?: null | Translation[];
        }
      ).translations = null;
      savedLexeme.inflection = null;

      translationsService.extractTranslationReferences.mockReturnValueOnce([]);
      translationsService.findTranslationsWithReferences.mockResolvedValueOnce(
        [],
      );

      await (
        command as unknown as {
          processTranslationReferences: (saved: Lexeme) => Promise<void>;
        }
      ).processTranslationReferences(savedLexeme);

      expect(
        translationsService.extractTranslationReferences,
      ).toHaveBeenCalledWith([]);
    });
  });
});
