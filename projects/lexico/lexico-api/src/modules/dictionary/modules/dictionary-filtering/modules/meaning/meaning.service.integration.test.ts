/* cspell:words Lōve alienus caritas ignotus */

import { ConfigService } from "@nestjs/config";
import { getRepositoryToken } from "@nestjs/typeorm";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { InferenceService } from "@codebase/inference";
import { ConditionOperator, type QueryInput } from "@codebase/interface";
import {
  EMBEDDING_DIMENSIONS,
  Lexeme,
  LexemeEmbedding,
  type PartOfSpeech,
  QueryEmbedding,
  Translation,
  Word,
  WordLexeme,
} from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalytical,
  startLexicoDatabaseTestingModule,
} from "../../../../../../../testing/database";
import {
  DICTIONARY_PROVIDERS,
  query,
  where,
} from "../../../../../../../testing/fixtures/dictionary-queries";
import { DictionaryLemmasService } from "../../../dictionary-lemmas/dictionary-lemmas.service";
import { DictionaryLevelsService } from "../../../dictionary-levels/dictionary-levels.service";

import { MeaningService } from "./meaning.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const { IS, MATCHES, MEANS } = ConditionOperator;

const MODEL = "chosen";

/** Lemmas as close to `love` as one another, to fill the 200. */
const FILLERS = 200;

/** A vector at the similarity to `love`, whose own is 1. */
function vector(similarity: number): number[] {
  return [
    similarity,
    Math.sqrt(1 - similarity ** 2),
    ...Array.from({ length: EMBEDDING_DIMENSIONS - 2 }, () => 0),
  ];
}

/** What the fake service answers: `war` is apart from every other word. */
const answer: InferenceService["embedOnce"] = async (model, texts) =>
  await Promise.resolve({
    output: {
      model,
      vectors: texts.map((text) => vector(text === "war" ? 0 : 1)),
    },
    usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
  });

const embedOnce = vi.fn<InferenceService["embedOnce"]>(answer);

/** A query filtered by a tree. */
function filtered(root: object, input: object = {}): QueryInput {
  return query({ ...input, filtering: { root } });
}

/**
 * Searches by meaning against a real `lexico_testing` database, with vectors chosen here.
 */
