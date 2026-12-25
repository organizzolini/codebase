/* cspell:words Aeneid arma cano puella puellam servus vergil virumque */

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import {
  Author,
  Lexeme,
  Line,
  NominalForm,
  NounInflection,
  PrincipalPart,
  Pronunciation,
  Text,
  Token,
  Translation,
  Word,
  WordForm,
  WordLexeme,
} from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";

import {
  type LexicoGraphqlApplication,
  startLexicoGraphqlApplication,
} from "../testing/applications/graphql-application";
import { DATABASE_TIMEOUT_MILLISECONDS } from "../testing/database";

import { DictionaryModule } from "./modules/dictionary/dictionary.module";
import { LexemesModule } from "./modules/lexemes/lexemes.module";
import { LiteratureModule } from "./modules/literature/literature.module";
import { WordsModule } from "./modules/words/words.module";

import type { RepositoryOf } from "../testing/word-lookups";

/** The fields of one type, as an introspection query returns them. */
const introspectedTypeSchema = z.object({
  fields: z.array(z.object({ name: z.string() })),
});

/** A page of headings, as `dictionaryLevel` returns it. */
const levelSchema = z.object({
  headings: z.array(z.object({ count: z.number(), filter: z.string() })),
  pageInfo: z.object({ total: z.number() }),
});

/** The total of a `dictionaryLemmas` page. */
const totalSchema = z.object({ pageInfo: z.object({ total: z.number() }) });

/** The levels the dictionary tests group by. */
const GROUPING = { levels: ["part-of-speech", "declension"] };

/** The id and audit columns every soft-deletable type exposes. */
const AUDIT_FIELDS = [
  "createdAt",
  "createdBy",
  "deletedAt",
  "deletedBy",
  "id",
  "updatedAt",
  "updatedBy",
] as const;

/** Seeded rows, by the key queries look them up with. */
interface Seeded {
  readonly lexeme: Lexeme;
}

/**
 * Seeds one noun with its relations, an inflected word linking back to it, and a literature line using that word.
 */
async function seed(repository: RepositoryOf): Promise<Seeded> {
  const lexeme = new Lexeme();
  lexeme.lemma = "puella";
  lexeme.partOfSpeech = "noun";
  const form = new NominalForm();
  form.case = "accusative";
  form.number = "singular";
  lexeme.forms = [form];
  const inflection = new NounInflection();
  inflection.declension = "first";
  inflection.gender = "feminine";
  lexeme.inflection = inflection;
  const principalPart = new PrincipalPart();
  principalPart.name = "nominative";
  principalPart.text = ["puella"];
  lexeme.principalParts = [principalPart];
  const pronunciation = new Pronunciation();
  pronunciation.variant = "classical";
  pronunciation.phonemic = "/ˈpu.el.la/";
  lexeme.pronunciations = [pronunciation];
  lexeme.translations = [new Translation("girl", lexeme)];
  const savedLexeme = await repository(Lexeme).save(lexeme);

  const word = new Word();
  word.data = "puellam";
  const savedWord = await repository(Word).save(word);
  const wordForm = new WordForm();
  wordForm.form = form;
  wordForm.word = savedWord;
  await repository(WordForm).save(wordForm);
  const wordLexeme = new WordLexeme();
  wordLexeme.lexeme = savedLexeme;
  wordLexeme.word = savedWord;
  await repository(WordLexeme).save(wordLexeme);

  await seedLiterature(repository, savedWord);
  await seedDictionary(repository);

  return { lexeme: savedLexeme };
}

/** Seeds the lemmas the dictionary groups beside *puella*. */
async function seedDictionary(repository: RepositoryOf): Promise<void> {
  const nouns = [
    ["rosa", "first", "feminine", "rose"],
    ["servus", "second", "masculine", "slave"],
  ] as const;

  for (const [lemma, declension, gender, meaning] of nouns) {
    const noun = Object.assign(new Lexeme(), { lemma, partOfSpeech: "noun" });
    noun.inflection = Object.assign(new NounInflection(), {
      declension,
      gender,
    });
    noun.translations = [new Translation(meaning, noun)];
    await repository(Lexeme).save(noun);
  }

  const verb = Object.assign(new Lexeme(), {
    lemma: "amo",
    partOfSpeech: "verb",
  });
  verb.translations = [new Translation("love", verb)];
  await repository(Lexeme).save(verb);
}

