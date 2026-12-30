/* cspell:words Fasti fasti Atzert Desiderius encomium merkel moria naso officiis oratio ovidius Ovidius Roterodamus teubner Teubner Tullius apologia apuleius metamorph ĀPULEIUS */

import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { ConditionOperator, QueryRootsService } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import { Author, Text } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";
import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
  QuerySqlBinder,
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalytical,
  startLexicoDatabaseTestingModule,
} from "../../../../../../../../../testing/database";
import { seedLibraryTexts } from "../../../../../../../../../testing/literature/library-texts";
import { QueryErrorsService } from "../../../../../../../queries/modules/query-errors/query-errors.service";
import { QueryFiltersService } from "../../../../../../../queries/modules/query-filters/query-filters.service";
import { LiteratureMappingService } from "../../../../../literature-mapping/literature-mapping.service";
import { LibraryService } from "../../../../library.service";
import { LibraryAttributesService } from "../../../library-attributes/library-attributes.service";
import { LibraryQueryService } from "../../../library-query/library-query.service";
import {
  andClauses,
  authorFilterClause,
  textScopeClause,
} from "../../../library-query/library.functions";
import { LibraryMatchingService } from "../../../library-texts/modules/library-matching/library-matching.service";

import { LibraryMapService } from "./library-map.service";

import type { QueryFiltering } from "../../../../../../../queries/queries.types";
import type { LibraryFilters } from "../../../library-query/library-query.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

type Node = QueryFiltering["root"];

const { ANY, AT_LEAST, AT_MOST, BETWEEN, CONTAINS, IS, STARTS_WITH } =
  ConditionOperator;

/** A condition node. */
const where = (
  field: string,
  operator: ConditionOperator,
  ...values: string[]
): Node => ({
  condition: { field, operator, values },
});

/** What the search box sends. */
const search = (text: string): Node => where("about-any-field", CONTAINS, text);

const OPEN_YEARS = "apuleius/apologia";
const CICERO = ["cicero/de-officiis", "cicero/oratio"];
const LATEST = "erasmus/moria";
const BOOKS = ["ovid/metamorphoses/10", "ovid/metamorphoses/2"];
const OVID = ["ovid/fasti", ...BOOKS];

/** The nth inscriptions' slugs. */
const inscriptions = (...numbers: number[]): string[] =>
  numbers.map((number) => `hands/regions/${String(number)}`);
const HANDS = inscriptions(1, 2, 3, 4);

