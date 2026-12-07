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
  createLexemesMapper,
  createWordsMapper,
} from "../../../testing/mappers";
import { createRepositoryMock } from "../../../testing/mocks";
import { LexemesService } from "../lexemes/lexemes.service";
import { FormsService } from "../lexemes/modules/forms/forms.service";
import { NominalFormType } from "../lexemes/modules/forms/nominal-form.entities";
import { LexemeType } from "../lexemes/modules/lexeme-queries/lexeme.entities";

import { WordFormType } from "./modules/word-forms/word-form.entities";
import { WordLexemeType } from "./modules/word-lexemes/word-lexeme.entities";
import { WordType } from "./modules/word-queries/word.entities";
import { WORD_RELATIONS } from "./words.constants";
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
      mocks: [LexemesService],
      providers: [
        GraphqlServerService,
        FormsService,
        ...[Word, WordForm, WordLexeme].map((entity) => ({
          provide: getRepositoryToken(entity),
          useValue: createRepositoryMock(),
        })),
      ],
    });

    expect(instance).toBeInstanceOf(WordsService);
  });

  it("does not query for the word forms of no lexemes", async () => {
    expect.hasAssertions();

    const wordFormRepo = createRepositoryMock<WordForm>();
    const createQueryBuilder = vi.spyOn(wordFormRepo, "createQueryBuilder");
    const service = new WordsService(
      createRepositoryMock<Word>(),
      wordFormRepo,
      createRepositoryMock<WordLexeme>(),
      createLexemesMapper(),
      new FormsService(),
      new GraphqlServerService(),
    );

    await expect(service.findWordFormsByLexemeIds([])).resolves.toStrictEqual(
      [],
    );
    expect(createQueryBuilder).not.toHaveBeenCalled();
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
      createLexemesMapper(),
      new FormsService(),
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
      createLexemesMapper(),
      new FormsService(),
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
      createLexemesMapper(),
      new FormsService(),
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
      createLexemesMapper(),
      new FormsService(),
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
      createLexemesMapper(),
      new FormsService(),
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
      createLexemesMapper(),
      new FormsService(),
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

  it("finds word-form and word-lexeme links by id, each with its word joined", async () => {
    expect.hasAssertions();

    const formRows = [Object.assign(new WordForm(), { id: "word-form-1" })];
    const lexemeRows = [
      Object.assign(new WordLexeme(), { id: "word-lexeme-1" }),
    ];
    const formRepo = createRepositoryMock<WordForm>();
    const lexemeRepo = createRepositoryMock<WordLexeme>();
    vi.spyOn(formRepo, "find").mockResolvedValue(formRows);
    vi.spyOn(lexemeRepo, "find").mockResolvedValue(lexemeRows);
    const service = new WordsService(
      createRepositoryMock<Word>(),
      formRepo,
      lexemeRepo,
      createLexemesMapper(),
      new FormsService(),
      new GraphqlServerService(),
    );

    await expect(
      service.findWordFormsByIds(["word-form-1"]),
    ).resolves.toStrictEqual(formRows);
    await expect(
      service.findWordLexemesByIds(["word-lexeme-1"]),
    ).resolves.toStrictEqual(lexemeRows);
    expect(formRepo.find).toHaveBeenCalledWith({
      relations: { word: WORD_RELATIONS },
      where: { id: In(["word-form-1"]) },
    });
    expect(lexemeRepo.find).toHaveBeenCalledWith({
      relations: { word: WORD_RELATIONS },
      where: { id: In(["word-lexeme-1"]) },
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

  describe("toWordFormType", () => {
    const service = createWordsMapper();

    it("maps the form side of a word-form link, not the word side", () => {
      expect.hasAssertions();

      const wordForm = Object.assign(new WordForm(), {
        form: Object.assign(new NominalForm(), { id: "form-2" }),
        id: "word-form-2",
        word: Object.assign(new Word(), { data: "amo", id: "word-2" }),
      });
      const mapped = service.toWordFormType(wordForm);

      expect(mapped).toBeInstanceOf(WordFormType);
      expect(mapped.form).toBeInstanceOf(NominalFormType);
      expect(mapped).not.toHaveProperty("word");
    });
  });

  describe("toWordLexemeType", () => {
    const service = createWordsMapper();

    it("maps the lexeme side of a word-lexeme link, not the word side", () => {
      expect.hasAssertions();

      const wordLexeme = Object.assign(new WordLexeme(), {
        id: "word-lexeme-2",
        lexeme: Object.assign(new Lexeme(), { id: "lexeme-2" }),
        word: Object.assign(new Word(), { data: "amo", id: "word-2" }),
      });
      const mapped = service.toWordLexemeType(wordLexeme);

      expect(mapped).toBeInstanceOf(WordLexemeType);
      expect(mapped.lexeme).toBeInstanceOf(LexemeType);
      expect(mapped).not.toHaveProperty("word");
    });
  });
});
