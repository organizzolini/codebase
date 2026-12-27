import { getRepositoryToken } from "@nestjs/typeorm";
import { InsertResult } from "typeorm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  type Form,
  Lexeme,
  PrincipalPart,
  Word,
  WordForm,
  WordLexeme,
} from "@codebase/lexico-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../../../testing/mocks";
import { LEXICO_INGESTION_BY_ID } from "../../../ingestion-run/ingestion-run.constants";

import { WordsService } from "./words.service";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { Provider } from "@nestjs/common";
import type { Repository } from "typeorm";

describe(WordsService, () => {
  let service: WordsService;
  let wordRepository: DeepMocked<Repository<Word>>;
  let wordLexemeRepository: DeepMocked<Repository<WordLexeme>>;
  let wordFormRepository: DeepMocked<Repository<WordForm>>;
  let logger: BuiltTestingModule<WordsService>["logger"];

  const mockInsertResult: InsertResult = Object.assign(new InsertResult(), {
    generatedMaps: [],
    identifiers: [],
    raw: [],
  });

  const createProviders = (): Provider[] => [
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
    const built = await buildTestingModule(WordsService, {
      providers: createProviders(),
    });

    service = built.instance;
    wordRepository = built.module.get(getRepositoryToken(Word));
    wordLexemeRepository = built.module.get(getRepositoryToken(WordLexeme));
    wordFormRepository = built.module.get(getRepositoryToken(WordForm));
    logger = built.logger;
  });

  beforeEach(() => {
    wordRepository.upsert.mockResolvedValue(mockInsertResult);
  });

  /** A form of this id, linked to no word. */
  const createForm = (id: string): Form =>
    ({ id, lexeme: new Lexeme(), wordForms: [] }) as unknown as Form;

  /** A lexeme with one principal part for each list of spellings. */
  const createLexeme = (id: string, ...texts: string[][]): Lexeme => {
    const lexeme = new Lexeme();
    lexeme.id = id;
    lexeme.principalParts = texts.map((text) =>
      Object.assign(new PrincipalPart(), { text }),
    );
    return lexeme;
  };

  const createWord = (id: string, data: string): Word =>
    Object.assign(new Word(), { data, id });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WordsService, {
      providers: createProviders(),
    });

    expect(instance).toBeInstanceOf(WordsService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(WordsService, { providers: createProviders() });
  });

  describe("getLexemeWords", () => {
    it("should return text from all principal parts", () => {
      const lexeme = createLexeme("", ["amo"], ["amare"], ["amavi"]);

      const result = service.getLexemeWords(lexeme);

      expect(result).toStrictEqual(["amo", "amare", "amavi"]);
    });

    it("should return empty array when no principal parts", () => {
      const lexeme = new Lexeme();
      lexeme.principalParts = [];

      const result = service.getLexemeWords(lexeme);

      expect(result).toStrictEqual([]);
    });

    it("should flatten multiple text entries from principal parts", () => {
      const lexeme = createLexeme("", ["amo", "amō"], ["amare", "amāre"]);

      const result = service.getLexemeWords(lexeme);

      expect(result).toStrictEqual(["amo", "amō", "amare", "amāre"]);
    });
  });

  describe("ingestLexemeWords", () => {
    it("should upsert normalized words for lexeme principal parts", async () => {
      const lexeme = createLexeme("amor:1", ["amo"], ["amare"]);

      const word1 = createWord("1", "amo");

      const word2 = createWord("2", "amare");
      wordRepository.find.mockResolvedValue([word1, word2]);

      await service.ingestLexemeWords(lexeme);

      expect(wordRepository.upsert).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ data: "amo" }),
          expect.objectContaining({ data: "amare" }),
        ]),
        {
          conflictPaths: ["data"],
          skipUpdateIfNoValuesChanged: true,
        },
      );
      expect(logger.info).toHaveBeenCalledWith(
        "🔤 Ingesting words for lexeme",
        undefined,
        {
          lexemeId: "amor:1",
        },
      );
      expect(logger.info).toHaveBeenCalledWith(
        "🔤 Ingested words for lexeme",
        undefined,
        {
          lexemeId: "amor:1",
        },
      );
    });

    it("should normalize words before upsert", async () => {
      const lexeme = createLexeme("amor:1", ["Amo"], ["amāre"]);

      const word = createWord("1", "amo");
      wordRepository.find.mockResolvedValue([word]);

      await service.ingestLexemeWords(lexeme);

      expect(wordRepository.upsert).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ data: "amo" }),
          expect.objectContaining({ data: "amare" }),
        ]),
        expect.anything(),
      );
    });

    it("should create WordLexeme junctions for ingested words", async () => {
      const lexeme = createLexeme("rosa:1", ["rosa"]);

      const word = createWord("1", "rosa");
      wordRepository.find.mockResolvedValue([word]);

      await service.ingestLexemeWords(lexeme);

      expect(wordLexemeRepository.createQueryBuilder).toHaveBeenCalledWith();
    });

    it("should escape capital letters during normalization", async () => {
      const lexeme = createLexeme("julius:1", ["Julius"]);

      const word = createWord("1", "_julius");
      wordRepository.find.mockResolvedValue([word]);

      await service.ingestLexemeWords(lexeme);

      expect(wordRepository.upsert).toHaveBeenCalledWith(
        expect.arrayContaining([expect.objectContaining({ data: "julius" })]),
        expect.anything(),
      );
    });

    it("should skip when no words provided", async () => {
      const lexeme = new Lexeme();
      lexeme.principalParts = [];

      await service.ingestLexemeWords(lexeme);

      expect(wordRepository.upsert).not.toHaveBeenCalled();
    });
  });

  describe("upsertWordsAndJunctions", () => {
    it("should upsert words with metadata fields", async () => {
      const formsByWord = new Map<string, Set<Form>>([["amo", new Set()]]);
      const lexeme = new Lexeme();
      lexeme.id = "amor:1";
      wordRepository.find.mockResolvedValue([]);

      await service.upsertWordsAndJunctions(formsByWord, lexeme);

      expect(wordRepository.upsert).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            createdBy: LEXICO_INGESTION_BY_ID,
            data: "amo",
            updatedBy: LEXICO_INGESTION_BY_ID,
          }),
        ]),
        {
          conflictPaths: ["data"],
          skipUpdateIfNoValuesChanged: true,
        },
      );
    });

    it("should skip when no words provided", async () => {
      const formsByWord = new Map<string, Set<Form>>();
      const lexeme = new Lexeme();

      await service.upsertWordsAndJunctions(formsByWord, lexeme);

      expect(wordRepository.upsert).not.toHaveBeenCalled();
    });

    it("should create WordLexeme and WordForm junctions", async () => {
      const form1 = createForm("form1");
      const formsByWord = new Map<string, Set<Form>>([
        ["rosa", new Set<Form>([form1])],
      ]);
      const lexeme = new Lexeme();
      lexeme.id = "rosa:1";

      const word = createWord("1", "rosa");
      wordRepository.find.mockResolvedValue([word]);

      await service.upsertWordsAndJunctions(formsByWord, lexeme);

      expect(wordLexemeRepository.createQueryBuilder).toHaveBeenCalledWith();
    });

    it("should link form to word via WordForm junction", async () => {
      const form1 = createForm("form1");
      const formsByWord = new Map<string, Set<Form>>([
        ["rosa", new Set<Form>([form1])],
      ]);
      const lexeme = new Lexeme();
      lexeme.id = "rosa:1";

      const word = createWord("1", "rosa");
      wordRepository.find.mockResolvedValue([word]);

      await service.upsertWordsAndJunctions(formsByWord, lexeme);

      expect(wordFormRepository.createQueryBuilder).toHaveBeenCalledWith();
    });

    it("should batch large sets of word forms", async () => {
      const forms: Form[] = [];
      for (let index = 0; index < 1500; index += 1) {
        forms.push(createForm(`form${index}`));
      }

      const formsByWord = new Map<string, Set<Form>>([
        ["rosa", new Set<Form>(forms)],
      ]);
      const lexeme = new Lexeme();
      lexeme.id = "rosa:1";

      const word = createWord("1", "rosa");
      wordRepository.find.mockResolvedValue([word]);

      await service.upsertWordsAndJunctions(formsByWord, lexeme);

      // Should call createQueryBuilder multiple times due to batching
      expect(
        wordFormRepository.createQueryBuilder.mock.calls.length,
      ).toBeGreaterThan(1);
      expect(logger.debug).toHaveBeenCalledWith(
        "🧩 Inserting word form chunks",
        undefined,
        {
          chunkSize: 1000,
          totalValues: 1500,
        },
      );
      expect(logger.debug).toHaveBeenCalledWith(
        "🧩 Inserted word form chunks",
        undefined,
        {
          chunksWritten: 2,
        },
      );
    });
  });
});