/** A request of today's library, the new filter, and both's texts. */
const CASES: [
  name: string,
  today: { filters?: LibraryFilters; search?: string },
  root: Node,
  expected: string[],
][] = [
  [
    "an era of two words",
    { filters: { eras: ["Neo-Latin"] } },
    where("era", IS, "neo-latin"),
    [LATEST],
  ],
  [
    "either of two eras",
    { filters: { eras: ["Classical", "Imperial"] } },
    where("era", IS, "classical", "imperial"),
    [OPEN_YEARS, ...CICERO, ...OVID],
  ],
  [
    "author years from BCE to CE",
    { filters: { authorYears: { max: 10, min: -50 } } },
    where("author-years", BETWEEN, "-50", "10"),
    [...CICERO, ...OVID],
  ],
  [
    "author years from a year on, but not an author with no last year",
    { filters: { authorYears: { min: 0 } } },
    where("author-years", BETWEEN, "0", ""),
    [LATEST, ...OVID],
  ],
  [
    "author years up to a year, but not an author with no last year",
    { filters: { authorYears: { max: 200 } } },
    where("author-years", BETWEEN, "", "200"),
    [...CICERO, ...OVID],
  ],
  [
    "author years that only touch the range",
    { filters: { authorYears: { max: 1466, min: 17 } } },
    where("author-years", BETWEEN, "17", "1466"),
    [LATEST, ...OVID],
  ],
  [
    "a province",
    { filters: { provinces: ["Roma"] } },
    where("province", IS, "roma"),
    inscriptions(1, 2),
  ],
  [
    "either of two inscription types",
    { filters: { inscriptionTypes: ["altar", "tombstone"] } },
    where("inscription-type", IS, "altar", "tombstone"),
    inscriptions(1, 2, 3),
  ],
  [
    "a material written with a slash",
    { filters: { materials: ["marble / limestone"] } },
    where("material", IS, "marble-limestone"),
    inscriptions(4),
  ],
  [
    "province is Roma and material is marble",
    { filters: { materials: ["marble"], provinces: ["Roma"] } },
    {
      and: [where("province", IS, "roma"), where("material", IS, "marble")],
    },
    inscriptions(1),
  ],
  [
    "inscription years from BCE to CE",
    { filters: { inscriptionYears: { max: 40, min: -10 } } },
    where("inscription-years", BETWEEN, "-10", "40"),
    inscriptions(1, 2),
  ],
  [
    "inscription years from a year on, but not one with no last year",
    { filters: { inscriptionYears: { min: 45 } } },
    where("inscription-years", BETWEEN, "45", ""),
    inscriptions(2, 3),
  ],
  [
    "inscription years up to a year",
    { filters: { inscriptionYears: { max: 55 } } },
    where("inscription-years", BETWEEN, "", "55"),
    inscriptions(1, 2),
  ],
  [
    "line counts, both ends included",
    { filters: { lineCount: { max: 20, min: 5 } } },
    where("line-count", BETWEEN, "5", "20"),
    [...inscriptions(2), ...BOOKS],
  ],
  [
    "a first print year",
    { filters: { printYears: { min: 1908 } } },
    where("print-year", AT_LEAST, "1908"),
    CICERO,
  ],
  [
    "a most word count",
    { filters: { wordCount: { max: 100 } } },
    where("word-count", AT_MOST, "100"),
    [...inscriptions(1, 2), "ovid/metamorphoses/2"],
  ],
  [
    "a search with a filter",
    { filters: { wordCount: { min: 500 } }, search: "ovid" },
    { and: [search("ovid"), where("word-count", AT_LEAST, "500")] },
    ["ovid/fasti", "ovid/metamorphoses/10"],
  ],
  ["an author's name", { search: "OVID" }, search("OVID"), OVID],
  ["an author's full name", { search: "naso" }, search("naso"), OVID],
  ["a title", { search: "encomium" }, search("encomium"), [LATEST]],
  [
    "an edition",
    { search: "teubner" },
    search("teubner"),
    ["cicero/de-officiis", "ovid/fasti"],
  ],
  ["editors", { search: "r. merkel" }, search("r. merkel"), ["ovid/fasti"]],
  [
    "a province and a title",
    { search: "dacia" },
    search("dacia"),
    ["cicero/oratio", ...inscriptions(3)],
  ],
  ["a find spot", { search: "via app" }, search("via app"), inscriptions(1)],
  [
    "an inscription type",
    { search: "altar" },
    search("altar"),
    inscriptions(2),
  ],
  ["a material", { search: "marble" }, search("marble"), inscriptions(1, 3, 4)],
  [
    "a collection",
    { search: "latin library" },
    search("latin library"),
    [LATEST, "ovid/fasti"],
  ],
  [
    "a text between blanks",
    { search: "  fasti " },
    search("  fasti "),
    ["ovid/fasti"],
  ],
  ["words of two fields", { search: "roma marble" }, search("roma marble"), []],
  [
    "words in another order",
    { search: "naso ovidius" },
    search("naso ovidius"),
    [],
  ],
  [
    "a percent sign as itself",
    { search: "%" },
    search("%"),
    ["cicero/de-officiis"],
  ],
  ["an underscore as itself", { search: "t_e" }, search("t_e"), ["ovid/fasti"]],
  ["a backslash as itself", { search: "\\" }, search("\\"), []],
  ["a quote as itself", { search: "' or 1=1" }, search("' or 1=1"), []],
  [
    "an accent in any case",
    { search: "ĀPULEIUS" },
    search("ĀPULEIUS"),
    [OPEN_YEARS],
  ],
  ["an accent left out", { search: "apuleius" }, search("apuleius"), []],
];

