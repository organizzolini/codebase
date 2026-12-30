import { createMock, type DeepMocked } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { DeleteResult } from "typeorm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { Lexeme, Word, WordForm, WordLexeme } from "@codebase/lexico-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../testing/mocks";
import { FormsBuilderService } from "../lexemes/modules/forms/modules/forms-builder/forms-builder.service";
import { FormsTransientWordsService } from "../lexemes/modules/forms/modules/forms-transient-words/forms-transient-words.service";
import { WordsService } from "../lexemes/modules/words/words.service";
import { NumeralsService } from "../numerals/numerals.service";

import { MANUAL_LEXEMES_TO_DELETE } from "./manual.constants";
import { ManualService } from "./manual.service";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { Provider } from "@nestjs/common";
import type { Repository } from "typeorm";
import type { Mocked } from "vitest";

describe(ManualService, () => {
  let service: ManualService;

  let lexemesRepository: DeepMocked<Repository<Lexeme>>;
  let wordsService: Mocked<WordsService>;
  let logger: BuiltTestingModule<ManualService>["logger"];

  const createProviders = (): Provider[] => [
    {
      provide: getRepositoryToken(Lexeme),
      useValue: createRepositoryMock<Lexeme>(),
    },
    {
      provide: WordsService,
      useValue: createMock<WordsService>({
        ingestLexemeWords: vi
          .fn<(lexeme?: Lexeme) => Promise<void>>()
          .mockResolvedValue(undefined),
        upsertWordsAndJunctions: vi
          .fn<(forms: unknown, lexeme: Lexeme) => Promise<void>>()
          .mockResolvedValue(undefined),
      }),
    },
    FormsBuilderService,
    FormsTransientWordsService,
    NumeralsService,
    {
      provide: getRepositoryToken(Word),
      useValue: createRepositoryMock<Word>(),
    },
    {
      provide: getRepositoryToken(WordLexeme),
      useValue: createRepositoryMock<WordLexeme>(),
    },
    {
      provide: getRepositoryToken(WordForm),
      useValue: createRepositoryMock<WordForm>(),
    },
  ];

  beforeAll(async () => {
    const built = await buildTestingModule(ManualService, {
      providers: createProviders(),
    });

    service = built.instance;
    lexemesRepository = built.module.get(getRepositoryToken(Lexeme));
    wordsService = built.module.get(WordsService);
    logger = built.logger;

    lexemesRepository.delete.mockResolvedValue(
      Object.assign(new DeleteResult(), { affected: 1, raw: [] }),
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ManualService, {
      providers: createProviders(),
    });

    expect(instance).toBeInstanceOf(ManualService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ManualService, { providers: createProviders() });
  });

  describe("createManual", () => {
    it("should delete existing lexeme before saving", async () => {
      const lexeme = new Lexeme();
      lexeme.lemma = "amō";
      lexeme.disambiguator = 0;

      lexemesRepository.save.mockResolvedValue(lexeme);

      await service.createManual(lexeme);

      expect(lexemesRepository.delete).toHaveBeenCalledWith({
        disambiguator: 0,
        lemma: "amō",
      });
      expect(logger.info).toHaveBeenCalledWith(
        "✏️ Creating lemma:disambiguator",
        undefined,
        { disambiguator: 0, lemma: "amō" },
      );
      expect(logger.info).toHaveBeenCalledWith(
        "✏️ Created lemma:disambiguator",
        undefined,
        { disambiguator: 0, lemma: "amō" },
      );
    });

    it("should save the lexeme with reloading left on so cascaded forms receive its generated id", async () => {
      const lexeme = new Lexeme();
      lexeme.lemma = "rosa";
      lexeme.disambiguator = 0;

      lexemesRepository.save.mockResolvedValue(lexeme);

      await service.createManual(lexeme);

      expect(lexemesRepository.save).toHaveBeenCalledTimes(1);
      expect(lexemesRepository.save.mock.calls[0]).toStrictEqual([lexeme]);
    });

    it("should ingest words for the created lexeme", async () => {
      const lexeme = new Lexeme();
      lexeme.lemma = "amor";
      lexeme.disambiguator = 1;

      lexemesRepository.save.mockResolvedValue(lexeme);

      await service.createManual(lexeme);

      const ingestLexemeWordsCall =
        wordsService.ingestLexemeWords.mock.calls[0]?.[0];

      expect(ingestLexemeWordsCall).toBe(lexeme);
    });
  });

  describe("deleteManual", () => {
    it("should delete lexeme by lemma and disambiguator", async () => {
      await service.deleteManual("vir", 2);

      expect(lexemesRepository.delete).toHaveBeenCalledWith({
        disambiguator: 2,
        lemma: "vir",
      });
      expect(logger.info).toHaveBeenCalledWith(
        "🗑️ Deleting lemma:disambiguator",
        undefined,
        { disambiguator: 2, lemma: "vir" },
      );
      expect(logger.info).toHaveBeenCalledWith(
        "🗑️ Deleted lemma:disambiguator",
        undefined,
        { disambiguator: 2, lemma: "vir" },
      );
    });
  });

  describe("ingestManual", () => {
    let saved: Map<string, Lexeme>;

    beforeEach(async () => {
      saved = new Map();
      lexemesRepository.save.mockImplementation((async (lexeme: Lexeme) => {
        saved.set(lexeme.lemma, lexeme);
        return await Promise.resolve(lexeme);
      }) as never);

      await service.ingestManual();
    });

    it("should delete all stale lexemes from MANUAL_LEXEMES_TO_DELETE", () => {
      expect(
        lexemesRepository.delete.mock.calls
          .slice(0, MANUAL_LEXEMES_TO_DELETE.length)
          .map(([criteria]) => criteria),
      ).toStrictEqual(MANUAL_LEXEMES_TO_DELETE);
    });

    it.each([
      {
        declension: "first/second",
        forms: 30,
        lemma: "hic",
        partOfSpeech: "pronoun",
        principalParts: ["hic", "haec", "hoc"],
        translation: "he, she, it; ",
      },
      {
        declension: "first/second",
        forms: 30,
        lemma: "ille",
        partOfSpeech: "pronoun",
        principalParts: ["ille", "illa", "illud"],
        translation: "that (thing); those (things)",
      },
      {
        declension: "third",
        forms: 36,
        lemma: "omnis",
        partOfSpeech: "adjective",
        principalParts: ["omnis", "omnis", "omne"],
        translation: "every (sg), all (pl)",
      },
    ])("should save $lemma with every declined form", (expected) => {
      const lexeme = saved.get(expected.lemma);

      expect(lexeme?.partOfSpeech).toBe(expected.partOfSpeech);
      expect(lexeme?.disambiguator).toBe(100);
      expect(lexeme?.inflection).toMatchObject({
        declension: expected.declension,
        degree: "positive",
      });
      expect(
        lexeme?.principalParts.map(({ name, text }) => [name, ...text]),
      ).toStrictEqual([
        ["masculine", expected.principalParts[0]],
        ["feminine", expected.principalParts[1]],
        ["neuter", expected.principalParts[2]],
      ]);
      expect(lexeme?.translations?.[0]?.data).toBe(expected.translation);
      expect(lexeme?.forms).toHaveLength(expected.forms);
      expect(lexeme?.forms[0]).toMatchObject({
        case: "ablative",
        gender: "feminine",
        number: "plural",
      });
    });

    it("should link each declined form to its words, marks stripped", () => {
      const [formsByWord, linked] =
        wordsService.upsertWordsAndJunctions.mock.calls[0] ?? [];
      const hac = [...(formsByWord?.get("hac") ?? [])];

      expect(linked).toBe(saved.get("hic"));
      expect(formsByWord?.get("hujus")?.size).toBe(3);
      expect(hac).toHaveLength(1);
      expect(hac[0]).toMatchObject({
        case: "ablative",
        gender: "feminine",
        number: "singular",
      });
    });

    it.each([
      ["agr", "masculine", ["agrippa (male)"]],
      ["h", "feminine", ["hosta (female)"]],
      ["a", "neuter", ["aulus (male)", "aula (female)"]],
    ])(
      "should save the praenomen abbreviation %s as a %s noun",
      (abbreviation, gender, names) => {
        const lexeme = saved.get(abbreviation);

        expect(lexeme?.partOfSpeech).toBe("noun");
        expect(lexeme?.inflection).toMatchObject({ declension: "", gender });
        expect(
          lexeme?.principalParts.map(({ name, text }) => [name, ...text]),
        ).toStrictEqual([
          ["letters", abbreviation],
          ["period", `${abbreviation}.`],
        ]);
        expect(lexeme?.translations?.map(({ data }) => data)).toStrictEqual(
          names.map((name) => `Praenomen abbreviation: ${name}`),
        );
      },
    );

    it("should save a numeral for each number up to 3999", () => {
      const lexeme = saved.get("mdc");

      expect(lexeme?.partOfSpeech).toBe("numeral");
      expect(
        lexeme?.principalParts.map(({ name, text }) => [name, ...text]),
      ).toStrictEqual([["masculine", "mdc"]]);
      expect(lexeme?.translations?.map(({ data }) => data)).toStrictEqual([
        "Roman numeral: 1600 (one thousand, six hundred)",
      ]);
      expect(saved.has("mmmcmxcix")).toBe(true);
    });

    it("should ingest words for all created lexemes", () => {
      expect(wordsService.ingestLexemeWords).toHaveBeenCalledTimes(
        lexemesRepository.save.mock.calls.length,
      );
    });

    it("should log a milestone every 500 Roman numerals ingested", () => {
      expect(logger.debug).toHaveBeenCalledWith(
        "🔢 Ingesting Roman numerals",
        undefined,
        { current: 500, total: 3999 },
      );
    });
  });
});
