/* cspell:words amoque abaeto abbaeto amabilis puell FULLTEXT amorem amoris Bellum puellamque puellan puellaque puellae puellam giri */

import { getRepositoryToken } from "@nestjs/typeorm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { ConditionOperator, type QueryInput } from "@codebase/interface";
import {
  Lexeme,
  NominalForm,
  NounInflection,
  type PartOfSpeech,
  PrincipalPart,
  Pronunciation,
  Translation,
  VerbInflection,
  Word,
  WordLexeme,
} from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalytical,
  startLexicoDatabaseTestingModule,
} from "../../../../../testing/database";
import {
  DICTIONARY_PROVIDERS,
  query,
  where,
} from "../../../../../testing/fixtures/dictionary-queries";

import { DictionaryLemmasService } from "./dictionary-lemmas.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** One lemma to seed. */
interface Seed {
  readonly frequency?: number;
  readonly lemma: string;
  readonly meanings?: readonly string[];
  readonly partOfSpeech: PartOfSpeech;
  readonly words?: readonly string[];
}

const { ANY, CONTAINS, IS, MATCHES, SIMILAR_TO } = ConditionOperator;

const SEEDS: Seed[] = [
  {
    frequency: 50,
    lemma: "amo",
    meanings: ["to love"],
    partOfSpeech: "verb",
    words: ["amat"],
  },
  {
    frequency: 90,
    lemma: "amor",
    meanings: ["love"],
    partOfSpeech: "noun",
    words: ["amorem"],
  },
  {
    frequency: 90,
    lemma: "puella",
    meanings: ["girl"],
    partOfSpeech: "noun",
    words: ["puella", "puellam"],
  },
  {
    frequency: 10,
    lemma: "rosa",
    meanings: ["rose"],
    partOfSpeech: "noun",
  },
  { lemma: "Roma", meanings: ["Rome"], partOfSpeech: "properNoun" },
  { lemma: "-que", meanings: ["and"], partOfSpeech: "conjunction" },
  { lemma: "Bellum", meanings: ["war"], partOfSpeech: "noun" },
  { lemma: "\u0101ra", meanings: ["altar"], partOfSpeech: "noun" },
  { lemma: "abb\u00E6to", partOfSpeech: "verb" },
  { lemma: "amabilis", meanings: ["lovely"], partOfSpeech: "adjective" },
];

/** Every live lemma, alphabetically without macrons or a leading hyphen. */
const ALPHABETICAL = [
  "abb\u00E6to",
  "amo",
  "amor",
  "\u0101ra",
  "Bellum",
  "puella",
  "-que",
  "Roma",
  "rosa",
];

/** A query filtered by a tree. */
function filtered(root: object, input: object = {}): QueryInput {
  return query({ ...input, filtering: { root } });
}

/** A sort of one or more `field order` pairs. */
function sorted(...facets: [string, "ascending" | "descending"][]): object {
  return {
    sorting: { facets: facets.map(([field, order]) => ({ field, order })) },
  };
}

/**
 * Pages lemmas against a real `lexico_testing` database.
 */