describe("search by meaning integration suite", () => {
  let database: DatabaseTestingModule;
  let lemmas: DictionaryLemmasService;
  let levels: DictionaryLevelsService;
  let fillerIds: string[];

  /** Saves a lexeme translated as given, with a vector when one is given. */
  async function seed(
    lemma: string,
    partOfSpeech: PartOfSpeech,
    { model = MODEL, similarity }: { model?: string; similarity?: number } = {},
  ): Promise<string> {
    const lexeme = Object.assign(new Lexeme(), { lemma, partOfSpeech });
    lexeme.translations = [new Translation("love", lexeme)];
    const saved = await database.repository(Lexeme).save(lexeme);

    if (similarity !== undefined) {
      await database.repository(LexemeEmbedding).insert({
        embedding: vector(similarity),
        lexeme: { id: saved.id },
        model,
        textHash: lemma,
      });
    }

    return saved.id;
  }

  /** The matched lemmas' names, best first, and how many there are. */
  async function read(
    root: object,
    input: object = {},
  ): Promise<{ names: string[]; total: number }> {
    const page = await lemmas.lemmas(filtered(root, input));

    return {
      names: page.lemmas.map(({ lemma }) => lemma),
      total: page.pageInfo.total,
    };
  }

  beforeAll(async () => {
    database = await startLexicoDatabaseTestingModule([
      Lexeme,
      LexemeEmbedding,
      QueryEmbedding,
      Translation,
      Word,
      WordLexeme,
    ]);
    await seed("amor", "noun", { similarity: 1 });
    await seed("amo", "verb", { similarity: 0.9 });
    await seed("caritas", "noun", { similarity: 0.8 });
    await seed("rosa", "noun", { similarity: 0 });
    await seed("alienus", "noun", { model: "other", similarity: 1 });
    await seed("ignotus", "noun");
    fillerIds = [];
    for (let index = 0; index < FILLERS; index += 1) {
      fillerIds.push(
        await seed(`filler ${String(index)}`, "verb", { similarity: 0.5 }),
      );
    }
    await ingestAnalytical(database);

    const shared = [
      {
        provide: ConfigService,
        useValue: new ConfigService({
          OPENROUTER_API_KEY: "key",
          OPENROUTER_EMBEDDING_MODEL: MODEL,
        }),
      },
      { provide: InferenceService, useValue: { embedOnce } },
      {
        provide: getRepositoryToken(Lexeme),
        useValue: database.repository(Lexeme),
      },
      {
        provide: getRepositoryToken(QueryEmbedding),
        useValue: database.repository(QueryEmbedding),
      },
    ];
    // One instance, as the application has, so requests in flight are shared.
    const { instance: meaning } = await buildTestingModule(MeaningService, {
      providers: [...DICTIONARY_PROVIDERS, ...shared],
    });
    const providers = [
      ...DICTIONARY_PROVIDERS,
      ...shared,
      { provide: MeaningService, useValue: meaning },
    ];
    ({ instance: lemmas } = await buildTestingModule(DictionaryLemmasService, {
      providers,
    }));
    ({ instance: levels } = await buildTestingModule(DictionaryLevelsService, {
      providers,
    }));
  }, DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    embedOnce.mockClear();
    await database.repository(QueryEmbedding).clear();
  });

  afterAll(async () => {
    await database.close();
  });

  it("ranks the closest 200 lemmas, ties going to the lower id", async () => {
    expect.hasAssertions();

    const page = await lemmas.lemmas(
      filtered(where("translation", MEANS, "love"), {
        pagination: { page: 1, size: 4 },
      }),
    );

    expect(page.pageInfo.total).toBe(200);
    expect(page.lemmas.slice(0, 3).map(({ lemma }) => lemma)).toStrictEqual([
      "amor",
      "amo",
      "caritas",
    ]);
    expect(page.lemmas[0]?.match).toStrictEqual({
      distance: null,
      enclitic: null,
      source: "MEANING",
    });
    const rows = await database.dataSource.query<{ id: string }[]>(
      `SELECT id FROM lexico.lexemes WHERE lemma LIKE 'filler%' ORDER BY id LIMIT 197`,
    );
    const rest = await lemmas.lemmas(
      filtered(where("translation", MEANS, "love"), {
        pagination: { page: 2, size: 100 },
      }),
    );
    const first = await lemmas.lemmas(
      filtered(where("translation", MEANS, "love")),
    );

    expect(
      [...first.lemmas.slice(3), ...rest.lemmas].map(({ id }) => id).toSorted(),
    ).toStrictEqual(rows.map(({ id }) => id));
    expect(fillerIds).toHaveLength(FILLERS);
  });

  it("never matches a lemma without a vector or another model's vector", async () => {
    expect.hasAssertions();

    const { names } = await read({
      and: [
        where("translation", MEANS, "love"),
        where("part-of-speech", IS, "noun"),
      ],
    });

    // rosa is a noun with a vector, but not among the 200.
    expect(names).toStrictEqual(["amor", "caritas"]);
  });

  it("counts each heading from the same 200 as its rows", async () => {
    expect.hasAssertions();

    const root = where("translation", MEANS, "love");
    const grouping = { levels: ["part-of-speech"] };
    const [level, noun, verb] = await Promise.all([
      levels.level(filtered(root, { grouping })),
      read(root, { grouping, path: ["part-of-speech/noun"] }),
      read(root, { grouping, path: ["part-of-speech/verb"] }),
    ]);

    expect(level.headings.map(({ count }) => count)).toStrictEqual([2, 198]);
    expect([noun.total, verb.total]).toStrictEqual([2, 198]);
    expect(embedOnce).toHaveBeenCalledTimes(1);
  });

  it("negates to every lemma outside the 200", async () => {
    expect.hasAssertions();

    const { total } = await read({ not: where("translation", MEANS, "love") });

    // rosa, alienus, ignotus and the three fillers past the 200.
    expect(total).toBe(6);
  });

  it("takes several words as alternatives, asked for in one request", async () => {
    expect.hasAssertions();

    const { names } = await read({
      and: [
        where("translation", MEANS, "war", "love"),
        where("part-of-speech", IS, "noun"),
      ],
    });

    expect(names).toContain("amor");
    expect(names).toContain("rosa");
    expect(embedOnce.mock.calls.map(([, texts]) => texts)).toStrictEqual([
      ["war", "love"],
    ]);
  });

  it("keeps an exact word above a match by meaning", async () => {
    expect.hasAssertions();

    const { names } = await read({
      or: [
        where("translation", MEANS, "love"),
        where("lemma", MATCHES, "rosa"),
      ],
    });

    expect(names.slice(0, 2)).toStrictEqual(["rosa", "amor"]);
  });

  it("asks once for words that differ only in case, spaces and macrons", async () => {
    expect.hasAssertions();

    await read(where("translation", MEANS, "True  Lōve"));
    await read(where("translation", MEANS, "  true love "));

    expect(embedOnce.mock.calls.map(([, texts]) => texts)).toStrictEqual([
      ["true love"],
    ]);
    await expect(
      database.repository(QueryEmbedding).findBy({ model: MODEL }),
    ).resolves.toMatchObject([{ words: "true love" }]);
  });

  it("shares one request between reads at the same time", async () => {
    expect.hasAssertions();

    await Promise.all([
      read(where("translation", MEANS, "love")),
      read(where("translation", MEANS, "love")),
      levels.level(
        filtered(where("translation", MEANS, "love"), {
          grouping: { levels: ["part-of-speech"] },
        }),
      ),
    ]);

    expect(embedOnce).toHaveBeenCalledTimes(1);
  });

  it("says it is unavailable when the service fails, and keeps other queries working", async () => {
    expect.hasAssertions();

    embedOnce.mockRejectedValueOnce(new Error("provider says key-123 is bad"));

    await expect(
      read(where("translation", MEANS, "love")),
    ).rejects.toMatchObject({
      extensions: { code: "MEANING_UNAVAILABLE" },
      message: "Search by meaning is not available right now.",
    });
    await expect(read(where("lemma", MATCHES, "rosa"))).resolves.toMatchObject({
      names: ["rosa"],
    });
    // The failure is not remembered.
    await expect(
      read(where("translation", MEANS, "love")),
    ).resolves.toMatchObject({ total: 200 });
  });

  it("asks the service nothing to check a query or name the attributes", async () => {
    expect.hasAssertions();

    await levels.level(
      filtered(where("translation", MEANS, "love"), {
        grouping: { levels: [] },
      }),
    );

    expect(embedOnce).not.toHaveBeenCalled();
  });

  it("refuses means where the service is not set up", async () => {
    expect.hasAssertions();

    const { instance: unset } = await buildTestingModule(
      DictionaryLemmasService,
      {
        providers: [
          ...DICTIONARY_PROVIDERS,
          { provide: ConfigService, useValue: new ConfigService({}) },
          {
            provide: getRepositoryToken(Lexeme),
            useValue: database.repository(Lexeme),
          },
        ],
      },
    );

    await expect(
      unset.lemmas(filtered(where("translation", MEANS, "love"))),
    ).rejects.toMatchObject({
      extensions: { code: "BAD_USER_INPUT" },
      message: "means does not apply to translation.",
    });
  });
});
