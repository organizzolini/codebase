/* cspell:words amar amoque atque ellu giri llae lovf melius puellan uell zzzzzque abac aether amabilis amabo amat amorem amore amoris amicus bellus bellorum amatus bellun puella puellae puellam puellamque rosaque umbrarum ventorum ventus */

import { getRepositoryToken } from "@nestjs/typeorm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  ConditionOperator,
  FilteringInput,
  FilterNodeInput,
} from "@codebase/interface";
import {
  AdjectiveInflection,
  AdverbInflection,
  type Inflection,
  Lexeme,
  NounInflection,
  type PartOfSpeech,
  PrepositionInflection,
  Translation,
  VerbInflection,
  Word,
  WordLexeme,
} from "@codebase/lexico-db";
import {
  AnalyticalIngestService,
  QuerySqlBinder,
  QuerySqlEntityService,
  QuerySqlFilteringService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalytical,
  startLexicoDatabaseTestingModule,
} from "../../../../../testing/database";
import { DICTIONARY_PROVIDERS } from "../../../../../testing/fixtures/dictionary-queries";

import { DictionaryFilteringService } from "./dictionary-filtering.service";
import { DictionaryTiersService } from "./modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type * as Testing from "@codebase/testing";

vi.mock(
  "./modules/dictionary-text/dictionary-text.constants",
  async (importOriginal) => {
    const { mockPartially } =
      await vi.importActual<typeof Testing>("@codebase/testing");

    // Short, so a locked table passes it soon.
    return mockPartially(await importOriginal<Record<string, unknown>>(), {
      TEXT_STATEMENT_TIMEOUT: "1s",
    });
  },
);

/** One lemma to seed, with its words and English senses. */
interface Seed {
  readonly frequency?: number;
  readonly inflection?: Inflection;
  readonly lemma: string;
  readonly meanings?: readonly string[];
  readonly partOfSpeech: PartOfSpeech;
  readonly words?: readonly string[];
}

/** A filter node as GraphQL builds it. */
function node(value: object): FilterNodeInput {
  return Object.assign(new FilterNodeInput(), value);
}

/** A condition node. */
function where(
  field: string,
  operator: ConditionOperator,
  ...values: string[]
): FilterNodeInput {
  return node({ condition: { field, operator, values } });
}

const { ANY, CONTAINS, IS, MATCHES, SIMILAR_TO, STARTS_WITH } =
  ConditionOperator;

const SEEDS: Seed[] = [
  {
    frequency: 5000,
    inflection: Object.assign(new NounInflection(), {
      declension: "first",
      gender: "feminine",
    }),
    lemma: "puella",
    meanings: ["girl", "maiden"],
    partOfSpeech: "noun",
    words: ["puella", "puellam", "puellae"],
  },
  {
    inflection: Object.assign(new VerbInflection(), { conjugation: "first" }),
    lemma: "amo",
    meanings: ["to love", "like"],
    partOfSpeech: "verb",
    words: ["amo", "amat", "amabo", "amare"],
  },
  {
    inflection: Object.assign(new NounInflection(), {
      declension: "third",
      gender: "masculine",
    }),
    lemma: "amor",
    meanings: ["love", "affection, loving"],
    partOfSpeech: "noun",
    words: ["amor", "amorem", "amoris", "amore"],
  },
  { lemma: "-que", meanings: ["and"], partOfSpeech: "conjunction" },
  {
    inflection: Object.assign(new NounInflection(), {
      declension: "second",
      gender: "neuter",
    }),
    lemma: "bellum",
    meanings: ["war"],
    partOfSpeech: "noun",
    words: ["bellum", "bellorum"],
  },
  {
    inflection: Object.assign(new AdjectiveInflection(), {
      declension: "first/second",
      degree: "positive",
    }),
    lemma: "bellus",
    meanings: ["pretty, charming"],
    partOfSpeech: "adjective",
    words: ["bellus", "bellum"],
  },
  {
    inflection: Object.assign(new AdverbInflection(), {
      adverbType: "descriptive",
      degree: "comparative",
    }),
    lemma: "melius",
    meanings: ["better"],
    partOfSpeech: "adverb",
  },
  {
    inflection: Object.assign(new PrepositionInflection(), {
      case: "ablative",
    }),
    lemma: "sine",
    meanings: ["without"],
    partOfSpeech: "preposition",
  },
  { lemma: "aether", partOfSpeech: "noun" },
  {
    lemma: String.raw`a%b_c\d'e`,
    meanings: [String.raw`100% sure \ o'clock_time`],
    partOfSpeech: "phrase",
  },
  { lemma: "Roma", meanings: ["Rome"], partOfSpeech: "properNoun" },
  {
    frequency: 9999,
    lemma: "amabilis",
    meanings: ["lovely"],
    partOfSpeech: "adjective",
  },
  { lemma: "atque", meanings: ["and also"], partOfSpeech: "conjunction" },
];

