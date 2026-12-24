/* cspell:words amica amorem amplius puell puellam unscored */

import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  ConditionOperator,
  GraphqlServerService,
  PaginationInput,
  QueryInput,
  QueryStrip,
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
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalytical,
  startLexicoDatabaseTestingModule,
} from "../../../../../testing/database";
import { LexemesService } from "../../../lexemes/lexemes.service";
import { FormsService } from "../../../lexemes/modules/forms/forms.service";
import { InflectionsService } from "../../../lexemes/modules/inflections/inflections.service";
import { LexemeDetailsService } from "../../../lexemes/modules/lexeme-details/lexeme-details.service";
import { LexemeQueriesService } from "../../../lexemes/modules/lexeme-queries/lexeme-queries.service";
import { CatalogService } from "../catalog/catalog.service";
import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";
import { DictionaryLemmasService } from "../dictionary-lemmas/dictionary-lemmas.service";
import { DictionaryRankingService } from "../dictionary-lemmas/modules/dictionary-ranking/dictionary-ranking.service";
import { DictionarySelectionService } from "../dictionary-lemmas/modules/dictionary-selection/dictionary-selection.service";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";
import { MacronsService } from "../search/modules/macrons/macrons.service";
import { SearchMatchingService } from "../search/modules/search-matching/search-matching.service";

import { DictionaryLevelsService } from "./dictionary-levels.service";

import type { GraphQLData, LevelPage } from "@codebase/interface";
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
function counts({ headings }: GraphQLData<LevelPage>): string[] {
  return headings.map(({ count, filter }) => `${filter} ${String(count)}`);
}

/** A query of one large page, with whatever else is given. */
function query(input: object = {}): QueryInput {
  const result = new QueryInput();
  result.pagination = Object.assign(new PaginationInput(), {
    page: 1,
    size: 100,
  });

  return Object.assign(result, input);
}

/** A condition node. */
function where(
  field: string,
  operator: ConditionOperator,
  ...values: string[]
): object {
  return { condition: { field, operator, values } };
}

const GROUP_ATTRIBUTES = new CatalogService()
  .catalog()
  .attributes.filter(({ strips }) => strips.includes(QueryStrip.GROUP))
  .map(({ slug }) => slug);

const SEARCHES: [string, object | undefined][] = [
  ["no search", undefined],
  ["an unscored text search", where("text", CONTAINS, "a")],
  ["a scored text search", where("text", MATCHES, "love", "puellam", "war")],
];

/**
 * Groups lemmas against a real `lexico_testing` database.
 */
