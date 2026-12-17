import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import {
  In,
  Lexeme,
  NominalForm,
  Word,
  WordForm,
  WordLexeme,
} from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createWordFormsMapper,
  createWordLexemesMapper,
  createWordsMapper,
} from "../../../testing/mappers";
import { createRepositoryMock } from "../../../testing/mocks";
import { NominalFormType } from "../lexemes/modules/forms/form.entities";
import { LexemeType } from "../lexemes/modules/lexeme-queries/lexeme-queries.entities";

import { WordFormType } from "./modules/word-forms/word-form.entities";
import { WordFormsService } from "./modules/word-forms/word-forms.service";
import { WordLexemeType } from "./modules/word-lexemes/word-lexeme.entities";
import { WordLexemesService } from "./modules/word-lexemes/word-lexemes.service";
import { WordType } from "./modules/word-queries/word-queries.entities";
import { WordsService } from "./words.service";

/** Builds a word whose links loaded their form and lexeme, but not the word. */
function createWord(): Word {
  const word = Object.assign(new Word(), { data: "amor", id: "word-1" });
  word.wordForms = [
    Object.assign(new WordForm(), {
      form: Object.assign(new NominalForm(), {
        case: "nominative",
        id: "form-1",
        number: "singular",
      }),
      id: "word-form-1",
    }),
  ];
  word.wordLexemes = [
    Object.assign(new WordLexeme(), {
      id: "word-lexeme-1",
      lexeme: Object.assign(new Lexeme(), { id: "lexeme-1", lemma: "amor" }),
    }),
  ];
  return word;
}