/** Seeds an author, a work with one book, and one line whose token is `word`. */
async function seedLiterature(
  repository: RepositoryOf,
  word: Word,
): Promise<void> {
  const author = new Author();
  author.name = "Vergil";
  author.slug = "vergil";
  author.metadata = { era: "augustan" };
  const savedAuthor = await repository(Author).save(author);

  const work = new Text();
  work.author = savedAuthor;
  work.slug = "vergil/aeneid";
  work.title = "Aeneid";
  work.type = "text";
  work.metadata = { books: 12 };
  const savedWork = await repository(Text).save(work);

  const book = new Text();
  book.author = savedAuthor;
  book.parentText = savedWork;
  book.slug = "vergil/aeneid/1";
  book.title = "Book I";
  book.type = "book";
  const savedBook = await repository(Text).save(book);

  const line = new Line();
  line.author = savedAuthor;
  line.text = savedBook;
  line.data = "arma virumque cano puellam";
  line.index = 0;
  line.label = "1";
  const savedLine = await repository(Line).save(line);

  const token = new Token();
  token.author = savedAuthor;
  token.line = savedLine;
  token.text = savedBook;
  token.data = "puellam";
  token.index = 0;
  token.isPunctuation = false;
  token.word = word;
  await repository(Token).save(token);
}

/**
 * Sends requests through the whole GraphQL API — every resolver module, the
 * Apollo driver, and the interface type resolution — against a real
 * `lexico_testing` database built by lexico's migrations.
 */
