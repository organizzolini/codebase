/* cspell:words amica amorem amplius puell puellam unscored */

import { ConfigService } from "@nestjs/config";
import { getRepositoryToken } from "@nestjs/typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { ConditionOperator } from "@codebase/interface";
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
import { QueryErrorsService } from "../../../queries/modules/query-errors/query-errors.service";
import { AttributesService } from "../attributes/attributes.service";
import { DictionaryLemmasService } from "../dictionary-lemmas/dictionary-lemmas.service";

import { DictionaryFacetsService } from "./dictionary-facets.service";

import type { FacetPage, GraphQLData } from "@codebase/interface";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** One lemma to seed. */
interface Seed {
  readonly frequency?: number;
  readonly inflection?: Inflection;
  readonly lemma: string;
  readonly meanings?: readonly string[];
  readonly partOfSpeech: PartOfSpeech;
  readonly words?: readonly string[];
}

const { CONTAINS, IS, MATCHES } = ConditionOperator;

const noun = (declension: string, gender: string): Inflection =>
  Object.assign(new NounInflection(), { declension, gender });

const SEEDS: Seed[] = [
  {
    frequency: 90,
    inflection: noun("third", "masculine"),
    lemma: "amor",
    meanings: ["love"],
    partOfSpeech: "noun",
    words: ["amorem"],
  },
  {
    frequency: 90,
    inflection: noun("first", "feminine"),
    lemma: "puella",
    meanings: ["girl"],
    partOfSpeech: "noun",
    words: ["puellam"],
  },
  {
    frequency: 10,
    inflection: noun("first", "feminine"),
    lemma: "rosa",
    meanings: ["rose"],
    partOfSpeech: "noun",
  },
  {
    inflection: noun("second", "neuter"),
    lemma: "Bellum",
    meanings: ["war"],
    partOfSpeech: "noun",
  },
  {
    frequency: 50,
    inflection: Object.assign(new VerbInflection(), { conjugation: "first" }),
    lemma: "amo",
    meanings: ["to love"],
    partOfSpeech: "verb",
  },
  {
    inflection: Object.assign(new AdjectiveInflection(), {
      declension: "first/second",
      degree: "positive",
    }),
    lemma: "\u0101cer",
    meanings: ["sharp"],
    partOfSpeech: "adjective",
  },
  {
    inflection: Object.assign(new AdverbInflection(), {
      adverbType: "descriptive",
      degree: "comparative",
    }),
    lemma: "amplius",
    meanings: ["more"],
    partOfSpeech: "adverb",
  },
  {
    inflection: Object.assign(new PrepositionInflection(), {
      case: "ablative",
    }),
    lemma: "a",
    meanings: ["from"],
    partOfSpeech: "preposition",
  },
  // No inflection, and no letter to group by.
  { lemma: "123", partOfSpeech: "numeral" },
  {
    frequency: 70,
    inflection: noun("first", "feminine"),
    lemma: "amica",
    meanings: ["love"],
    partOfSpeech: "noun",
  },
];

/** The soft-deleted lemma. */
const DELETED = "amica";

/** Each heading as `slug count`. */
function counts({ headings }: GraphQLData<FacetPage>): string[] {
  return headings.map(({ count, filter }) => `${filter} ${String(count)}`);
}

const { attributes: ATTRIBUTES } = new AttributesService(
  new ConfigService({}),
  new QueryErrorsService(),
).findAll();

const GROUP_ATTRIBUTES = ATTRIBUTES.filter(
  ({ isGroupable }) => isGroupable,
).map(({ slug }) => slug);

/** Each root with attributes that group, and those, in order. */
const GROUP_ROOTS: [string, string[]][] = [
  ["word", ["first-letter", "part-of-speech", "frequency"]],
  ["inflections", ["declension", "conjugation", "gender", "degree"]],
  ["usage", ["adverb-type", "preposition-case"]],
];

const SEARCHES: [string, object | undefined][] = [
  ["no search", undefined],
  ["an unscored text search", where("text", CONTAINS, "a")],
  ["a scored text search", where("text", MATCHES, "love", "puellam", "war")],
];

/**
 * Groups lemmas against a real `lexico_testing` database.
 */