describe(WordsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WordsService, {
      mocks: [WordFormsService, WordLexemesService],
      providers: [
        GraphqlServerService,
        ...[Word, WordForm, WordLexeme].map((entity) => ({
          provide: getRepositoryToken(entity),
          useValue: createRepositoryMock(),
        })),
      ],
    });

    expect(instance).toBeInstanceOf(WordsService);
  });

  it("finds a single word by surface data with all relations", async () => {
    expect.hasAssertions();

    const mockWord = new Word();
    mockWord.id = "word-1";
    mockWord.data = "amo";

    const wordRepo = createRepositoryMock<Word>();
    vi.spyOn(wordRepo, "findOne").mockResolvedValue(mockWord);

    const service = new WordsService(
      wordRepo,
      createRepositoryMock<WordForm>(),
      createRepositoryMock<WordLexeme>(),
      createWordFormsMapper(),
      createWordLexemesMapper(),
      new GraphqlServerService(),
    );

    const result = await service.findByData("amo");

    expect(wordRepo.findOne).toHaveBeenCalledWith({
      relations: {
        wordForms: {
          form: true,
        },
        wordLexemes: {
          lexeme: {
            forms: true,
            inflection: true,
            principalParts: true,
            pronunciations: true,
            translations: true,
          },
        },
      },
      where: { data: "amo" },
    });
    expect(result).toBe(mockWord);
  });

  it("finds a batch of words by data and preserves input ordering in the repository query", async () => {
    expect.hasAssertions();

    const wordRepo = createRepositoryMock<Word>();
    const words: Word[] = [new Word(), new Word()];
    const [firstWord, secondWord] = words;
    if (!firstWord || !secondWord) {
      throw new Error("Expected two test words");
    }
    firstWord.id = "word-1";
    firstWord.data = "amo";
    secondWord.id = "word-2";
    secondWord.data = "amare";
    vi.spyOn(wordRepo, "find").mockResolvedValue(words);

    const service = new WordsService(
      wordRepo,
      createRepositoryMock<WordForm>(),
      createRepositoryMock<WordLexeme>(),
      createWordFormsMapper(),
      createWordLexemesMapper(),
      new GraphqlServerService(),
    );

    const result = await service.findByDataList(["amo", "amare"]);

    expect(wordRepo.find).toHaveBeenCalledWith({
      relations: {
        wordForms: {
          form: true,
        },
        wordLexemes: {
          lexeme: {
            forms: true,
            inflection: true,
            principalParts: true,
            pronunciations: true,
            translations: true,
          },
        },
      },
      where: { data: In(["amo", "amare"]) },
    });
    expect(result).toStrictEqual(words);
  });

  it("orders batched words by first request, once each, omitting misses", async () => {
    expect.hasAssertions();

    const amo = new Word();
    amo.data = "amo";
    const amare = new Word();
    amare.data = "amare";
    const wordRepo = createRepositoryMock<Word>();
    vi.spyOn(wordRepo, "find").mockResolvedValue([amo, amare]);

    const service = new WordsService(
      wordRepo,
      createRepositoryMock<WordForm>(),
      createRepositoryMock<WordLexeme>(),
      createWordFormsMapper(),
      createWordLexemesMapper(),
      new GraphqlServerService(),
    );

    await expect(
      service.findByDataList(["amare", "amas", "amo", "amare"]),
    ).resolves.toStrictEqual([amare, amo]);
  });

  it("returns empty arrays immediately for empty lookup batches", async () => {
    expect.hasAssertions();

    const wordRepo = createRepositoryMock<Word>();
    const findSpy = vi.spyOn(wordRepo, "find");

    const service = new WordsService(
      wordRepo,
      createRepositoryMock<WordForm>(),
      createRepositoryMock<WordLexeme>(),
      createWordFormsMapper(),
      createWordLexemesMapper(),
      new GraphqlServerService(),
    );

    await expect(service.findByDataList([])).resolves.toStrictEqual([]);
    await expect(service.findByIds([])).resolves.toStrictEqual([]);
    expect(findSpy).not.toHaveBeenCalled();
  });

  it("returns linked forms and lexeme junction rows for a word surface", async () => {
    expect.hasAssertions();

    const mockWord = new Word();
    mockWord.wordForms = [new WordForm()];
    mockWord.wordLexemes = [new WordLexeme()];

    const wordRepo = createRepositoryMock<Word>();
    vi.spyOn(wordRepo, "findOne")
      .mockResolvedValueOnce(mockWord)
      .mockResolvedValueOnce(mockWord)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null);

    const service = new WordsService(
      wordRepo,
      createRepositoryMock<WordForm>(),
      createRepositoryMock<WordLexeme>(),
      createWordFormsMapper(),
      createWordLexemesMapper(),
      new GraphqlServerService(),
    );

    await expect(service.findFormsByData("amo")).resolves.toStrictEqual(
      mockWord.wordForms,
    );
    await expect(service.findLexemeLinksByData("amo")).resolves.toStrictEqual(
      mockWord.wordLexemes,
    );
    await expect(service.findFormsByData("unknown")).resolves.toStrictEqual([]);
    await expect(
      service.findLexemeLinksByData("unknown"),
    ).resolves.toStrictEqual([]);
  });

  it("loads rows by ids and nested form and lexeme rows by word id", async () => {
    expect.hasAssertions();

    const wordRepo = createRepositoryMock<Word>();
    const formRepo = createRepositoryMock<WordForm>();
    const lexemeRepo = createRepositoryMock<WordLexeme>();

    const words: Word[] = [new Word()];
    const [firstWord] = words;
    if (!firstWord) {
      throw new Error("Expected a test word");
    }
    firstWord.id = "word-1";
    vi.spyOn(wordRepo, "find").mockResolvedValue(words);

    const formRows = [new WordForm()];
    const lexemeRows = [new WordLexeme()];
    vi.spyOn(formRepo, "find").mockResolvedValue(formRows);
    vi.spyOn(lexemeRepo, "find").mockResolvedValue(lexemeRows);

    const service = new WordsService(
      wordRepo,
      formRepo,
      lexemeRepo,
      createWordFormsMapper(),
      createWordLexemesMapper(),
      new GraphqlServerService(),
    );

    await expect(service.findByIds(["word-1"])).resolves.toStrictEqual(words);
    await expect(service.findFormRowsByWordId("word-1")).resolves.toStrictEqual(
      formRows,
    );
    await expect(
      service.findLexemeRowsByWordId("word-1"),
    ).resolves.toStrictEqual(lexemeRows);

    expect(wordRepo.find).toHaveBeenCalledWith({
      relations: {
        wordForms: {
          form: true,
        },
        wordLexemes: {
          lexeme: {
            forms: true,
            inflection: true,
            principalParts: true,
            pronunciations: true,
            translations: true,
          },
        },
      },
      where: { id: In(["word-1"]) },
    });
  });

  describe("toWordType", () => {
    const service = createWordsMapper();

    it("maps a word and the links it loaded to their GraphQL types", () => {
      expect.hasAssertions();

      const mapped = service.toWordType(createWord());

      expect(mapped).toBeInstanceOf(WordType);
      expect(mapped).toMatchObject({ data: "amor", id: "word-1" });
      expect(mapped.wordForms.edges[0]?.node).toBeInstanceOf(WordFormType);
      expect(mapped.wordForms.edges[0]?.node.form).toBeInstanceOf(
        NominalFormType,
      );
      expect(mapped.wordLexemes.edges[0]?.node).toBeInstanceOf(WordLexemeType);
      expect(mapped.wordLexemes.edges[0]?.node.lexeme).toBeInstanceOf(
        LexemeType,
      );
      expect(mapped.wordLexemes.edges[0]?.node.lexeme).toMatchObject({
        lemma: "amor",
      });
    });

    it("leaves the word side of each link to its resolver", () => {
      expect.hasAssertions();

      const mapped = service.toWordType(createWord());

      expect(mapped.wordForms.edges[0]?.node).not.toHaveProperty("word");
      expect(mapped.wordLexemes.edges[0]?.node).not.toHaveProperty("word");
    });
  });
});