/** Each category: texts without it, a value, and texts of others. */
const CATEGORIES: readonly [
  slug: string,
  none: readonly string[],
  excepted: string,
  rest: readonly string[],
][] = [
  ["author", [], "cicero", [OPEN_YEARS, ...HANDS, LATEST, ...OVID]],
  [
    "work",
    [],
    "ovid-metamorphoses",
    [OPEN_YEARS, ...CICERO, ...HANDS, LATEST, "ovid/fasti"],
  ],
  [
    "collection",
    [OPEN_YEARS, ...BOOKS],
    "edcs",
    [...CICERO, LATEST, "ovid/fasti"],
  ],
  ["era", HANDS, "imperial", [...CICERO, LATEST]],
  [
    "inscription-type",
    [OPEN_YEARS, ...CICERO, ...inscriptions(4), LATEST, ...OVID],
    "altar",
    inscriptions(1, 3),
  ],
  [
    "material",
    [OPEN_YEARS, ...CICERO, LATEST, ...OVID],
    "marble",
    inscriptions(2, 4),
  ],
  [
    "province",
    [OPEN_YEARS, ...CICERO, ...inscriptions(4), LATEST, ...OVID],
    "roma",
    inscriptions(3),
  ],
];

/** Runs the map's SQL on the copies of a small library. */
describe("library map integration suite", () => {
  let database: DatabaseTestingModule;
  let ingest: AnalyticalIngestService;
  let attributes: LibraryAttributesService;
  let filters: QueryFiltersService;
  let querySqlFiltering: QuerySqlFilteringService;
  let facets: QuerySqlGroupingService;
  let pages: QuerySqlPaginationService;
  let mapping: LibraryMapService;
  let library: LibraryService;
  let requests: LibraryQueryService;

  beforeAll(async () => {
    database = await startLexicoDatabaseTestingModule([Author, Text]);
    await seedLibraryTexts(database);
    await ingestAnalytical(database);

    const { module } = await buildTestingModule(LibraryMapService, {
      providers: [
        AnalyticalAnswersService,
        AnalyticalIngestService,
        LibraryAttributesService,
        LibraryMatchingService,
        LibraryQueryService,
        LibraryService,
        {
          provide: LiteratureMappingService,
          useValue: createMock<LiteratureMappingService>(),
        },
        QueryErrorsService,
        QueryFiltersService,
        QueryRootsService,
        QuerySqlEntityService,
        QuerySqlFilteringService,
        QuerySqlGroupingService,
        QuerySqlPaginationService,
        QuerySqlPropertiesService,
        QuerySqlSelectingService,
        QuerySqlSortingService,
        { provide: LoggerService, useValue: createMock<LoggerService>() },
        {
          provide: getRepositoryToken(Author),
          useValue: database.repository(Author),
        },
        {
          provide: getRepositoryToken(Text),
          useValue: database.repository(Text),
        },
      ],
    });
    ingest = module.get(AnalyticalIngestService);
    attributes = module.get(LibraryAttributesService);
    filters = module.get(QueryFiltersService);
    querySqlFiltering = module.get(QuerySqlFilteringService);
    facets = module.get(QuerySqlGroupingService);
    pages = module.get(QuerySqlPaginationService);
    mapping = module.get(LibraryMapService);
    library = module.get(LibraryService);
    requests = module.get(LibraryQueryService);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  /** The slugs of the texts a filter keeps, once checked as a request is. */
  async function find(root: Node): Promise<string[]> {
    const { attributes: rows } = await attributes.findAll();
    const { map } = mapping;
    const binder = new QuerySqlBinder();
    const condition = await querySqlFiltering.compileFilter(
      filters.read({ root }, rows),
      map,
      binder,
    );
    const found = await ingest.query<{ slug: string }>(
      database.dataSource,
      {
        sort: ["texts.slug"],
        sql: `select texts.slug from ${map.items.from}${binder.joins(map.items.id)} where ${condition}`,
      },
      binder.parameters,
    );

    return found.map(({ slug }) => slug).toSorted();
  }

  /** The readable texts today's library keeps, and the works it lists. */
  async function findToday(request: {
    filters?: LibraryFilters;
    search?: string;
  }): Promise<{ texts: string[]; works: string[] }> {
    const query = requests.parseLibraryArguments({ ...request, pageSize: 100 });
    const { pattern } = requests.searchPatternsOf(query.search);
    const scope = andClauses([
      authorFilterClause(query.filters),
      textScopeClause("text", pattern, query.filters),
    ]);
    const texts = await database
      .repository(Text)
      .createQueryBuilder("text")
      .innerJoin("text.author", "author")
      .where("text.type <> 'book'")
      .andWhere(scope.sql, scope.parameters)
      .getMany();
    const { authors } = await library.listLibraryPage(query);

    return {
      texts: texts.map(({ slug }) => slug).toSorted(),
      works: authors
        .flatMap(({ works }) => works.map(({ text }) => text.slug))
        .toSorted(),
    };
  }

  /** The topmost texts of some texts. */
  const worksOf = (slugs: readonly string[]): string[] =>
    [
      ...new Set(slugs.map((slug) => slug.split("/").slice(0, 2).join("/"))),
    ].toSorted();

  /** A facet's headings as `slug|count`, then each property. */
  async function readFacet(
    field: string,
    query: Partial<Parameters<QuerySqlGroupingService["compileFacet"]>[0]> = {},
  ): Promise<unknown[][]> {
    const binder = new QuerySqlBinder();
    const statement = await facets.compileFacet(
      { field, page: { limit: 50, offset: 0 }, ...query },
      mapping.map,
      binder,
    );
    const rows = await ingest.query(
      database.dataSource,
      statement,
      binder.parameters,
    );

    return rows.map((row) => [
      row["slug"],
      row["count"],
      ...(query.properties ?? []).map((slug) => row[slug]),
    ]);
  }

  /** The texts' slugs in a sort's order. */
  async function readSorted(
    field: string,
    order: "ascending" | "descending" = "ascending",
    filter?: Node,
  ): Promise<unknown[]> {
    const binder = new QuerySqlBinder();
    const statement = await pages.compilePage(
      {
        columns: { slug: () => "texts.slug" },
        filter,
        page: { limit: 50, offset: 0 },
        sorting: [{ field, order }],
      },
      mapping.map,
      binder,
    );
    const rows = await ingest.query(
      database.dataSource,
      statement,
      binder.parameters,
    );

    return rows.map((row) => row["slug"]);
  }

  it.each(CASES)(
    "finds the same texts as today by %s",
    async (_name, today, root, expected) => {
      expect.hasAssertions();

      const before = await findToday(today);
      const found = await find(root);

      expect(found).toStrictEqual(expected.toSorted());
      expect(before.texts).toStrictEqual(found);
      expect(before.works).toStrictEqual(worksOf(found));
    },
  );

  it("finds the texts of a work today's search finds by its title", async () => {
    expect.hasAssertions();

    // Today lists the work, which holds the books but is none itself.
    await expect(findToday({ search: "metamorph" })).resolves.toStrictEqual({
      texts: [],
      works: ["ovid/metamorphoses"],
    });
    await expect(find(search("metamorph"))).resolves.toStrictEqual(BOOKS);
  });

  it("finds more than today on purpose: a work's title beside a filter its text meets", async () => {
    expect.hasAssertions();

    // Today asks one text for both, and only the work has the title.
    await expect(
      findToday({ filters: { wordCount: { min: 500 } }, search: "metamorph" }),
    ).resolves.toStrictEqual({ texts: [], works: [] });
    await expect(
      find({
        and: [search("metamorph"), where("word-count", AT_LEAST, "500")],
      }),
    ).resolves.toStrictEqual(["ovid/metamorphoses/10"]);
  });

  it("has a case for every category attribute", async () => {
    expect.hasAssertions();

    const { attributes: rows } = await attributes.findAll();
    const categories = rows.filter(
      ({ isFilterable, valueType }) =>
        isFilterable && valueType === AttributeValueType.CATEGORY,
    );

    expect(categories.map(({ slug }) => slug).toSorted()).toStrictEqual(
      CATEGORIES.map(([slug]) => slug).toSorted(),
    );
  });

  it.each(CATEGORIES)(
    "finds the texts with no %s, and with any but one",
    async (slug, none, excepted, rest) => {
      expect.hasAssertions();

      await expect(find(where(slug, IS, "other"))).resolves.toStrictEqual(
        none.toSorted(),
      );
      await expect(find(where(slug, ANY, excepted))).resolves.toStrictEqual(
        rest.toSorted(),
      );
    },
  );

  it.each<[string, Node, string[]]>([
    [
      "no province, or Dacia",
      where("province", IS, "other", "dacia"),
      [OPEN_YEARS, ...CICERO, ...inscriptions(3, 4), LATEST, ...OVID],
    ],
    ["any province", where("province", ANY), inscriptions(1, 2, 3)],
    [
      "a province that is not Roma, or none",
      { and: [{ not: where("province", IS, "roma") }, search("edcs")] },
      inscriptions(3, 4),
    ],
    ["an author", where("author", IS, "cicero"), CICERO],
    ["a work", where("work", IS, "ovid-metamorphoses"), BOOKS],
    [
      "a collection",
      where("collection", IS, "the-latin-library"),
      [LATEST, "ovid/fasti"],
    ],
    [
      "a full name in any case",
      where("author-full-name", CONTAINS, "TULLIUS"),
      CICERO,
    ],
    ["a title's start", where("title", STARTS_WITH, "liber"), BOOKS],
    ["a title", where("title", IS, "Fasti"), ["ovid/fasti"]],
    [
      "any edition",
      where("edition", ANY),
      ["cicero/de-officiis", "ovid/fasti"],
    ],
    ["editors", where("editors", CONTAINS, "atz"), ["cicero/de-officiis"]],
    ["a find spot", where("find-spot", CONTAINS, "appia"), inscriptions(1)],
    [
      "recognised words",
      where("recognised-word-count", IS, "290"),
      ["cicero/de-officiis"],
    ],
    [
      "any author years, even one",
      where("author-years", ANY),
      [OPEN_YEARS, ...CICERO, LATEST, ...OVID],
    ],
    [
      "no inscription years",
      { not: where("inscription-years", ANY) },
      [OPEN_YEARS, ...CICERO, LATEST, ...OVID],
    ],
  ])("finds texts by %s", async (_name, root, expected) => {
    expect.hasAssertions();

    await expect(find(root)).resolves.toStrictEqual(expected.toSorted());
  });

  it("heads texts by author in name order, with the author's facts", async () => {
    expect.hasAssertions();

    const properties = ["author-full-name", "era", "author-years"];

    await expect(readFacet("author", { properties })).resolves.toStrictEqual([
      ["cicero", 2, ["Marcus Tullius Cicero"], ["classical"], ["-106", "-43"]],
      [
        "erasmus",
        1,
        ["Desiderius Erasmus Roterodamus"],
        ["neo-latin"],
        ["1466", "1536"],
      ],
      ["ovid", 3, ["Publius Ovidius Naso"], ["imperial"], ["-43", "17"]],
      ["hands", 4, [], [], []],
      ["apuleius", 1, [], ["imperial"], ["124", ""]],
    ]);
  });

  it("orders authors by their years, those without any last", async () => {
    expect.hasAssertions();

    const slugsOf = async (
      order: "ascending" | "descending",
      field = "author-years",
    ): Promise<unknown[]> => {
      const rows = await readFacet("author", { sorting: [{ field, order }] });

      return rows.map(([slug]) => slug);
    };

    await expect(slugsOf("ascending")).resolves.toStrictEqual([
      "cicero",
      "ovid",
      "apuleius",
      "erasmus",
      "hands",
    ]);
    await expect(slugsOf("descending")).resolves.toStrictEqual([
      "erasmus",
      "apuleius",
      "ovid",
      "cicero",
      "hands",
    ]);
    await expect(slugsOf("ascending", "era")).resolves.toStrictEqual([
      "cicero",
      "ovid",
      "apuleius",
      "erasmus",
      "hands",
    ]);
  });

  it("heads texts by era from the first to the last, then none", async () => {
    expect.hasAssertions();

    await expect(readFacet("era")).resolves.toStrictEqual([
      ["classical", 2],
      ["imperial", 4],
      ["neo-latin", 1],
      ["other", 4],
    ]);
  });

  it("heads texts by work in title order, with the work's author", async () => {
    expect.hasAssertions();

    const properties = ["author", "author-years"];

    await expect(
      readFacet("work", {
        paths: [[{ field: "author", value: "ovid" }]],
        properties,
      }),
    ).resolves.toStrictEqual([
      ["ovid-fasti", 1, ["ovid"], ["-43", "17"]],
      ["ovid-metamorphoses", 2, ["ovid"], ["-43", "17"]],
    ]);
  });

  it("counts the works of an era, and opens the heading of none", async () => {
    expect.hasAssertions();

    await expect(
      readFacet("material", { paths: [[{ field: "era", value: "other" }]] }),
    ).resolves.toStrictEqual([
      ["bronze", 1],
      ["marble", 2],
      ["marble-limestone", 1],
    ]);
    await expect(
      readFacet("work", { paths: [[{ field: "province", value: "other" }]] }),
    ).resolves.toHaveLength(7);
  });

  it("sorts titles by number, authors by name and years by both ends", async () => {
    expect.hasAssertions();

    await expect(
      readSorted("title", "ascending", where("author", IS, "ovid")),
    ).resolves.toStrictEqual([
      "ovid/fasti",
      "ovid/metamorphoses/2",
      "ovid/metamorphoses/10",
    ]);
    await expect(readSorted("author", "descending")).resolves.toStrictEqual([
      OPEN_YEARS,
      ...inscriptions(1, 2, 3, 4),
      "ovid/fasti",
      "ovid/metamorphoses/2",
      "ovid/metamorphoses/10",
      LATEST,
      ...CICERO,
    ]);
    await expect(
      readSorted("inscription-years", "descending", search("edcs")),
    ).resolves.toStrictEqual(inscriptions(3, 4, 2, 1));

    const byAuthorYears = await readSorted("author-years");

    expect(byAuthorYears.slice(0, 3)).toStrictEqual([
      "cicero/de-officiis",
      "cicero/oratio",
      "ovid/fasti",
    ]);
    expect(byAuthorYears.slice(-4)).toStrictEqual(inscriptions(1, 2, 3, 4));
  });

  it("sorts and shows every attribute the catalog says it may", async () => {
    expect.hasAssertions();

    const { attributes: rows } = await attributes.findAll();
    const sortable = rows.filter(({ isSortable }) => isSortable);
    const shown = rows.filter(
      ({ isSelectable, slug }) => isSelectable || slug === "title",
    );

    expect(sortable).toHaveLength(12);
    for (const { slug } of sortable) {
      await expect(readSorted(slug)).resolves.toHaveLength(11);
    }

    const properties = shown
      .filter(({ slug }) => mapping.map.read(slug)?.kind === "property")
      .map(({ slug }) => slug);
    const terms = shown.flatMap(({ slug }) =>
      mapping
        .termsOf(slug)
        .map((term, at) => [`${slug}_${String(at)}`, (): string => term]),
    );
    const binder = new QuerySqlBinder();
    const statement = await pages.compilePage(
      {
        columns: Object.fromEntries(terms) as Record<string, () => string>,
        filter: where("title", IS, "EDCS-1"),
        page: { limit: 1, offset: 0 },
        properties,
      },
      mapping.map,
      binder,
    );
    const [row] = await ingest.query(
      database.dataSource,
      statement,
      binder.parameters,
    );

    expect(properties).toStrictEqual(["author-full-name", "author-years"]);
    expect(row).toMatchObject({
      author_0: "hands",
      collection_0: "edcs",
      "find-spot_0": "Via Appia",
      "inscription-type_0": "tombstone",
      "inscription-years_0": "-20",
      "inscription-years_1": "30",
      "line-count_0": "3",
      material_0: "marble",
      province_0: "roma",
      title_0: "EDCS-1",
      "word-count_0": "10",
      work_0: "hands-regions",
    });
  });

  it("refuses words for a number", async () => {
    expect.hasAssertions();

    await expect(find(where("print-year", IS, "MCM"))).rejects.toMatchObject({
      extensions: { code: "BAD_USER_INPUT" },
    });
    await expect(
      find(where("author-years", BETWEEN, "2020-01-01", "")),
    ).rejects.toMatchObject({
      extensions: { code: "BAD_USER_INPUT" },
    });
  });
});
