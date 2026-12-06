import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import {
  In,
  Lexeme,
  NominalForm,
  NounInflection,
  PrincipalPart,
  Pronunciation,
  Translation,
  WordLexeme,
} from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../testing/mocks";

import { LexemesService } from "./lexemes.service";
import { FormsService } from "./modules/forms/forms.service";
import { NominalFormType } from "./modules/forms/nominal-form.entities";
import { InflectionsService } from "./modules/inflections/inflections.service";
import { NounInflectionType } from "./modules/inflections/noun-inflection.entities";
import { PrincipalPartType } from "./modules/lexeme-details/principal-part.entities";
import { PronunciationType } from "./modules/lexeme-details/pronunciation.entities";
import { TranslationType } from "./modules/lexeme-details/translation.entities";
import { LexemeType } from "./modules/lexeme-queries/lexeme.entities";

const CREATED_AT = new Date("2025-01-01T00:00:00Z");
const UPDATED_AT = new Date("2025-01-02T00:00:00Z");

/** The shared base columns every mapped row carries in these tests. */
const BASE_COLUMNS = {
  createdAt: CREATED_AT,
  createdBy: null,
  deletedAt: null,
  deletedBy: null,
  updatedAt: UPDATED_AT,
  updatedBy: null,
} as const;

/** Builds a lexeme with every relation loaded, as a lookup returns one. */
function createLexeme(): Lexeme {
  const lexeme = Object.assign(new Lexeme(), {
    ...BASE_COLUMNS,
    disambiguator: 0,
    id: "lexeme-1",
    lemma: "puella",
    partOfSpeech: "noun",
  });
  lexeme.forms = [
    Object.assign(new NominalForm(), {
      case: "nominative",
      id: "form-1",
      number: "singular",
    }),
  ];
  lexeme.inflection = Object.assign(new NounInflection(), {
    declension: "first",
    gender: "feminine",
    id: "inflection-1",
  });
  lexeme.principalParts = [
    Object.assign(new PrincipalPart(), {
      ...BASE_COLUMNS,
      id: "part-1",
      lexeme,
      name: "nominative",
      text: ["puella"],
    }),
  ];
  lexeme.pronunciations = [
    Object.assign(new Pronunciation(), {
      ...BASE_COLUMNS,
      id: "pronunciation-1",
      lexeme,
      phonemes: null,
      phonemic: "/ˈpu.el.la/",
      phonetic: null,
      variant: "classical",
    }),
  ];
  lexeme.translations = [
    Object.assign(new Translation("girl", lexeme), {
      ...BASE_COLUMNS,
      id: "translation-1",
      translationFullTextSearch: "'girl':1",
    }),
  ];
  lexeme.wordLexemes = [new WordLexeme()];
  return lexeme;
}