describe("lexico api graphql end-to-end suite", () => {
  let application: LexicoGraphqlApplication;
  let seeded: Seeded;

  /** One page of the headings a path opens. */
  async function levelAt(
    path: readonly string[],
  ): Promise<z.infer<typeof levelSchema>> {
    const response = await application.query(
      `query ($query: QueryInput!) {
        dictionaryLevel(query: $query) {
          headings { count filter }
          pageInfo { total }
        }
      }`,
      {
        query: {
          grouping: GROUPING,
          pagination: { page: 1, size: 100 },
          path,
        },
      },
    );

    expect(response.errors).toBeUndefined();

    return levelSchema.parse(response.data?.["dictionaryLevel"]);
  }

  /** How many lemmas a path holds. */
  async function totalAt(path: readonly string[]): Promise<number> {
    const response = await application.query(
      `query ($query: QueryInput!) {
        dictionaryLemmas(query: $query) { pageInfo { total } }
      }`,
      {
        query: {
          grouping: GROUPING,
          pagination: { page: 1, size: 1 },
          path,
        },
      },
    );

    expect(response.errors).toBeUndefined();

    return totalSchema.parse(response.data?.["dictionaryLemmas"]).pageInfo
      .total;
  }

  beforeAll(async () => {
    application = await startLexicoGraphqlApplication([
      DictionaryModule,
      LoggerModule,
      LexemesModule,
      LiteratureModule,
      WordsModule,
    ]);
    seeded = await seed(application.repository);
    await application.ingest();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("returns a lexeme with each relation and resolves its interface types", async () => {
    expect.hasAssertions();

    const response = await application.query(
      `query ($id: ID!) {
        lexeme(id: $id) {
          __typename
          id
          lemma
          partOfSpeech
          disambiguator
          createdAt
          createdBy
          forms { edges { node { __typename id ... on NominalForm { case number } } } }
          inflection { __typename id ... on NounInflection { declension gender } }
          principalParts { edges { node { name text } } }
          pronunciations { edges { node { variant phonemic } } }
          translations { edges { node { data } } }
        }
      }`,
      { id: seeded.lexeme.id },
    );

    expect(response.errors).toBeUndefined();
    expect(response.data).toStrictEqual({
      lexeme: {
        __typename: "Lexeme",
        createdAt: expect.any(String),
        createdBy: null,
        disambiguator: 0,
        forms: {
          edges: [
            {
              node: {
                __typename: "NominalForm",
                case: "accusative",
                id: expect.any(String),
                number: "singular",
              },
            },
          ],
        },
        id: seeded.lexeme.id,
        inflection: {
          __typename: "NounInflection",
          declension: "first",
          gender: "feminine",
          id: expect.any(String),
        },
        lemma: "puella",
        partOfSpeech: "noun",
        principalParts: {
          edges: [{ node: { name: "nominative", text: ["puella"] } }],
        },
        pronunciations: {
          edges: [{ node: { phonemic: "/ˈpu.el.la/", variant: "classical" } }],
        },
        translations: { edges: [{ node: { data: "girl" } }] },
      },
    });
  });

  it("returns a word with its forms and lexemes", async () => {
    expect.hasAssertions();

    const response = await application.query(`{
      word(data: "puellam") {
        __typename
        data
        wordForms { edges { node { __typename form { __typename ... on NominalForm { case } } } } }
        wordLexemes { edges { node { __typename lexeme { lemma translations { edges { node { data } } } } } } }
      }
    }`);

    expect(response.errors).toBeUndefined();
    expect(response.data).toStrictEqual({
      word: {
        __typename: "Word",
        data: "puellam",
        wordForms: {
          edges: [
            {
              node: {
                __typename: "WordForm",
                form: { __typename: "NominalForm", case: "accusative" },
              },
            },
          ],
        },
        wordLexemes: {
          edges: [
            {
              node: {
                __typename: "WordLexeme",
                lexeme: {
                  lemma: "puella",
                  translations: { edges: [{ node: { data: "girl" } }] },
                },
              },
            },
          ],
        },
      },
    });
  });

  it("returns the words behind a lexeme's forms", async () => {
    expect.hasAssertions();

    const response = await application.query(
      `query ($id: ID!) {
        lexeme(id: $id) {
          wordForms { edges { node {
            __typename
            id
            word
            form { __typename ... on NominalForm { case number } }
          } } }
        }
      }`,
      { id: seeded.lexeme.id },
    );

    expect(response.errors).toBeUndefined();
    expect(response.data).toStrictEqual({
      lexeme: {
        wordForms: {
          edges: [
            {
              node: {
                __typename: "LexemeWordForm",
                form: {
                  __typename: "NominalForm",
                  case: "accusative",
                  number: "singular",
                },
                id: expect.any(String),
                word: "puellam",
              },
            },
          ],
        },
      },
    });
  });

  it("resolves the word on the other side of each of a word's links", async () => {
    expect.hasAssertions();

    const response = await application.query(`{
      word(data: "puellam") {
        wordForms { edges { node { word { data } } } }
        wordLexemes { edges { node { word { data } } } }
      }
    }`);

    expect(response.errors).toBeUndefined();
    expect(response.data).toStrictEqual({
      word: {
        wordForms: { edges: [{ node: { word: { data: "puellam" } } }] },
        wordLexemes: { edges: [{ node: { word: { data: "puellam" } } }] },
      },
    });
  });

  it("returns an author's texts, lines, and tokens down to the dictionary word", async () => {
    expect.hasAssertions();

    const response = await application.query(`{
      author(slug: "vergil") {
        __typename
        name
        texts { edges { node { title parentText { title } } } }
      }
      text(slug: "vergil/aeneid/1") {
        __typename
        title
        author { name }
        parentText { title }
        lines {
          totalCount
          edges {
            node {
              __typename
              label
              data
              text { title }
              tokens {
                totalCount
                edges { node { __typename data isPunctuation word { data } } }
              }
            }
          }
        }
      }
    }`);

    expect(response.errors).toBeUndefined();
    expect(response.data).toStrictEqual({
      author: {
        __typename: "Author",
        name: "Vergil",
        texts: {
          edges: expect.arrayContaining([
            { node: { parentText: null, title: "Aeneid" } },
            { node: { parentText: { title: "Aeneid" }, title: "Book I" } },
          ]),
        },
      },
      text: {
        __typename: "Text",
        author: { name: "Vergil" },
        lines: {
          edges: [
            {
              node: {
                __typename: "Line",
                data: "arma virumque cano puellam",
                label: "1",
                text: { title: "Book I" },
                tokens: {
                  edges: [
                    {
                      node: {
                        __typename: "Token",
                        data: "puellam",
                        isPunctuation: false,
                        word: { data: "puellam" },
                      },
                    },
                  ],
                  totalCount: 1,
                },
              },
            },
          ],
          totalCount: 1,
        },
        parentText: { title: "Aeneid" },
        title: "Book I",
      },
    });
  });

  it("returns literature search results and paginated connections", async () => {
    expect.hasAssertions();

    const response = await application.query(`{
      searchLiterature(query: "vergil") { authors { edges { node { slug } } } }
      authors(first: 1) { totalCount edges { node { __typename slug } } }
    }`);

    expect(response.errors).toBeUndefined();
    expect(response.data).toStrictEqual({
      authors: {
        edges: [{ node: { __typename: "Author", slug: "vergil" } }],
        totalCount: 1,
      },
      searchLiterature: { authors: { edges: [{ node: { slug: "vergil" } }] } },
    });
  });

  it("exposes exactly each type's API fields, and no database-only column", async () => {
    expect.hasAssertions();

    const response = await application.query(`{
      author: __type(name: "Author") { fields { name } }
      form: __type(name: "NominalForm") { fields { name } }
      inflection: __type(name: "NounInflection") { fields { name } }
      lexeme: __type(name: "Lexeme") { fields { name } }
      line: __type(name: "Line") { fields { name } }
      text: __type(name: "Text") { fields { name } }
      translation: __type(name: "Translation") { fields { name } }
      wordForm: __type(name: "WordForm") { fields { name } }
    }`);
    const fieldNames = Object.fromEntries(
      Object.entries(response.data ?? {}).map(([type, value]) => [
        type,
        introspectedTypeSchema
          .parse(value)
          .fields.map((field) => field.name)
          .toSorted(),
      ]),
    );

    expect(response.errors).toBeUndefined();
    expect(fieldNames).toStrictEqual({
      author: [
        ...AUDIT_FIELDS,
        "endYear",
        "era",
        "fullName",
        "name",
        "slug",
        "startYear",
        "texts",
      ].toSorted(),
      form: ["case", "id", "number"],
      inflection: ["declension", "gender", "id"],
      lexeme: [
        ...AUDIT_FIELDS,
        "disambiguator",
        "etymology",
        "forms",
        "inflection",
        "lemma",
        "partOfSpeech",
        "principalParts",
        "pronunciations",
        "translations",
        "wordForms",
      ].toSorted(),
      line: [
        ...AUDIT_FIELDS,
        "author",
        "data",
        "index",
        "label",
        "text",
        "tokens",
      ].toSorted(),
      text: [
        ...AUDIT_FIELDS,
        "ancestors",
        "author",
        "childTexts",
        "collection",
        "edition",
        "editors",
        "endYear",
        "findSpot",
        "inscriptionType",
        "lineCount",
        "lines",
        "material",
        "nextText",
        "parentText",
        "previousText",
        "printYear",
        "province",
        "publisher",
        "recognisedWordCount",
        "slug",
        "startYear",
        "title",
        "type",
        "wordCount",
        "workIdentifier",
      ].toSorted(),
      translation: [...AUDIT_FIELDS, "data"].toSorted(),
      wordForm: [...AUDIT_FIELDS, "form", "word"].toSorted(),
    });
  });

  it("returns the attributes a query names", async () => {
    expect.hasAssertions();

    const response = await application.query(`{
      attributes {
        attributes {
          slug valueType operators searchOperator parents { slug order }
        }
        metrics { slug }
        limits { filterNodes groupingFilters groupingLevels selectingAttributes sortingLevels }
      }
    }`);

    expect(response.errors).toBeUndefined();
    expect(response.data).toMatchObject({
      attributes: {
        attributes: expect.arrayContaining([
          {
            operators: [],
            parents: [],
            searchOperator: null,
            slug: "word",
            valueType: null,
          },
          {
            operators: [
              "MATCHES",
              "IS",
              "STARTS_WITH",
              "CONTAINS",
              "SIMILAR_TO",
            ],
            parents: [{ order: 1, slug: "texts" }],
            searchOperator: "STARTS_WITH",
            slug: "lemma",
            valueType: "TEXT",
          },
          {
            operators: ["IS", "ANY"],
            parents: [{ order: 2, slug: "word" }],
            searchOperator: null,
            slug: "part-of-speech",
            valueType: "CATEGORY",
          },
          {
            operators: [],
            parents: [{ order: 1, slug: "part-of-speech" }],
            searchOperator: null,
            slug: "noun",
            valueType: null,
          },
        ]),
        limits: {
          filterNodes: expect.any(Number),
          groupingFilters: expect.any(Number),
          groupingLevels: expect.any(Number),
          selectingAttributes: expect.any(Number),
          sortingLevels: expect.any(Number),
        },
        metrics: [],
      },
    });
  });

  it("counts each heading two levels deep as the lemmas at its path", async () => {
    expect.hasAssertions();

    const parts = await levelAt([]);

    expect(parts).toStrictEqual({
      headings: [
        { count: 3, filter: "part-of-speech/noun" },
        { count: 1, filter: "part-of-speech/verb" },
      ],
      pageInfo: { total: 2 },
    });

    const declensions = await levelAt(["part-of-speech/noun"]);

    expect(declensions.headings).toStrictEqual([
      { count: 2, filter: "declension/first-declension" },
      { count: 1, filter: "declension/second-declension" },
    ]);

    for (const { count, filter } of parts.headings) {
      await expect(totalAt([filter])).resolves.toBe(count);
    }
    for (const { count, filter } of declensions.headings) {
      await expect(totalAt(["part-of-speech/noun", filter])).resolves.toBe(
        count,
      );
    }
  });

  it("returns a filtered page of lemmas with only the selected parts", async () => {
    expect.hasAssertions();

    const response = await application.query(
      `query ($query: QueryInput!) {
        dictionaryLemmas(query: $query) {
          lemmas {
            lemma
            partOfSpeech
            etymology
            inflection { __typename }
            translations { edges { node { data } } }
            match { source }
          }
          pageInfo { page size total }
        }
      }`,
      {
        query: {
          filtering: {
            root: {
              condition: {
                field: "part-of-speech",
                operator: "IS",
                values: ["noun"],
              },
            },
          },
          pagination: { page: 2, size: 2 },
          selecting: { attributes: ["translations"] },
          sorting: {
            levels: [{ field: "lemma", order: "ASCENDING" }],
          },
        },
      },
    );

    expect(response.errors).toBeUndefined();
    expect(response.data).toStrictEqual({
      dictionaryLemmas: {
        lemmas: [
          {
            etymology: null,
            inflection: null,
            lemma: "servus",
            match: null,
            partOfSpeech: "noun",
            translations: { edges: [{ node: { data: "slave" } }] },
          },
        ],
        pageInfo: { page: 2, size: 2, total: 3 },
      },
    });
  });

  it.each([
    [
      "an unknown attribute",
      "NOT_FOUND",
      {
        filtering: {
          root: {
            condition: { field: "color", operator: "IS", values: ["red"] },
          },
        },
      },
    ],
    [
      "a path that does not match its level",
      "BAD_USER_INPUT",
      { grouping: GROUPING, path: ["declension/first-declension"] },
    ],
  ])("answers %s with %s", async (_case, code, input) => {
    expect.hasAssertions();

    for (const field of ["dictionaryLemmas", "dictionaryLevel"]) {
      const response = await application.query(
        `query ($query: QueryInput!) {
          ${field}(query: $query) { pageInfo { total } }
        }`,
        { query: { ...input, pagination: { page: 1, size: 10 } } },
      );

      expect(
        response.errors?.map(({ extensions }) => extensions),
      ).toStrictEqual([{ code }]);
    }
  });
});