describe("dictionary levels integration suite", () => {
  let database: DatabaseTestingModule;
  let lemmas: DictionaryLemmasService;
  let service: DictionaryLevelsService;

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
    levels: string[],
    {
      filtering,
      path = [],
    }: { filtering: object | undefined; path?: string[] },
  ): Promise<{ level: GraphQLData<LevelPage>; total: number }> {
    const input = query({
      grouping: { levels },
      path,
      ...(filtering && { filtering: { root: filtering } }),
    });
    const [level, page] = await Promise.all([
      service.level(input),
      lemmas.lemmas(input),
    ]);

    return { level, total: page.pageInfo.total };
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
      CatalogService,
      DictionaryFilterSqlService,
      DictionaryRequestsService,
      FormsService,
      GraphqlServerService,
      InflectionsService,
      LexemeDetailsService,
      LexemesService,
      MacronsService,
      SearchMatchingService,
      {
        provide: LexemeQueriesService,
        useValue: createMock<LexemeQueriesService>(),
      },
      {
        provide: getRepositoryToken(Lexeme),
        useValue: database.repository(Lexeme),
      },
    ];
    ({ instance: service } = await buildTestingModule(DictionaryLevelsService, {
      providers,
    }));
    ({ instance: lemmas } = await buildTestingModule(DictionaryLemmasService, {
      providers: [
        ...providers,
        DictionaryRankingService,
        DictionarySelectionService,
      ],
    }));
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  describe.each(SEARCHES)("with %s", (_, filtering) => {
    it.each(GROUP_ATTRIBUTES)(
      "counts the lemmas of each %s heading, and no other",
      async (attribute) => {
        const { level, total } = await read([attribute], { filtering });

        expect(total).toBeGreaterThan(0);
        expect(level.pageInfo.total).toBe(level.headings.length);
        expect(level.headings.reduce((sum, { count }) => sum + count, 0)).toBe(
          total,
        );
        for (const { count, filter } of level.headings) {
          await expect(
            read([attribute], { filtering, path: [filter] }),
          ).resolves.toMatchObject({ total: count });
        }
      },
    );

    it("counts the lemmas at every path of three nested levels", async () => {
      const levels = ["part-of-speech", "declension", "gender"];

      /** Checks a path and every path under it, returning how many. */
      async function walk(path: string[], count: number): Promise<number> {
        const { level, total } = await read(levels, { filtering, path });
        const sum = level.headings.reduce(
          (running, heading) => running + heading.count,
          0,
        );
        const isDeepest = path.length === levels.length;

        expect({ path, sum, total }).toStrictEqual({
          path,
          sum: isDeepest ? 0 : count,
          total: count,
        });
        const counted = await Promise.all(
          level.headings.map(async (heading) =>
            walk([...path, heading.filter], heading.count),
          ),
        );

        return counted.reduce((running, paths) => running + paths, 1);
      }

      const { total } = await read(levels, { filtering });

      await expect(walk([], total)).resolves.toBeGreaterThan(5);
    });
  });

  it("names the headings in the catalog's order, None last", async () => {
    await expect(
      service.level(query({ grouping: { levels: ["gender"] } })),
    ).resolves.toStrictEqual({
      headings: [
        ["masculine", "Masculine", 1],
        ["feminine", "Feminine", 2],
        ["neuter", "Neuter", 1],
        ["none", "None", 5],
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
      service.level(query({ grouping: { levels: ["declension"] } })),
    ).resolves.toMatchObject({
      headings: [
        { filter: "declension/first" },
        { filter: "declension/second" },
        { filter: "declension/third" },
        {
          filter: "declension/first-second",
          note: "Adjectives such as bonus, bona, bonum",
        },
        { filter: "declension/none" },
      ],
    });
  });

  it("counts a lemma with no inflection or letter under None", async () => {
    await expect(
      service
        .level(
          query({
            grouping: { levels: ["part-of-speech", "first-letter"] },
            path: ["part-of-speech/numeral"],
          }),
        )
        .then(counts),
    ).resolves.toStrictEqual(["first-letter/none 1"]);
    await expect(
      service
        .level(
          query({
            grouping: { levels: ["part-of-speech", "conjugation"] },
            path: ["part-of-speech/numeral"],
          }),
        )
        .then(counts),
    ).resolves.toStrictEqual(["conjugation/none 1"]);
  });

  it("leaves a soft-deleted lemma out of every count", async () => {
    await expect(
      service
        .level(
          query({
            filtering: { root: where("translation", IS, "love") },
            grouping: { levels: ["gender"] },
          }),
        )
        .then(counts),
    ).resolves.toStrictEqual(["gender/masculine 1"]);
  });

  it("joins inflections and ranks once however often they group", async () => {
    await expect(
      service
        .level(
          query({
            grouping: { levels: ["gender", "declension"] },
            path: ["gender/feminine"],
          }),
        )
        .then(counts),
    ).resolves.toStrictEqual(["declension/first 2"]);
    await expect(
      service
        .level(
          query({
            grouping: { levels: ["frequency", "frequency"] },
            path: ["frequency/top-100"],
          }),
        )
        .then(counts),
    ).resolves.toStrictEqual(["frequency/top-100 4"]);
  });

  it("keeps only the chosen headings of a level", async () => {
    const grouping = {
      filters: ["gender/none", "gender/neuter"],
      levels: ["gender", "declension"],
    };

    await expect(
      service.level(query({ grouping })).then(counts),
    ).resolves.toStrictEqual(["gender/neuter 1", "gender/none 5"]);
    await expect(
      service.level(query({ grouping, path: ["gender/neuter"] })).then(counts),
    ).resolves.toStrictEqual(["declension/second 1"]);
    // A chosen None alone is one empty value.
    await expect(
      service
        .level(
          query({
            grouping: { filters: ["gender/none"], levels: ["gender"] },
          }),
        )
        .then(counts),
    ).resolves.toStrictEqual(["gender/none 5"]);
  });

  it.each([
    [
      "ascending",
      ["gender/masculine 1", "gender/neuter 1", "gender/feminine 2"],
    ],
    [
      "descending",
      ["gender/none 5", "gender/feminine 2", "gender/masculine 1"],
    ],
  ])("sorts by count %s, ties in the catalog's order", async (order, first) => {
    const found = await service.level(
      query({
        grouping: { levels: ["gender"] },
        sorting: { levels: [{ field: "count", order }] },
      }),
    );

    expect(counts(found).slice(0, 3)).toStrictEqual(first);
    expect(found.headings).toHaveLength(4);
  });

  it.each([
    [1, ["gender/masculine 1", "gender/feminine 2", "gender/neuter 1"]],
    [2, ["gender/none 5"]],
    [3, []],
    [30_000_000, []],
  ])("pages the headings, page %i", async (page, headings) => {
    const found = await service.level(
      query({
        grouping: { levels: ["gender"] },
        pagination: { page, size: 3 },
      }),
    );

    expect(counts(found)).toStrictEqual(headings);
    expect(found.pageInfo).toStrictEqual({ page, size: 3, total: 4 });
  });

  it.each([where("forms", IS, "amorem"), where("text", CONTAINS, "puell")])(
    "groups the lemmas a condition does not match, %o",
    async (condition) => {
      const { level, total } = await read(["part-of-speech"], {
        filtering: { not: condition },
      });

      expect(total).toBe(8);
      expect(level.headings.reduce((sum, { count }) => sum + count, 0)).toBe(8);
    },
  );

  it.each([
    ["no grouping", {}],
    ["no levels", { grouping: { levels: [] } }],
    [
      "a path as deep as the levels",
      { grouping: { levels: ["gender"] }, path: ["gender/none"] },
    ],
  ])("has no next level with %s", async (_, input) => {
    await expect(service.level(query(input))).resolves.toStrictEqual({
      headings: [],
      pageInfo: { page: 1, size: 100, total: 0 },
    });
  });

  it.each([
    [
      "an unknown level",
      { grouping: { levels: ["color"] } },
      "No group or filter is named color.",
      "NOT_FOUND",
    ],
    [
      "an unknown chosen heading",
      { grouping: { filters: ["gender/red"], levels: ["gender"] } },
      "No group or filter is named gender/red.",
      "NOT_FOUND",
    ],
    [
      "an unknown heading on the path",
      { grouping: { levels: ["gender"] }, path: ["gender/red"] },
      "No group or filter is named gender/red.",
      "NOT_FOUND",
    ],
    [
      "a path deeper than the levels",
      { grouping: { levels: [] }, path: ["gender/none"] },
      "A path cannot be deeper than the grouping levels.",
      "BAD_USER_INPUT",
    ],
    [
      "a path entry of another level",
      {
        grouping: { levels: ["gender", "declension"] },
        path: ["declension/first"],
      },
      "A path's headings must belong to the grouping levels, in order.",
      "BAD_USER_INPUT",
    ],
    [
      "several count sorts",
      {
        sorting: {
          levels: [
            { field: "count", order: "ascending" },
            { field: "count", order: "descending" },
          ],
        },
      },
      "A sorting takes at most one count level.",
      "BAD_USER_INPUT",
    ],
  ])("refuses %s", async (_, input, message, code) => {
    await expect(service.level(query(input))).rejects.toMatchObject({
      extensions: { code },
      message,
    });
  });
});