describe(LexemesService, () => {
  const service = new LexemesService(
    createRepositoryMock<Lexeme>(),
    new FormsService(),
    new InflectionsService(),
    new GraphqlServerService(),
  );

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LexemesService, {
      providers: [
        GraphqlServerService,
        {
          provide: getRepositoryToken(Lexeme),
          useValue: createRepositoryMock<Lexeme>(),
        },
        FormsService,
        InflectionsService,
      ],
    });

    expect(instance).toBeInstanceOf(LexemesService);
  });

  it("finds a single lexeme by id with relations", async () => {
    expect.hasAssertions();

    const mockLexeme = new Lexeme();
    mockLexeme.id = "lex-1";
    mockLexeme.lemma = "amō";

    const mockRepo = createRepositoryMock<Lexeme>();
    vi.spyOn(mockRepo, "findOne").mockResolvedValue(mockLexeme);

    const lexemesService = new LexemesService(
      mockRepo,
      new FormsService(),
      new InflectionsService(),
      new GraphqlServerService(),
    );
    const result = await lexemesService.findById("lex-1");

    expect(mockRepo.findOne).toHaveBeenCalledWith({
      relations: {
        forms: true,
        inflection: true,
        principalParts: true,
        pronunciations: true,
        translations: true,
      },
      where: { id: "lex-1" },
    });
    expect(result).toBe(mockLexeme);
  });

  it("returns null when lexeme not found by id", async () => {
    expect.hasAssertions();

    const mockRepo = createRepositoryMock<Lexeme>();
    vi.spyOn(mockRepo, "findOne").mockResolvedValue(null);

    const lexemesService = new LexemesService(
      mockRepo,
      new FormsService(),
      new InflectionsService(),
      new GraphqlServerService(),
    );
    const result = await lexemesService.findById("missing-id");

    expect(result).toBeNull();
  });

  it("finds multiple lexemes by ids with relations", async () => {
    expect.hasAssertions();

    const mockLexeme1 = new Lexeme();
    mockLexeme1.id = "lex-1";
    const mockLexeme2 = new Lexeme();
    mockLexeme2.id = "lex-2";

    const mockRepo = createRepositoryMock<Lexeme>();
    vi.spyOn(mockRepo, "find").mockResolvedValue([mockLexeme1, mockLexeme2]);

    const lexemesService = new LexemesService(
      mockRepo,
      new FormsService(),
      new InflectionsService(),
      new GraphqlServerService(),
    );
    const result = await lexemesService.findByIds(["lex-1", "lex-2"]);

    expect(mockRepo.find).toHaveBeenCalledWith({
      relations: {
        forms: true,
        inflection: true,
        principalParts: true,
        pronunciations: true,
        translations: true,
      },
      where: { id: In(["lex-1", "lex-2"]) },
    });
    expect(result).toStrictEqual([mockLexeme1, mockLexeme2]);
  });

  it("returns empty array immediately when ids array is empty", async () => {
    expect.hasAssertions();

    const mockRepo = createRepositoryMock<Lexeme>();
    const findSpy = vi.spyOn(mockRepo, "find");

    const lexemesService = new LexemesService(
      mockRepo,
      new FormsService(),
      new InflectionsService(),
      new GraphqlServerService(),
    );
    const result = await lexemesService.findByIds([]);

    expect(findSpy).not.toHaveBeenCalled();
    expect(result).toStrictEqual([]);
  });

  describe("toLexemeType", () => {
    it("maps a lexeme and every loaded relation to their GraphQL types", () => {
      expect.hasAssertions();

      const mapped = service.toLexemeType(createLexeme());

      expect(mapped).toBeInstanceOf(LexemeType);
      expect(mapped).toMatchObject(
        Object.assign(new LexemeType(), {
          ...BASE_COLUMNS,
          disambiguator: 0,
          etymology: undefined,
          forms: {
            edges: [
              {
                cursor: expect.any(String),
                node: Object.assign(new NominalFormType(), {
                  case: "nominative",
                  id: "form-1",
                  number: "singular",
                }),
              },
            ],
            pageInfo: {
              endCursor: expect.any(String),
              hasNextPage: false,
              hasPreviousPage: false,
              startCursor: expect.any(String),
            },
            totalCount: 1,
          },
          id: "lexeme-1",
          inflection: Object.assign(new NounInflectionType(), {
            declension: "first",
            gender: "feminine",
            id: "inflection-1",
          }),
          lemma: "puella",
          partOfSpeech: "noun",
          principalParts: {
            edges: [
              {
                cursor: expect.any(String),
                node: Object.assign(new PrincipalPartType(), {
                  ...BASE_COLUMNS,
                  id: "part-1",
                  name: "nominative",
                  text: ["puella"],
                }),
              },
            ],
            pageInfo: {
              endCursor: expect.any(String),
              hasNextPage: false,
              hasPreviousPage: false,
              startCursor: expect.any(String),
            },
            totalCount: 1,
          },
          pronunciations: {
            edges: [
              {
                cursor: expect.any(String),
                node: Object.assign(new PronunciationType(), {
                  ...BASE_COLUMNS,
                  id: "pronunciation-1",
                  phonemes: null,
                  phonemic: "/ˈpu.el.la/",
                  phonetic: null,
                  variant: "classical",
                }),
              },
            ],
            pageInfo: {
              endCursor: expect.any(String),
              hasNextPage: false,
              hasPreviousPage: false,
              startCursor: expect.any(String),
            },
            totalCount: 1,
          },
          translations: {
            edges: [
              {
                cursor: expect.any(String),
                node: Object.assign(new TranslationType(), {
                  ...BASE_COLUMNS,
                  data: "girl",
                  id: "translation-1",
                }),
              },
            ],
            pageInfo: {
              endCursor: expect.any(String),
              hasNextPage: false,
              hasPreviousPage: false,
              startCursor: expect.any(String),
            },
            totalCount: 1,
          },
        }),
      );
    });

    it("leaves out the junction rows to the words that can represent it", () => {
      expect.hasAssertions();

      expect(service.toLexemeType(createLexeme())).not.toHaveProperty(
        "wordLexemes",
      );
    });

    it("keeps a relation the query did not join unset, and a null one null", () => {
      expect.hasAssertions();

      const lexeme = Object.assign(new Lexeme(), {
        id: "lexeme-2",
        inflection: null,
        pronunciations: null,
      });

      expect(service.toLexemeType(lexeme)).toMatchObject({
        forms: undefined,
        id: "lexeme-2",
        inflection: null,
        principalParts: undefined,
        pronunciations: null,
        translations: undefined,
      });
    });
  });

  describe("toTranslationType", () => {
    it("leaves out the lexeme join and the full-text search vector", () => {
      expect.hasAssertions();

      const translation = Object.assign(new Translation("rose", new Lexeme()), {
        id: "translation-2",
        translationFullTextSearch: "'rose':1",
      });
      const mapped = service.toTranslationType(translation);

      expect(mapped).toBeInstanceOf(TranslationType);
      expect(mapped).toMatchObject({ data: "rose", id: "translation-2" });
      expect(mapped).not.toHaveProperty("lexeme");
      expect(mapped).not.toHaveProperty("translationFullTextSearch");
    });
  });
});