describe("dictionary facets integration suite", () => {
  let database: DatabaseTestingModule;
  let lemmas: DictionaryLemmasService;
  let service: DictionaryFacetsService;

  /** Saves a lexeme with its inflection, translations and words. */
  async function seed(entry: Seed): Promise<void> {
    const { frequency = 0, inflection, lemma, meanings = [] } = entry;
    const lexeme = Object.assign(new Lexeme(), {
      frequency,
      lemma,
      partOfSpeech: entry.partOfSpeech,
    });
    lexeme.translations = meanings.map(
      (meaning) => new Translation(meaning, lexeme),
    );
    if (inflection) lexeme.inflection = inflection;
    const saved = await database.repository(Lexeme).save(lexeme);

    for (const data of entry.words ?? []) {
      const word = await database
        .repository(Word)
        .save(Object.assign(new Word(), { data }));
      await database
        .repository(WordLexeme)
        .save(Object.assign(new WordLexeme(), { lexeme: saved, word }));
    }
    if (lemma === DELETED) {
      await database.repository(Lexeme).softDelete(saved.id);
    }
  }

  /** The headings at a path, and the lemmas the same query matches. */
  async function read(
    facets: string[],
    {
      filtering,
      path = [],
    }: { filtering: object | undefined; path?: string[] },
  ): Promise<{ facet: GraphQLData<FacetPage>; total: number }> {
    const input = query({
      grouping: { facets },
      path,
      ...(filtering && { filtering: { root: filtering } }),
    });
    const [facet, page] = await Promise.all([
      service.facet(input),
      lemmas.lemmas(input),
    ]);

    return { facet, total: page.pageInfo.total };
  }

  beforeAll(async () => {
    database = await startLexicoDatabaseTestingModule([
      Lexeme,
      Translation,
      Word,
      WordLexeme,
    ]);
    for (const entry of SEEDS) await seed(entry);
    await ingestAnalytical(database);
    const providers = [
      ...DICTIONARY_PROVIDERS,
      {
        provide: getRepositoryToken(Lexeme),
        useValue: database.repository(Lexeme),
      },
    ];
    ({ instance: service } = await buildTestingModule(DictionaryFacetsService, {
      providers,
    }));
    ({ instance: lemmas } = await buildTestingModule(DictionaryLemmasService, {
      providers,
    }));
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  describe.each(SEARCHES)("with %s", (_, filtering) => {
    it.each(GROUP_ATTRIBUTES)(
      "counts the lemmas of each %s heading, and no other",
      async (attribute) => {
        const { facet, total } = await read([attribute], { filtering });

        expect(total).toBeGreaterThan(0);
        expect(facet.pageInfo.total).toBe(facet.headings.length);
        expect(facet.headings.reduce((sum, { count }) => sum + count, 0)).toBe(
          total,
        );
        for (const { count, filter } of facet.headings) {
          await expect(
            read([attribute], { filtering, path: [filter] }),
          ).resolves.toMatchObject({
            total: count,
          });
        }
      },
    );

    it("counts the lemmas at every path of three nested facets", async () => {
      const facets = ["part-of-speech", "declension", "gender"];

      /** Checks a path and every path under it, returning how many. */
      async function walk(path: string[], count: number): Promise<number> {
        const { facet, total } = await read(facets, { filtering, path });
        const sum = facet.headings.reduce(
          (running, heading) => running + heading.count,
          0,
        );
        const isDeepest = path.length === facets.length;

        expect({ path, sum, total }).toStrictEqual({
          path,
          sum: isDeepest ? 0 : count,
          total: count,
        });
        const counted = await Promise.all(
          facet.headings.map(async (heading) =>
            walk([...path, heading.filter], heading.count),
          ),
        );

        return counted.reduce((running, paths) => running + paths, 1);
      }

      const { total } = await read(facets, { filtering });

      await expect(walk([], total)).resolves.toBeGreaterThan(5);
    });
  });

  it.each(GROUP_ROOTS)(
    "groups by the %s root as by its attributes",
    async (rootSlug, facets) => {
      const path: string[] = [];

      for (const depth of facets.keys()) {
        const facet = await service.facet(
          query({ grouping: { facets: [rootSlug] }, path }),
        );

        await expect(
          service.facet(query({ grouping: { facets }, path })),
        ).resolves.toStrictEqual(facet);

        const filter = facet.headings[0]?.filter ?? "";

        expect(filter.startsWith(`${String(facets[depth])}/`)).toBe(true);
        path.push(filter);
      }
      await expect(
        lemmas.lemmas(query({ grouping: { facets: [rootSlug] }, path })),
      ).resolves.toStrictEqual(
        await lemmas.lemmas(query({ grouping: { facets }, path })),
      );
    },
  );

  it("names the headings in the attributes' order, Other last", async () => {
    await expect(
      service.facet(query({ grouping: { facets: ["gender"] } })),
    ).resolves.toStrictEqual({
      headings: [
        ["masculine", "Masculine", 1],
        ["feminine", "Feminine", 2],
        ["neuter", "Neuter", 1],
        ["other", "Other", 5],
      ].map(([slug, name, count]) => ({
        count,
        filter: `gender/${String(slug)}`,
        metrics: [],
        name,
        note: null,
      })),
      pageInfo: { page: 1, size: 100, total: 4 },
    });
    await expect(
      service.facet(query({ grouping: { facets: ["declension"] } })),
    ).resolves.toMatchObject({
      headings: [
        { filter: "declension/first-declension" },
        { filter: "declension/second-declension" },
        { filter: "declension/third-declension" },
        {
          filter: "declension/first-and-second-declension",
          note: "Adjectives such as bonus, bona, bonum",
        },
        { filter: "declension/other" },
      ],
    });
  });

  it.each([
    ["first-letter", ["a 5", "b 1", "p 1", "r 1", "other 1"]],
    [
      "part-of-speech",
      [
        "noun 4",
        "verb 1",
        "adjective 1",
        "adverb 1",
        "preposition 1",
        "numeral 1",
      ],
    ],
    [
      "declension",
      [
        "first-declension 2",
        "second-declension 1",
        "third-declension 1",
        "first-and-second-declension 1",
        "other 4",
      ],
    ],
    ["conjugation", ["first-conjugation 1", "other 8"]],
    ["gender", ["masculine 1", "feminine 2", "neuter 1", "other 5"]],
    ["degree", ["positive 1", "comparative 1", "other 7"]],
    ["adverb-type", ["descriptive 1", "other 8"]],
    ["preposition-case", ["ablative 1", "other 8"]],
    ["frequency", ["top-100 4", "other 5"]],
  ])("counts %s by stored value, the rest Other", async (facet, headings) => {
    await expect(
      service.facet(query({ grouping: { facets: [facet] } })).then(counts),
    ).resolves.toStrictEqual(headings.map((heading) => `${facet}/${heading}`));
  });

  it("counts a lemma with no inflection or letter under Other", async () => {
    await expect(
      service
        .facet(
          query({
            grouping: { facets: ["part-of-speech", "first-letter"] },
            path: ["part-of-speech/numeral"],
          }),
        )
        .then(counts),
    ).resolves.toStrictEqual(["first-letter/other 1"]);
    await expect(
      service
        .facet(
          query({
            grouping: { facets: ["part-of-speech", "conjugation"] },
            path: ["part-of-speech/numeral"],
          }),
        )
        .then(counts),
    ).resolves.toStrictEqual(["conjugation/other 1"]);
  });

  it("leaves a soft-deleted lemma out of every count", async () => {
    await expect(
      service
        .facet(
          query({
            filtering: { root: where("translation", IS, "love") },
            grouping: { facets: ["gender"] },
          }),
        )
        .then(counts),
    ).resolves.toStrictEqual(["gender/masculine 1"]);
  });

  it("joins inflections once however often they group", async () => {
    await expect(
      service
        .facet(
          query({
            grouping: { facets: ["gender", "declension"] },
            path: ["gender/feminine"],
          }),
        )
        .then(counts),
    ).resolves.toStrictEqual(["declension/first-declension 2"]);
  });

  it("groups once by a facet named twice", async () => {
    await expect(
      service
        .facet(query({ grouping: { facets: ["frequency", "frequency"] } }))
        .then(counts),
    ).resolves.toStrictEqual(["frequency/top-100 4", "frequency/other 5"]);
  });

  it.each([
    [
      "ascending",
      ["gender/masculine 1", "gender/neuter 1", "gender/feminine 2"],
    ],
    [
      "descending",
      ["gender/feminine 2", "gender/masculine 1", "gender/neuter 1"],
    ],
  ])("sorts by count %s, ties in order, Other last", async (order, first) => {
    const found = await service.facet(
      query({
        grouping: { facets: ["gender"] },
        sorting: { facets: [{ field: "count", order }] },
      }),
    );

    expect(counts(found)).toStrictEqual([...first, "gender/other 5"]);
  });

  it.each([
    [1, ["gender/masculine 1", "gender/feminine 2", "gender/neuter 1"]],
    [2, ["gender/other 5"]],
    [3, []],
    [30_000_000, []],
  ])("pages the headings, page %i", async (page, headings) => {
    const found = await service.facet(
      query({
        grouping: { facets: ["gender"] },
        pagination: { page, size: 3 },
      }),
    );

    expect(counts(found)).toStrictEqual(headings);
    expect(found.pageInfo).toStrictEqual({ page, size: 3, total: 4 });
  });

  it.each<[string, object, string[][]]>([
    [
      "every heading, one path holding nothing",
      { grouping: { facets: ["part-of-speech", "gender"] } },
      [
        ["part-of-speech/noun"],
        ["part-of-speech/conjunction"],
        ["part-of-speech/adjective"],
      ],
    ],
    [
      "a second page two levels deep, under a filter",
      {
        filtering: { root: where("text", CONTAINS, "a") },
        grouping: { facets: ["declension", "gender", "first-letter"] },
        pagination: { page: 2, size: 1 },
        sorting: { facets: [{ field: "count", order: "descending" }] },
      },
      [
        ["declension/first-declension", "gender/feminine"],
        ["declension/third-declension", "gender/masculine"],
      ],
    ],
    [
      "paths as deep as the facets",
      { grouping: { facets: ["gender"] } },
      [["gender/neuter"], ["gender/other"]],
    ],
  ])("reads %s, as each path alone", async (_name, input, paths) => {
    expect.hasAssertions();

    const alone = await Promise.all(
      paths.map(async (path) => service.facet(query({ ...input, path }))),
    );

    await expect(
      service.facetByPath(query(input), paths),
    ).resolves.toStrictEqual(alone);
  });

  it.each([where("forms", IS, "amorem"), where("text", CONTAINS, "puell")])(
    "groups the lemmas a condition does not match, %o",
    async (condition) => {
      const { facet, total } = await read(["part-of-speech"], {
        filtering: { not: condition },
      });

      expect(total).toBe(8);
      expect(facet.headings.reduce((sum, { count }) => sum + count, 0)).toBe(8);
    },
  );

  it.each([
    ["no grouping", {}],
    ["no facets", { grouping: { facets: [] } }],
    [
      "a path as deep as the facets",
      { grouping: { facets: ["gender"] }, path: ["gender/other"] },
    ],
  ])("has no next facet with %s", async (_, input) => {
    await expect(service.facet(query(input))).resolves.toStrictEqual({
      headings: [],
      pageInfo: { page: 1, size: 100, total: 0 },
    });
  });

  it.each<[string, object, string, string]>([
    [
      "an unknown facet",
      { grouping: { facets: ["color"] } },
      "No group or filter is named color.",
      "NOT_FOUND",
    ],
    ...["lemma", "translations", "texts", "feminine"].map(
      (facet): [string, object, string, string] => [
        `grouping by ${facet}`,
        { grouping: { facets: [facet] } },
        `${facet} cannot be grouped by.`,
        "BAD_USER_INPUT",
      ],
    ),
    ...["gender", "inflections", "noun"].map(
      (field): [string, object, string, string] => [
        `sorting by ${field}`,
        { sorting: { facets: [{ field, order: "ascending" }] } },
        `${field} cannot be sorted by.`,
        "BAD_USER_INPUT",
      ],
    ),
    [
      "another attribute's value",
      { grouping: { facets: ["gender"] }, path: ["gender/noun"] },
      "noun is not a value of gender.",
      "BAD_USER_INPUT",
    ],
    [
      "a heading of an attribute that does not group",
      { grouping: { facets: ["gender"] }, path: ["lemma/amor"] },
      "lemma cannot be grouped by.",
      "BAD_USER_INPUT",
    ],
    [
      "a heading of an unknown attribute",
      { grouping: { facets: ["gender"] }, path: ["shade/noun"] },
      "No group or filter is named shade/noun.",
      "NOT_FOUND",
    ],
    [
      "an unknown sort",
      { sorting: { facets: [{ field: "alphabetical", order: "ascending" }] } },
      "No sort is named alphabetical.",
      "NOT_FOUND",
    ],
    [
      "an unknown heading on the path",
      { grouping: { facets: ["gender"] }, path: ["gender/red"] },
      "No group or filter is named gender/red.",
      "NOT_FOUND",
    ],
    [
      "the old None heading",
      { grouping: { facets: ["gender"] }, path: ["gender/none"] },
      "No group or filter is named gender/none.",
      "NOT_FOUND",
    ],
    [
      "an old value slug",
      { grouping: { facets: ["declension"] }, path: ["declension/first"] },
      "No group or filter is named declension/first.",
      "NOT_FOUND",
    ],
    [
      "a path deeper than the facets",
      { grouping: { facets: [] }, path: ["gender/other"] },
      "A path cannot be deeper than the grouping facets.",
      "BAD_USER_INPUT",
    ],
    [
      "a path entry of another facet",
      {
        grouping: { facets: ["gender", "declension"] },
        path: ["declension/first-declension"],
      },
      "A path's headings must belong to the grouping facets, in order.",
      "BAD_USER_INPUT",
    ],
    [
      "several count sorts",
      {
        sorting: {
          facets: [
            { field: "count", order: "ascending" },
            { field: "count", order: "descending" },
          ],
        },
      },
      "A sorting takes at most one count facet.",
      "BAD_USER_INPUT",
    ],
  ])("refuses %s", async (_, input, message, code) => {
    await expect(service.facet(query(input))).rejects.toMatchObject({
      extensions: { code },
      message,
    });
  });
});