describe("dictionary lemmas integration suite", () => {
  let database: DatabaseTestingModule;
  let service: DictionaryLemmasService;

  /** Saves a lexeme with its translations and words. */
  async function seed(entry: Seed): Promise<Lexeme> {
    const { frequency = 0, lemma, meanings = [], partOfSpeech } = entry;
    const lexeme = Object.assign(new Lexeme(), {
      frequency,
      lemma,
      partOfSpeech,
    });
    lexeme.translations = meanings.map(
      (meaning) => new Translation(meaning, lexeme),
    );
    if (lemma === "amor") {
      lexeme.etymology = "from amo";
      lexeme.inflection = Object.assign(new NounInflection(), {
        declension: "third",
        gender: "masculine",
      });
      lexeme.forms = [
        Object.assign(new NominalForm(), {
          case: "accusative",
          number: "singular",
        }),
      ];
      lexeme.principalParts = [
        Object.assign(new PrincipalPart(), {
          name: "nominative",
          text: ["amor"],
        }),
      ];
      lexeme.pronunciations = [
        Object.assign(new Pronunciation(), {
          phonemic: "/amor/",
          variant: "classical",
        }),
      ];
    }
    if (lemma === "amo") {
      lexeme.inflection = Object.assign(new VerbInflection(), {
        conjugation: "first",
      });
    }
    if (lemma === "puella") {
      lexeme.inflection = Object.assign(new NounInflection(), {
        declension: "first",
        gender: "feminine",
      });
    }
    const saved = await database.repository(Lexeme).save(lexeme);

    for (const data of entry.words ?? []) {
      const word = await database
        .repository(Word)
        .save(Object.assign(new Word(), { data }));
      await database
        .repository(WordLexeme)
        .save(Object.assign(new WordLexeme(), { lexeme: saved, word }));
    }

    return saved;
  }

  /** The lemmas of a page, in order. */
  async function lemmas(input: QueryInput): Promise<string[]> {
    const page = await service.lemmas(input);

    return page.lemmas.map(({ lemma }) => lemma);
  }

  /** Each lemma of a page with its match. */
  async function matches(input: QueryInput): Promise<object> {
    const page = await service.lemmas(input);

    return Object.fromEntries(
      page.lemmas.map(({ lemma, match }) => [lemma, match]),
    );
  }

  /** How many statements a page of the query runs. */
  async function statements(input: QueryInput): Promise<string[]> {
    const spy = vi.spyOn(
      database.repository(Lexeme).manager.dataSource.logger,
      "logQuery",
    );

    try {
      await service.lemmas(input);

      return spy.mock.calls.map(([sql]) => sql);
    } finally {
      spy.mockRestore();
    }
  }

  beforeAll(async () => {
    database = await startLexicoDatabaseTestingModule([
      Lexeme,
      Translation,
      Word,
      WordLexeme,
    ]);
    for (const entry of SEEDS) {
      const saved = await seed(entry);
      if (entry.lemma === "amor") {
        const translations = database.repository(Translation);
        const gone = await translations.save(new Translation("removed", saved));
        await translations.softDelete(gone.id);
      }
      if (entry.lemma === "amabilis") {
        await database.repository(Lexeme).softDelete(saved.id);
      }
    }
    await ingestAnalytical(database);
    ({ instance: service } = await buildTestingModule(DictionaryLemmasService, {
      providers: [
        ...DICTIONARY_PROVIDERS,
        {
          provide: getRepositoryToken(Lexeme),
          useValue: database.repository(Lexeme),
        },
      ],
    }));
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  describe("paging", () => {
    it.each([1, 2, 4, 100])(
      "gives every lemma once in pages of %i",
      async (size) => {
        const found: string[] = [];

        for (
          let page = 1;
          page <= Math.ceil(ALPHABETICAL.length / size);
          page++
        ) {
          const result = await service.lemmas(
            query({ pagination: { page, size } }),
          );

          expect(result.pageInfo).toStrictEqual({ page, size, total: 9 });
          found.push(...result.lemmas.map(({ lemma }) => lemma));
        }

        expect(found).toStrictEqual(ALPHABETICAL);
      },
    );

    it("counts a lemma matched by several forms and translations once", async () => {
      await expect(
        service.lemmas(filtered(where("text", CONTAINS, "puell", "girl"))),
      ).resolves.toMatchObject({
        lemmas: [{ lemma: "puella" }],
        pageInfo: { total: 1 },
      });
    });

    it("opens a page whose offset is beyond a 32-bit integer", async () => {
      const pagination = { page: 30_000_000, size: 100 };

      await expect(
        service.lemmas(query({ pagination })),
      ).resolves.toStrictEqual({
        lemmas: [],
        pageInfo: { ...pagination, total: 9 },
      });
    });

    it("counts the lemmas on a page past the end", async () => {
      await expect(
        service.lemmas(query({ pagination: { page: 9, size: 5 } })),
      ).resolves.toStrictEqual({
        lemmas: [],
        pageInfo: { page: 9, size: 5, total: 9 },
      });
      await expect(
        service.lemmas(filtered(where("lemma", IS, "nothing"))),
      ).resolves.toMatchObject({ lemmas: [], pageInfo: { total: 0 } });
    });

    it("repeats and misses nothing across equal sort values", async () => {
      const found: string[] = [];

      for (let page = 1; page <= 9; page++) {
        found.push(
          ...(await lemmas(
            query({
              pagination: { page, size: 1 },
              ...sorted(["frequency", "descending"]),
            }),
          )),
        );
      }

      expect(found).toStrictEqual([
        "amor",
        "puella",
        "amo",
        "rosa",
        "abb\u00E6to",
        "\u0101ra",
        "Bellum",
        "-que",
        "Roma",
      ]);
    });
  });

  describe("sorts", () => {
    it("orders alphabetically both ways", async () => {
      await expect(
        lemmas(query(sorted(["lemma", "ascending"]))),
      ).resolves.toStrictEqual(ALPHABETICAL);
      await expect(
        lemmas(query(sorted(["lemma", "descending"]))),
      ).resolves.toStrictEqual(ALPHABETICAL.toReversed());
    });

    it("orders by frequency ascending, ties alphabetically", async () => {
      await expect(
        lemmas(query(sorted(["frequency", "ascending"]))),
      ).resolves.toStrictEqual([
        "abb\u00E6to",
        "\u0101ra",
        "Bellum",
        "-que",
        "Roma",
        "rosa",
        "amo",
        "amor",
        "puella",
      ]);
    });

    it("orders by chosen sorts in turn", async () => {
      await expect(
        lemmas(
          filtered(
            where("part-of-speech", IS, "noun"),
            sorted(["frequency", "descending"], ["lemma", "descending"]),
          ),
        ),
      ).resolves.toStrictEqual([
        "puella",
        "amor",
        "rosa",
        "Bellum",
        "\u0101ra",
      ]);
    });

    it("ignores the count sort, and relevance without a score", async () => {
      await expect(
        lemmas(query(sorted(["count", "descending"]))),
      ).resolves.toStrictEqual(ALPHABETICAL);
      await expect(
        lemmas(query(sorted(["relevance", "ascending"]))),
      ).resolves.toStrictEqual(ALPHABETICAL);
    });

    it("orders by relevance, the default while scored, nulls last", async () => {
      const root = {
        or: [
          where("lemma", MATCHES, "amo"),
          where("part-of-speech", IS, "conjunction"),
        ],
      };

      await expect(lemmas(filtered(root))).resolves.toStrictEqual([
        "amo",
        "amor",
        "-que",
      ]);
      await expect(
        lemmas(filtered(root, sorted(["relevance", "descending"]))),
      ).resolves.toStrictEqual(["amo", "amor", "-que"]);
      await expect(
        lemmas(filtered(root, sorted(["relevance", "ascending"]))),
      ).resolves.toStrictEqual(["amor", "amo", "-que"]);
      await expect(
        lemmas(filtered(root, sorted(["count", "ascending"]))),
      ).resolves.toStrictEqual(["amo", "amor", "-que"]);
    });
  });

  describe("roots", () => {
    it.each([
      ["word", "frequency"],
      ["texts", "lemma"],
    ])("orders by %s as by %s, in the root's order", async (root, field) => {
      for (const order of ["ascending", "descending"] as const) {
        await expect(
          lemmas(query(sorted([root, order]))),
        ).resolves.toStrictEqual(await lemmas(query(sorted([field, order]))));
      }
    });

    it("refuses a sort by a root with nothing to sort by", async () => {
      await expect(
        service.lemmas(query(sorted(["inflections", "ascending"]))),
      ).rejects.toThrow("inflections cannot be sorted by.");
    });

    it("finds the words with any value under a root, or with none", async () => {
      const inflected = ["amo", "amor", "puella"];
      const any = where("inflections", ANY);

      await expect(lemmas(filtered(any))).resolves.toStrictEqual(inflected);
      await expect(lemmas(filtered({ not: any }))).resolves.toStrictEqual(
        ALPHABETICAL.filter((lemma) => !inflected.includes(lemma)),
      );
    });

    it("leaves out what a root's `any` excepts", async () => {
      await expect(
        lemmas(filtered(where("inflections", ANY, "first-conjugation"))),
      ).resolves.toStrictEqual(["amor", "puella"]);
    });
  });

  it("finds the words without a conjugation by no value", async () => {
    await expect(
      lemmas(filtered({ not: where("conjugation", ANY) })),
    ).resolves.toStrictEqual(ALPHABETICAL.filter((lemma) => lemma !== "amo"));
  });

  describe("path", () => {
    const grouping = { facets: ["part-of-speech", "gender"] };

    it("narrows to one heading, and to two including other", async () => {
      await expect(
        lemmas(query({ grouping, path: ["part-of-speech/noun"] })),
      ).resolves.toStrictEqual([
        "amor",
        "\u0101ra",
        "Bellum",
        "puella",
        "rosa",
      ]);
      await expect(
        lemmas(
          query({ grouping, path: ["part-of-speech/noun", "gender/other"] }),
        ),
      ).resolves.toStrictEqual(["\u0101ra", "Bellum", "rosa"]);
    });

    it("narrows to a frequency band, ranked over every lemma", async () => {
      const bands = { facets: ["frequency"] };

      await expect(
        lemmas(query({ grouping: bands, path: ["frequency/top-100"] })),
      ).resolves.toStrictEqual(["amo", "amor", "puella", "rosa"]);
      await expect(
        lemmas(query({ grouping: bands, path: ["frequency/101-to-1000"] })),
      ).resolves.toStrictEqual([]);
    });

    it("narrows to a first letter, macrons ignored", async () => {
      await expect(
        lemmas(
          query({
            grouping: { facets: ["first-letter"] },
            path: ["first-letter/a"],
          }),
        ),
      ).resolves.toStrictEqual(["abb\u00E6to", "amo", "amor", "\u0101ra"]);
    });

    it("reads a join two headings need once, within a filter", async () => {
      await expect(
        service.lemmas(
          filtered(where("lemma", MATCHES, "am"), {
            grouping: { facets: ["declension", "gender"] },
            path: ["declension/third-declension", "gender/masculine"],
          }),
        ),
      ).resolves.toMatchObject({
        lemmas: [{ lemma: "amor" }],
        pageInfo: { total: 1 },
      });
    });

    it.each<[string, object, string[][]]>([
      [
        "three paths, one holding nothing",
        { grouping },
        [
          ["part-of-speech/noun"],
          ["part-of-speech/adverb"],
          ["part-of-speech/verb"],
        ],
      ],
      [
        "a second page two levels deep",
        {
          grouping,
          pagination: { page: 2, size: 1 },
          ...sorted(["lemma", "descending"]),
        },
        [
          ["part-of-speech/noun", "gender/other"],
          ["part-of-speech/verb", "gender/other"],
          ["part-of-speech/noun", "gender/masculine"],
        ],
      ],
      [
        "ranked matches with an enclitic",
        {
          filtering: { root: where("text", MATCHES, "amoque") },
          grouping,
          selecting: { attributes: ["etymology", "translations"] },
        },
        [["part-of-speech/verb"], ["part-of-speech/conjunction"]],
      ],
    ])("reads %s as each alone", async (_name, input, paths) => {
      expect.hasAssertions();

      const alone = await Promise.all(
        paths.map(async (path) => service.lemmas(query({ ...input, path }))),
      );

      await expect(
        service.lemmasByPath(query(input), paths),
      ).resolves.toStrictEqual(alone);
      expect(alone.some(({ lemmas: found }) => found.length > 0)).toBe(true);
    });

    it.each([
      ["of several depths", ["part-of-speech/noun", "gender/other"]],
      ["alike", ["part-of-speech/noun"]],
    ])("refuses paths %s", async (_name, path) => {
      await expect(
        service.lemmasByPath(query({ grouping }), [
          ["part-of-speech/noun"],
          path,
        ]),
      ).rejects.toMatchObject({ extensions: { code: "BAD_USER_INPUT" } });
    });

    it.each([
      [{ grouping, path: ["part-of-speech/nope"] }, "NOT_FOUND"],
      [{ grouping, path: ["shade/red"] }, "NOT_FOUND"],
      [{ grouping: { facets: ["lemma"] } }, "BAD_USER_INPUT"],
      [{ path: ["part-of-speech/noun"] }, "BAD_USER_INPUT"],
      [{ pagination: { page: 1, size: 101 } }, "BAD_USER_INPUT"],
      [{ viewing: { view: "all" } }, "NOT_FOUND"],
      [sorted(["shade", "ascending"]), "NOT_FOUND"],
      [{ selecting: { attributes: ["lemma"] } }, "BAD_USER_INPUT"],
      [{ selecting: { attributes: ["gender"] } }, "BAD_USER_INPUT"],
      [{ selecting: { attributes: ["word"] } }, "BAD_USER_INPUT"],
      [{ selecting: { attributes: ["noun"] } }, "BAD_USER_INPUT"],
      [{ selecting: { attributes: ["shade"] } }, "NOT_FOUND"],
    ])("refuses %j as %s", async (input, code) => {
      await expect(service.lemmas(query(input))).rejects.toMatchObject({
        extensions: { code },
      });
    });
  });

  it("limits the time of its text, ranking and host statements", async () => {
    const run = await statements(filtered(where("lemma", MATCHES, "amoque")));

    expect(run.filter((sql) => sql.includes("statement_timeout"))).toHaveLength(
      3,
    );
  });

  describe("selecting", () => {
    const amor = filtered(where("lemma", IS, "amor"));
    const parts = [
      "etymology",
      "forms",
      "frequency",
      "inflection",
      "principalParts",
      "pronunciation",
      "translations",
    ] as const;

    it("serves every part when nothing is selected", async () => {
      const {
        lemmas: [row],
      } = await service.lemmas(amor);

      expect(row).toMatchObject({
        etymology: "from amo",
        forms: { totalCount: 1 },
        frequency: 90,
        inflection: { declension: "third" },
        partOfSpeech: "noun",
        principalParts: { totalCount: 1 },
        pronunciation: { totalCount: 1 },
        translations: { edges: [{ node: { data: "love" } }] },
      });
    });

    it.each([
      ["principal-parts", "principalParts", "principal_parts"],
      ["translations", "translations", "translations"],
      ["etymology", "etymology", undefined],
      ["pronunciation", "pronunciation", "pronunciations"],
      ["inflected-forms", "forms", "forms"],
      ["inflection", "inflection", "inflections"],
      ["frequency", "frequency", undefined],
    ])("reads %s alone", async (attribute, part, table) => {
      const input = query({
        filtering: amor.filtering,
        selecting: { attributes: [attribute] },
      });
      const {
        lemmas: [row],
      } = await service.lemmas(input);

      for (const other of parts) {
        expect(row?.[other] === null).toBe(other !== part);
      }

      const run = await statements(input);
      const read = run.join(" ");

      for (const other of [
        "principal_parts",
        "translations",
        "pronunciations",
        "forms",
        "inflections",
      ]) {
        expect(read.includes(`"lexico"."${other}"`)).toBe(other === table);
      }
    });

    it("runs as many statements for one row as for all", async () => {
      // `amor`, alone in the third declension, has every part; no text is asked.
      const one = await statements(
        filtered(where("declension", IS, "third-declension")),
      );
      const all = await statements(query());

      expect(all).toHaveLength(one.length);
      const none = await statements(query({ selecting: { attributes: [] } }));
      // Two statements for each of the five relations.
      expect(all).toHaveLength(none.length + 10);
    });
  });

  describe("match", () => {
    it("is null without a scored filter", async () => {
      await expect(
        matches(filtered(where("lemma", IS, "amo"))),
      ).resolves.toStrictEqual({ amo: null });
    });

    it("is null for a lemma an or matched without a score", async () => {
      await expect(
        matches(
          filtered({
            or: [
              where("translation", MATCHES, "rose"),
              where("part-of-speech", IS, "conjunction"),
            ],
          }),
        ),
      ).resolves.toStrictEqual({
        "-que": null,
        rosa: {
          distance: null,
          enclitic: null,
          source: "TRANSLATION_EXACT",
        },
      });
    });

    it.each([
      ["lemma", "amo", "amo", "LEMMA_EXACT"],
      ["translation", "love", "amor", "TRANSLATION_EXACT"],
      ["translation", "lov", "amor", "TRANSLATION_PREFIX"],
      ["translation", "love", "amo", "TRANSLATION_FULLTEXT"],
      ["lemma", "am", "amo", "PREFIX"],
      ["forms", "amat", "amo", "WORD_EXACT"],
      ["text", "amor", "amor", "LEMMA_EXACT"],
    ])(
      "names the source of %s %s as %s",
      async (field, value, lemma, source) => {
        await expect(
          matches(filtered(where(field, MATCHES, value))),
        ).resolves.toHaveProperty(lemma, {
          distance: null,
          enclitic: null,
          source,
        });
      },
    );

    it("gives the distance of a similar match alone", async () => {
      await expect(
        matches(filtered(where("lemma", SIMILAR_TO, "puellan"))),
      ).resolves.toStrictEqual({
        puella: { distance: 1, enclitic: null, source: "FUZZY" },
      });
      await expect(
        matches(filtered(where("translation", SIMILAR_TO, "giri"))),
      ).resolves.toStrictEqual({
        puella: { distance: 1, enclitic: null, source: "FUZZY" },
      });
    });

    it("sets the enclitic for the split host and the enclitic", async () => {
      await expect(
        matches(filtered(where("text", MATCHES, "puellamque"))),
      ).resolves.toStrictEqual({
        "-que": { distance: null, enclitic: "que", source: "ENCLITIC" },
        puella: { distance: null, enclitic: "que", source: "WORD_EXACT" },
      });
    });

    it("sets no enclitic for text under not", async () => {
      await expect(
        matches(
          filtered({
            and: [
              where("lemma", MATCHES, "puella"),
              {
                not: {
                  and: [
                    where("lemma", MATCHES, "puellaque"),
                    where("part-of-speech", IS, "verb"),
                  ],
                },
              },
            ],
          }),
        ),
      ).resolves.toStrictEqual({
        puella: { distance: null, enclitic: null, source: "LEMMA_EXACT" },
      });
    });

    it("orders a contains filter alphabetically, without a match", async () => {
      await expect(
        matches(filtered(where("lemma", CONTAINS, "ros"))),
      ).resolves.toStrictEqual({ rosa: null });
    });
  });

  it("leaves out a lemma deleted since the copies were made", async () => {
    const deleted = await seed({ lemma: "nox", partOfSpeech: "noun" });
    await ingestAnalytical(database);
    await database.repository(Lexeme).softDelete(deleted.id);

    await expect(
      service.lemmas(filtered(where("first-letter", IS, "n"))),
    ).resolves.toStrictEqual({
      lemmas: [],
      pageInfo: { page: 1, size: 100, total: 1 },
    });
  });
});