const EVERY_LEMMA = SEEDS.map(({ lemma }) => lemma).filter(
  (lemma) => lemma !== "amabilis",
);

/**
 * Runs the SQL the service compiles against a real `lexico_testing` database.
 */
describe("dictionary filtering integration suite", () => {
  let querySqlFilteringService: QuerySqlFilteringService;
  let analyticalIngestService: AnalyticalIngestService;

  let database: DatabaseTestingModule;
  let service: DictionaryFilteringService;

  /** Saves a lexeme with its inflection, translations and words. */
  async function seed({
    frequency = 0,
    inflection,
    lemma,
    meanings = [],
    partOfSpeech,
    words = [],
  }: Seed): Promise<Lexeme> {
    const lexeme = Object.assign(new Lexeme(), {
      frequency,
      inflection: inflection ?? null,
      lemma,
      partOfSpeech,
    });
    lexeme.translations = meanings.map(
      (meaning) => new Translation(meaning, lexeme),
    );
    const saved = await database.repository(Lexeme).save(lexeme);

    for (const data of words) {
      const repository = database.repository(Word);
      const word =
        (await repository.findOneBy({ data })) ??
        (await repository.save(Object.assign(new Word(), { data })));
      await database
        .repository(WordLexeme)
        .save(Object.assign(new WordLexeme(), { lexeme: saved, word }));
    }

    return saved;
  }

  /** The lemmas a filter matches with their scores, one row each. */
  async function matches(
    root?: FilterNodeInput,
    column: "latinScore" | "score" = "score",
  ): Promise<Record<string, null | number>> {
    const binder = new QuerySqlBinder();
    const prepared = await service.prepare(
      root && Object.assign(new FilteringInput(), { root }),
      binder,
    );
    const { filter, map } = prepared;
    const score = prepared[column];
    const condition = await querySqlFilteringService.compileFilter(
      filter,
      map,
      binder,
    );
    const filtered = `filtered as (select lexemes.id as lexeme_id, ${score} as score from ${map.items.from} where ${condition})`;
    const rows = await analyticalIngestService.query<{
      lemma: string;
      score: null | number;
    }>(
      database.dataSource,
      {
        sort: ["lexemes.lemma", "lexemes.id"],
        sql: `with ${[...binder.expressions, filtered].join(", ")} select lexemes.lemma, filtered.score from filtered inner join lexemes as lexemes on lexemes.id = filtered.lexeme_id`,
      },
      [...binder.parameters],
    );
    const scores = Object.fromEntries(
      rows.map(({ lemma, score }) => [lemma, score]),
    );
    expect(Object.keys(scores)).toHaveLength(rows.length);

    return scores;
  }

  /** The matched lemmas, sorted. */
  async function lemmas(root?: FilterNodeInput): Promise<string[]> {
    return Object.keys(await matches(root)).toSorted();
  }

  beforeAll(async () => {
    ({ instance: querySqlFilteringService } = await buildTestingModule(
      QuerySqlFilteringService,
      { providers: [QuerySqlEntityService] },
    ));
    ({ instance: analyticalIngestService } = await buildTestingModule(
      AnalyticalIngestService,
    ));

    database = await startLexicoDatabaseTestingModule([
      Lexeme,
      Translation,
      Word,
      WordLexeme,
    ]);
    for (const lexeme of SEEDS) {
      const saved = await seed(lexeme);
      if (lexeme.lemma === "amabilis") {
        await database.repository(Lexeme).softDelete(saved.id);
      }
    }
    await ingestAnalytical(database);
    ({ instance: service } = await buildTestingModule(
      DictionaryFilteringService,
      {
        providers: [
          ...DICTIONARY_PROVIDERS,
          {
            provide: getRepositoryToken(Lexeme),
            useValue: database.repository(Lexeme),
          },
        ],
      },
    ));
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  it("returns every live lemma, scoreless, without a filter", async () => {
    const all = await matches();

    expect(Object.keys(all).toSorted()).toStrictEqual(EVERY_LEMMA.toSorted());
    expect(new Set(Object.values(all))).toStrictEqual(new Set([null]));
  });

  describe("matches", () => {
    it("scores the lemma tiers", async () => {
      await expect(
        matches(where("lemma", MATCHES, "Amō")),
      ).resolves.toStrictEqual({ amo: 1, amor: 0.7 });
      await expect(
        matches(where("lemma", MATCHES, "amp")),
      ).resolves.toStrictEqual({ amo: 0.3 });
    });

    it("scores a form, and counts several forms once", async () => {
      await expect(
        matches(where("forms", MATCHES, "amorem", "amoris", "puellam")),
      ).resolves.toStrictEqual({ amor: 0.9, puella: 0.9 });
    });

    it("splits an enclitic whose host exists", async () => {
      await expect(
        matches(where("lemma", MATCHES, "puellamque")),
      ).resolves.toStrictEqual({ "-que": 0.8, puella: expect.any(Number) });
      await expect(
        matches(where("lemma", MATCHES, "zzzzzque")),
      ).resolves.toStrictEqual({});
      await expect(
        lemmas(where("lemma", MATCHES, "atque")),
      ).resolves.not.toContain("-que");
    });

    it("scores the translation tiers on the query alone", async () => {
      await expect(
        matches(where("translation", MATCHES, "Love")),
      ).resolves.toStrictEqual({ amo: 0.6, amor: 1 });
      await expect(
        matches(where("translation", MATCHES, "lov")),
      ).resolves.toStrictEqual({ amo: 0.6, amor: 0.8 });
    });

    it("takes the best score across all text", async () => {
      await expect(
        matches(where("text", MATCHES, "amo")),
      ).resolves.toStrictEqual({ amo: 1, amor: 0.7 });
    });
  });

  describe("similar to", () => {
    it("allows one edit from 3 letters and two from 6", async () => {
      await expect(
        matches(where("lemma", SIMILAR_TO, "bellun")),
      ).resolves.toStrictEqual({ bellum: 0.3, bellus: 0.3 });
      await expect(
        matches(where("lemma", SIMILAR_TO, "puella")),
      ).resolves.toStrictEqual({ puella: 0.4 });
      await expect(
        matches(where("lemma", SIMILAR_TO, "am")),
      ).resolves.toStrictEqual({});
    });

    it("compares forms, translations and all text", async () => {
      await expect(
        matches(where("forms", SIMILAR_TO, "puellan")),
      ).resolves.toStrictEqual({ puella: 0.3 });
      await expect(
        matches(where("translation", SIMILAR_TO, "giri")),
      ).resolves.toStrictEqual({ puella: 0.3 });
      await expect(
        matches(where("text", SIMILAR_TO, "lovf")),
      ).resolves.toStrictEqual({ amor: 0.3 });
    });

    it("finds a word under its enclitic, and one by its stem", async () => {
      await expect(
        matches(where("lemma", SIMILAR_TO, "amoque")),
      ).resolves.toStrictEqual({ "-que": 0.8, amo: 1, amor: 0.3, atque: 0.2 });
      await expect(
        matches(where("translation", SIMILAR_TO, "loved")),
      ).resolves.toStrictEqual({ amo: 0.6, amor: 0.6 });
    });

    it("matches nothing for text too long to compare", async () => {
      await expect(
        lemmas(where("text", SIMILAR_TO, "a".repeat(256))),
      ).resolves.toStrictEqual([]);
    });
  });

  describe("alternatives", () => {
    /** Every way the dictionary page's search box looks for a text. */
    const searched = (text: string): FilterNodeInput =>
      node({
        or: [
          where("lemma", STARTS_WITH, text),
          where("forms", IS, text),
          where("translation", CONTAINS, text),
          where("text", SIMILAR_TO, text),
        ],
      });

    it.each([
      "amo",
      "Amō",
      "amp",
      "amorem",
      "puellamque",
      "zzzzzque",
      "atque",
      "love",
      "lov",
      "loved",
      "bellum",
      "a",
      "%",
    ])("find and rank %s as matches does", async (text) => {
      const expected = await matches(where("text", MATCHES, text));

      await expect(matches(searched(text))).resolves.toMatchObject(expected);
    });

    it("rank a text held past the start below one at it", async () => {
      await expect(
        matches(
          node({
            or: [
              where("lemma", CONTAINS, "or"),
              where("forms", STARTS_WITH, "amar"),
              where("translation", IS, "war"),
            ],
          }),
        ),
      ).resolves.toStrictEqual({ amo: 0.7, amor: 0.5, bellum: 1 });
    });

    it("rank none of the options among them", async () => {
      await expect(
        matches(
          node({
            or: [where("gender", IS, "feminine"), where("lemma", IS, "bellus")],
          }),
        ),
      ).resolves.toStrictEqual({ bellus: 1, puella: null });
    });
  });

  describe("is, starts with and contains", () => {
    it.each([
      ["lemma", IS, "AMŌ", ["amo"]],
      ["forms", IS, "amat", ["amo"]],
      ["translation", IS, "love", ["amor"]],
      ["text", IS, "bellum", ["bellum", "bellus"]],
      ["lemma", STARTS_WITH, "bell", ["bellum", "bellus"]],
      ["forms", STARTS_WITH, "bello", ["bellum"]],
      ["translation", STARTS_WITH, "lov", ["amor"]],
      ["text", STARTS_WITH, "am", ["amo", "amor"]],
      ["lemma", CONTAINS, "ellu", ["bellum", "bellus"]],
      ["forms", CONTAINS, "llae", ["puella"]],
      ["translation", CONTAINS, "ove", ["amo", "amor"]],
      ["text", CONTAINS, "uell", ["puella"]],
    ])("%s %s %s", async (field, operator, value, expected) => {
      const result = await matches(where(field, operator, value));

      expect(Object.keys(result).toSorted()).toStrictEqual(expected);
      expect(new Set(Object.values(result))).toStrictEqual(new Set([null]));
    });

    it.each(["%", "_", "\\", "'", "a%b_", String.raw`c\d'e`])(
      "reads %s as plain text",
      async (value) => {
        await expect(
          lemmas(where("lemma", CONTAINS, value)),
        ).resolves.toStrictEqual([String.raw`a%b_c\d'e`]);
        await expect(
          lemmas(where("translation", CONTAINS, "100%")),
        ).resolves.toStrictEqual([String.raw`a%b_c\d'e`]);
      },
    );

    it("reads wildcards literally in the prefix tiers", async () => {
      await expect(
        matches(where("lemma", MATCHES, "%")),
      ).resolves.toStrictEqual({});
      await expect(
        lemmas(where("lemma", STARTS_WITH, "_")),
      ).resolves.toStrictEqual([]);
      await expect(
        lemmas(where("translation", MATCHES, "%")),
      ).resolves.toStrictEqual([String.raw`a%b_c\d'e`]);
    });
  });

  describe("options", () => {
    it.each([
      ["first-letter", "r", ["Roma"]],
      ["first-letter", "other", []],
      ["part-of-speech", "proper-noun", ["Roma"]],
      ["declension", "first-and-second-declension", ["bellus"]],
      ["declension", "third-declension", ["amor"]],
      ["conjugation", "first-conjugation", ["amo"]],
      ["gender", "neuter", ["bellum"]],
      ["degree", "positive", ["bellus"]],
      ["degree", "comparative", ["melius"]],
      ["adverb-type", "descriptive", ["melius"]],
      ["preposition-case", "ablative", ["sine"]],
    ])("%s is %s", async (field, value, expected) => {
      await expect(lemmas(where(field, IS, value))).resolves.toStrictEqual(
        expected,
      );
    });

    describe.each([
      ["declension", ["amor", "bellum", "bellus", "puella"]],
      ["conjugation", ["amo"]],
      ["gender", ["amor", "bellum", "puella"]],
      ["degree", ["bellus", "melius"]],
      ["adverb-type", ["melius"]],
      ["preposition-case", ["sine"]],
      ["frequency", ["puella"]],
    ])("%s", (field, having) => {
      const without = EVERY_LEMMA.filter(
        (lemma) => !having.includes(lemma),
      ).toSorted();

      it("has other match every lemma without a value", async () => {
        await expect(lemmas(where(field, IS, "other"))).resolves.toStrictEqual(
          without,
        );
        await expect(
          lemmas(node({ not: where(field, ANY) })),
        ).resolves.toStrictEqual(without);
      });

      it("has any match every lemma with one", async () => {
        await expect(lemmas(where(field, ANY))).resolves.toStrictEqual(
          having.toSorted(),
        );
      });
    });

    it("takes any value but the exceptions, and not the rest", async () => {
      const found = ["amor", "puella"];

      await expect(
        lemmas(where("gender", ANY, "neuter")),
      ).resolves.toStrictEqual(found);
      await expect(
        lemmas(node({ not: where("gender", ANY, "neuter") })),
      ).resolves.toStrictEqual(
        EVERY_LEMMA.filter((lemma) => !found.includes(lemma)).toSorted(),
      );
    });

    it("takes a value or other", async () => {
      await expect(
        lemmas(where("gender", IS, "neuter", "other")),
      ).resolves.toStrictEqual(
        EVERY_LEMMA.filter(
          (lemma) => !["amor", "puella"].includes(lemma),
        ).toSorted(),
      );
    });

    it("takes any of several values", async () => {
      await expect(
        lemmas(where("gender", IS, "neuter", "feminine")),
      ).resolves.toStrictEqual(["bellum", "puella"]);
    });
  });

  describe("trees", () => {
    it("intersects and, keeping the best score", async () => {
      await expect(
        matches(
          node({
            and: [
              where("text", MATCHES, "amo"),
              where("part-of-speech", IS, "noun"),
            ],
          }),
        ),
      ).resolves.toStrictEqual({ amor: 0.7 });
    });

    it("unites or, keeping a filtered lemma without a score", async () => {
      await expect(
        matches(
          node({
            or: [
              where("lemma", MATCHES, "amo"),
              where("gender", IS, "neuter"),
              where("lemma", STARTS_WITH, "amor"),
            ],
          }),
        ),
      ).resolves.toStrictEqual({ amo: 1, amor: 1, bellum: null });
    });

    it("scores an and among alternatives only where all of it matches", async () => {
      await expect(
        matches(
          node({
            or: [
              {
                and: [
                  where("lemma", MATCHES, "amo"),
                  where("part-of-speech", IS, "noun"),
                ],
              },
              where("lemma", CONTAINS, "mo"),
            ],
          }),
        ),
      ).resolves.toStrictEqual({ amo: 0.5, amor: 0.7 });
    });

    it.each(["latinScore", "score"] as const)(
      "gives the %s of a text condition only for where an or holds it",
      async (column) => {
        const amo = where("lemma", IS, "amo");

        await expect(matches(amo, column)).resolves.toStrictEqual({
          amo: null,
        });
        await expect(
          matches(
            node({
              and: [amo, { or: [amo, where("gender", IS, "neuter")] }],
            }),
            column,
          ),
        ).resolves.toStrictEqual({ amo: 1 });
      },
    );

    it.each(["latinScore", "score"] as const)(
      "gives no %s for an or holding a not",
      async (column) => {
        const found = await matches(
          node({
            or: [
              { not: where("text", MATCHES, "love") },
              where("gender", IS, "neuter"),
            ],
          }),
          column,
        );

        expect(Object.keys(found)).toContain("bellum");
        expect(new Set(Object.values(found))).toStrictEqual(new Set([null]));
      },
    );

    it("negates without a score", async () => {
      const rest = await matches(node({ not: where("text", MATCHES, "love") }));

      expect(Object.keys(rest).toSorted()).toStrictEqual(
        EVERY_LEMMA.filter(
          (lemma) => !["amo", "amor"].includes(lemma),
        ).toSorted(),
      );
      expect(new Set(Object.values(rest))).toStrictEqual(new Set([null]));
      await expect(
        matches(node({ not: { not: where("lemma", MATCHES, "amo") } })),
      ).resolves.toStrictEqual({ amo: null, amor: null });
    });

    it.each([IS, STARTS_WITH, CONTAINS, MATCHES, SIMILAR_TO])(
      "negates %s on each text attribute",
      async (operator) => {
        for (const [field, value] of [
          ["lemma", "bellum"],
          ["forms", "bellum"],
          ["translation", "war"],
          ["text", "bellum"],
        ] as const) {
          const found = await lemmas(where(field, operator, value));
          const rest = await lemmas(
            node({ not: where(field, operator, value) }),
          );

          expect(found).not.toStrictEqual([]);
          expect([...found, ...rest].toSorted()).toStrictEqual(
            EVERY_LEMMA.toSorted(),
          );
        }
      },
    );

    it("combines and, or and not", async () => {
      await expect(
        lemmas(
          node({
            and: [
              {
                or: [
                  where("lemma", STARTS_WITH, "am"),
                  where("lemma", STARTS_WITH, "bell"),
                ],
              },
              { not: where("part-of-speech", IS, "noun") },
            ],
          }),
        ),
      ).resolves.toStrictEqual(["amo", "bellus"]);
    });

    it.each([
      where("lemma", MATCHES, " "),
      node({ or: [where("lemma", IS, ""), where("text", CONTAINS, "  ")] }),
      node({ not: where("lemma", IS, "") }),
      node({ not: { and: [where("gender", IS, "")] } }),
    ])("reads a tree of blanks %j as no filter", async (root) => {
      await expect(lemmas(root)).resolves.toStrictEqual(EVERY_LEMMA.toSorted());
    });

    it.each([
      node({ or: [where("lemma", IS, ""), where("lemma", IS, "amo")] }),
      node({ and: [where("lemma", IS, ""), where("lemma", IS, "amo")] }),
      node({ not: { not: { or: [where("lemma", IS, "amo", " ")] } } }),
    ])("drops a blank inside %j", async (root) => {
      await expect(lemmas(root)).resolves.toStrictEqual(["amo"]);
    });
  });

  it("ranks frequency over live lemmas, ties sharing the better rank", async () => {
    // puella ranks first; 98 more, then two tied at rank 100, then one.
    for (let index = 0; index < 98; index += 1) {
      await seed({
        frequency: 1000,
        lemma: `filler-${String(index)}`,
        partOfSpeech: "numeral",
      });
    }
    for (const lemma of ["tie-first", "tie-second"]) {
      await seed({ frequency: 900, lemma, partOfSpeech: "numeral" });
    }
    await seed({ frequency: 800, lemma: "after", partOfSpeech: "numeral" });
    await ingestAnalytical(database);

    const top = await lemmas(where("frequency", IS, "top-100"));

    expect(top).toHaveLength(101);
    expect(top).toContain("tie-first");
    expect(top).toContain("tie-second");
    await expect(
      lemmas(where("frequency", IS, "101-to-1000")),
    ).resolves.toStrictEqual(["after"]);
    await expect(
      lemmas(node({ not: where("frequency", IS, "other") })),
    ).resolves.toHaveLength(102);
  });

  it("compares translations without macrons on both sides", async () => {
    await seed({
      lemma: "amatus",
      meanings: ["participle of am\u014D"],
      partOfSpeech: "participle",
    });
    await ingestAnalytical(database);

    for (const [operator, value] of [
      [CONTAINS, "participle of amo"],
      [CONTAINS, "of am\u014D"],
      [IS, "participle of amo"],
      [STARTS_WITH, "participle of amo"],
      [MATCHES, "participle of amo"],
      [MATCHES, "participle of am\u014D"],
      [SIMILAR_TO, "participle of ama"],
    ] as const) {
      await expect(
        lemmas(where("translation", operator, value)),
      ).resolves.toStrictEqual(["amatus"]);
    }
  });

  it("finds a translation through its index", async () => {
    const bound: (string | string[])[] = [];
    const { instance: tiers } = await buildTestingModule(
      DictionaryTiersService,
    );
    const search = tiers.translationTier(
      {
        bind: (value) => `$${String(bound.push(value))}`,
        tables: {
          lexemes: "lexemes",
          translations: "translations",
          wordLexemes: "word_lexemes",
          words: "words",
        },
      },
      { query: "maiden", term: "maiden" },
    );

    const plan = await database.dataSource.transaction(async (manager) => {
      // A table this small is otherwise read whole.
      await manager.query("set local enable_seqscan = off");

      return manager.query<unknown[]>(`explain ${search}`, bound);
    });

    expect(JSON.stringify(plan)).toContain("translations_data_trigram_index");
  });

  it("matches nothing through a soft-deleted row", async () => {
    const words = database.repository(Word);
    const links = database.repository(WordLexeme);
    await seed({ lemma: "umbra", partOfSpeech: "noun", words: ["umbrarum"] });
    await words.softDelete({ data: "umbrarum" });
    const unlinked = await seed({
      lemma: "ventus",
      partOfSpeech: "noun",
      words: ["ventorum"],
    });
    await links.softDelete({ lexeme: { id: unlinked.id } });
    const untranslated = await seed({
      lemma: "silva",
      meanings: ["forest"],
      partOfSpeech: "noun",
    });
    await database
      .repository(Translation)
      .softDelete({ lexeme: { id: untranslated.id } });
    const host = await seed({ lemma: "rosa", partOfSpeech: "noun" });
    await database.repository(Lexeme).softDelete(host.id);
    await ingestAnalytical(database);

    for (const root of [
      where("forms", MATCHES, "umbrarum"),
      where("forms", MATCHES, "ventorum"),
      where("translation", CONTAINS, "forest"),
      where("lemma", MATCHES, "rosaque"),
    ]) {
      await expect(matches(root)).resolves.toStrictEqual({});
    }
  });

  it("leaves out a lemma the copies and Postgres disagree on", async () => {
    const gone = await seed({
      lemma: "nox",
      meanings: ["night"],
      partOfSpeech: "noun",
    });
    const kept = await seed({
      lemma: "lux",
      meanings: ["day", "night"],
      partOfSpeech: "noun",
    });
    await ingestAnalytical(database);
    await seed({ lemma: "dies", meanings: ["day"], partOfSpeech: "noun" });
    await database.repository(Lexeme).softDelete(gone.id);

    // Not yet copied, then deleted since the copy.
    await expect(
      matches(where("translation", MATCHES, "day")),
    ).resolves.toStrictEqual({ [kept.lemma]: 1 });
    await expect(
      matches(where("translation", MATCHES, "night")),
    ).resolves.toStrictEqual({ [kept.lemma]: 1 });
  });

  it("answers a search past the limit, then the next one", async () => {
    const blocking = database.dataSource.createQueryRunner();
    await blocking.startTransaction();

    try {
      const { tablePath } = database.dataSource.getMetadata(Translation);
      await blocking.query(`lock table ${tablePath} in access exclusive mode`);

      // One more than the pool holds, so a kept connection would hang.
      const searches = Array.from({ length: 11 }, async () =>
        matches(where("translation", CONTAINS, "girl")),
      );
      const refused = await Promise.allSettled(searches);

      for (const search of refused) {
        expect(search).toMatchObject({
          reason: {
            extensions: { code: "BAD_USER_INPUT" },
            message: "This search takes too long. Try longer or fewer texts.",
          },
        });
      }
    } finally {
      await blocking.rollbackTransaction();
      await blocking.release();
    }

    await expect(
      lemmas(where("translation", CONTAINS, "girl")),
    ).resolves.toStrictEqual(["puella"]);
  });
});
