import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import {
  AdjectivalForm,
  AdverbForm,
  FiniteVerbForm,
  Form,
  GerundForm,
  InfinitiveForm,
  Lexeme,
  NominalForm,
  ParticipleForm,
  SupineForm,
  Token,
  Translation,
  Word,
  WordForm,
  WordLexeme,
} from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../../../../../testing/mocks";

import { WordCandidatesService } from "./word-candidates.service";

/** Builds a lexeme with one translation, its forms attached. */
function lexeme(lemma: string, data: null | string): Lexeme {
  const entry = new Lexeme();
  entry.id = `${lemma}-id`;
  entry.lemma = lemma;
  entry.partOfSpeech = "noun";
  entry.translations = data === null ? [] : [new Translation(data, entry)];
  return entry;
}

/** Links a form to its lexeme and a word, as a word-form row. */
function link(form: Form, entry: Lexeme): WordForm {
  form.lexeme = entry;
  const wordForm = new WordForm();
  wordForm.form = form;
  return wordForm;
}

/** Builds a nominal form for the given case and number. */
function nominal(
  case_: NominalForm["case"],
  number: NominalForm["number"],
): NominalForm {
  const form = new NominalForm();
  form.case = case_;
  form.number = number;
  return form;
}

describe(WordCandidatesService, () => {
  const instance = new WordCandidatesService(
    createRepositoryMock<Token>(),
    createRepositoryMock<WordForm>(),
    createRepositoryMock<WordLexeme>(),
  );

  /** Describes a form through the candidate a word-form link to it maps to. */
  function describeForm(form: Form): string | undefined {
    return instance.toWordCandidates([link(form, lexeme("x", null))])[0]
      ?.description;
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WordCandidatesService, {
      providers: [Token, WordForm, WordLexeme].map((entity) => ({
        provide: getRepositoryToken(entity),
        useValue: createRepositoryMock(),
      })),
    });

    expect(instance).toBeInstanceOf(WordCandidatesService);
  });

  it.each([
    ["a missing token", null],
    ["a token with no word", { isPunctuation: false, word: null }],
    ["a punctuation token", { isPunctuation: true, word: new Word() }],
  ])("finds no word forms for %s", async (_, token) => {
    expect.hasAssertions();

    const tokenRepo = createRepositoryMock<Token>();
    vi.spyOn(tokenRepo, "findOne").mockResolvedValue(
      token as unknown as null | Token,
    );
    const wordFormRepo = createRepositoryMock<WordForm>();
    const find = vi.spyOn(wordFormRepo, "find");
    const service = new WordCandidatesService(
      tokenRepo,
      wordFormRepo,
      createRepositoryMock<WordLexeme>(),
    );

    await expect(
      service.findWordFormsForToken("token-1"),
    ).resolves.toStrictEqual([]);
    expect(find).not.toHaveBeenCalled();
  });

  it("finds the word forms of the token's word", async () => {
    expect.hasAssertions();

    const word = new Word();
    word.id = "word-1";
    const token = new Token();
    token.id = "token-1";
    token.isPunctuation = false;
    token.word = word;

    const tokenRepo = createRepositoryMock<Token>();
    vi.spyOn(tokenRepo, "findOne").mockResolvedValue(token);
    const wordFormRepo = createRepositoryMock<WordForm>();
    const find = vi.spyOn(wordFormRepo, "find").mockResolvedValue([]);
    const service = new WordCandidatesService(
      tokenRepo,
      wordFormRepo,
      createRepositoryMock<WordLexeme>(),
    );

    await service.findWordFormsForToken("token-1");

    expect(find).toHaveBeenCalledWith({
      order: { form: { lexeme: { translations: { id: "ASC" } } }, id: "ASC" },
      relations: { form: { lexeme: { translations: true } } },
      where: { word: { id: "word-1" } },
    });
  });

  it("finds the word lexemes of the token's word with their translations", async () => {
    expect.hasAssertions();

    const word = new Word();
    word.id = "word-1";
    const token = new Token();
    token.isPunctuation = false;
    token.word = word;

    const tokenRepo = createRepositoryMock<Token>();
    vi.spyOn(tokenRepo, "findOne").mockResolvedValue(token);
    const wordLexemeRepo = createRepositoryMock<WordLexeme>();
    const find = vi.spyOn(wordLexemeRepo, "find").mockResolvedValue([]);
    const service = new WordCandidatesService(
      tokenRepo,
      createRepositoryMock<WordForm>(),
      wordLexemeRepo,
    );

    await service.findWordLexemesForToken("token-1");

    expect(find).toHaveBeenCalledWith({
      order: { id: "ASC", lexeme: { translations: { id: "ASC" } } },
      relations: { lexeme: { translations: true } },
      where: { word: { id: "word-1" } },
    });
  });

  it("finds no word lexemes for a token with no word", async () => {
    expect.hasAssertions();

    const tokenRepo = createRepositoryMock<Token>();
    vi.spyOn(tokenRepo, "findOne").mockResolvedValue(null);
    const service = new WordCandidatesService(
      tokenRepo,
      createRepositoryMock<WordForm>(),
      createRepositoryMock<WordLexeme>(),
    );

    await expect(
      service.findWordLexemesForToken("token-1"),
    ).resolves.toStrictEqual([]);
  });

  describe("describing a form", () => {
    it("describes a nominal form by case and number", () => {
      expect(describeForm(nominal("ablative", "singular"))).toBe(
        "ablative singular",
      );
    });

    it("describes a finite verb form by tense, mood, voice, person, and number", () => {
      const form = new FiniteVerbForm();
      form.tense = "present";
      form.mood = "indicative";
      form.voice = "active";
      form.person = "first";
      form.number = "singular";

      expect(describeForm(form)).toBe(
        "present indicative active first singular",
      );
    });
  });

  describe("the other form kinds", () => {
    it.each<readonly [string, Form, string]>([
      [
        "an adjectival form",
        Object.assign(new AdjectivalForm(), {
          case: "genitive",
          gender: "feminine",
          number: "plural",
        }),
        "feminine genitive plural",
      ],
      [
        "a participle",
        Object.assign(new ParticipleForm(), {
          tense: "perfect",
          voice: "passive",
        }),
        "perfect passive participle",
      ],
      [
        "an infinitive",
        Object.assign(new InfinitiveForm(), {
          tense: "present",
          voice: "active",
        }),
        "present active infinitive",
      ],
      [
        "a gerund",
        Object.assign(new GerundForm(), { case: "dative" }),
        "dative gerund",
      ],
      [
        "a supine",
        Object.assign(new SupineForm(), { case: "accusative" }),
        "accusative supine",
      ],
      [
        "an adverb",
        Object.assign(new AdverbForm(), { degree: "comparative" }),
        "comparative adverb",
      ],
    ])("describes %s", (_, form, description) => {
      expect(describeForm(form)).toBe(description);
    });

    it("refuses a form of an unknown kind rather than describing it as nothing", () => {
      expect(() => describeForm(new Form())).toThrow("Cannot describe a Form");
    });
  });

  describe("toWordCandidates", () => {
    it("maps each word-form link to a candidate with its lexeme and first translation", () => {
      const arma = lexeme("arma", "arms");
      const candidates = instance.toWordCandidates([
        link(nominal("nominative", "plural"), arma),
        link(nominal("accusative", "plural"), arma),
      ]);

      expect(candidates).toMatchObject([
        {
          definition: "arms",
          description: "nominative plural",
          lemma: "arma",
          lexemeId: "arma-id",
          partOfSpeech: "noun",
        },
        {
          definition: "arms",
          description: "accusative plural",
          lemma: "arma",
          lexemeId: "arma-id",
          partOfSpeech: "noun",
        },
      ]);
    });

    it("lists every translation of the lexeme, in stored order", () => {
      const arma = lexeme("arma", "arms");
      arma.translations?.push(new Translation("weapons", arma));

      const candidates = instance.toWordCandidates([
        link(nominal("nominative", "plural"), arma),
      ]);

      expect(candidates[0]?.translations).toStrictEqual(["arms", "weapons"]);
    });

    it("returns a null definition when the lexeme has no translation", () => {
      const candidates = instance.toWordCandidates([
        link(nominal("genitive", "singular"), lexeme("rosa", null)),
      ]);

      expect(candidates[0]?.definition).toBeNull();
      expect(candidates[0]?.translations).toStrictEqual([]);
    });

    it("returns a null definition when the translations were not loaded", () => {
      const rosa = lexeme("rosa", null);
      delete rosa.translations;
      const headword = Object.assign(new WordLexeme(), { lexeme: rosa });
      const unknown = { definition: null, translations: [] };

      expect(
        instance.toWordCandidates([
          link(nominal("genitive", "singular"), rosa),
        ]),
      ).toMatchObject([unknown]);
      expect(instance.toHeadwordCandidates([headword], [])).toMatchObject([
        unknown,
      ]);
    });

    it("returns no candidates for no word-form links", () => {
      expect(instance.toWordCandidates([])).toStrictEqual([]);
    });
  });

  describe("toHeadwordCandidates", () => {
    /** Links a word to a lexeme, as a word-lexeme row. */
    function headword(entry: Lexeme): WordLexeme {
      const wordLexeme = new WordLexeme();
      wordLexeme.lexeme = entry;
      return wordLexeme;
    }

    it("lists a lexeme the word is a headword of, described as its headword", () => {
      const entry = lexeme("ab", "from");
      entry.partOfSpeech = "preposition";

      expect(
        instance.toHeadwordCandidates([headword(entry)], []),
      ).toMatchObject([
        {
          definition: "from",
          description: "headword",
          lemma: "ab",
          lexemeId: "ab-id",
          partOfSpeech: "preposition",
          translations: ["from"],
        },
      ]);
    });

    it("leaves out a lexeme one of the word's forms already names", () => {
      const entry = lexeme("arma", "arms");
      const forms = [link(nominal("nominative", "plural"), entry)];

      expect(
        instance.toHeadwordCandidates([headword(entry)], forms),
      ).toStrictEqual([]);
    });
  });

  describe("findCandidatesForToken", () => {
    it("lists the forms' candidates, then the headwords no form names", async () => {
      expect.hasAssertions();

      const cano = lexeme("cano", null);
      const ab = lexeme("ab", null);
      const headword = new WordLexeme();
      headword.lexeme = ab;
      const form = Object.assign(new FiniteVerbForm(), {
        mood: "indicative",
        number: "singular",
        person: "first",
        tense: "present",
        voice: "active",
      });
      const service = new WordCandidatesService(
        createRepositoryMock<Token>(),
        createRepositoryMock<WordForm>(),
        createRepositoryMock<WordLexeme>(),
      );
      vi.spyOn(service, "findWordFormsForToken").mockResolvedValue([
        link(form, cano),
      ]);
      vi.spyOn(service, "findWordLexemesForToken").mockResolvedValue([
        headword,
      ]);

      await expect(
        service.findCandidatesForToken("token-1"),
      ).resolves.toMatchObject([
        {
          description: "present indicative active first singular",
          lemma: "cano",
        },
        { description: "headword", lemma: "ab" },
      ]);
    });
  });
});
