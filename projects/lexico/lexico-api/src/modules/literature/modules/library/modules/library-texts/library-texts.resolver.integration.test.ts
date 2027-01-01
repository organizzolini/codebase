/* cspell:words Atzert Desiderius Encomium Fasti fasti Liber metamorph moria Moriae Naso naso Officiis officiis oratio Ovidius Publius Roterodamus teubner Teubner Tullius apologia apuleius */

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import {
  type SeededApplication,
  startSeededApplication,
} from "../../../../../../../testing/applications/seeded-application";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalytical,
} from "../../../../../../../testing/database";
import { seedLibraryTexts } from "../../../../../../../testing/literature/library-texts";

const TEXTS_PAGE = `{
  pageInfo { page size total }
  texts {
    matches { end field start }
    properties { slug values }
    slug
    title
  }
}`;

const LIBRARY_TEXTS = `query($query: QueryInput!) {
  libraryTexts(query: $query) ${TEXTS_PAGE}
}`;

const LIBRARY_TEXTS_BY_PATH = `query($query: QueryInput!, $paths: [[String!]!]!) {
  libraryTextsByPath(query: $query, paths: $paths) ${TEXTS_PAGE}
}`;

const matchesSchema = z.array(
  z.object({ end: z.number(), field: z.string(), start: z.number() }),
);

const pageSchema = z.object({
  pageInfo: z.object({ page: z.number(), size: z.number(), total: z.number() }),
  texts: z.array(
    z.object({
      matches: matchesSchema,
      properties: z.array(
        z.object({ slug: z.string(), values: z.array(z.string()) }),
      ),
      slug: z.string(),
      title: z.string(),
    }),
  ),
});

const answerSchema = z.object({
  data: z
    .object({
      libraryTexts: z.optional(pageSchema),
      libraryTextsByPath: z.optional(z.array(pageSchema)),
    })
    .nullish(),
  errors: z
    .array(
      z.object({
        extensions: z.object({ code: z.string() }),
        message: z.string(),
      }),
    )
    .optional(),
});

type Page = z.infer<typeof pageSchema>;

/** A texts request, its page apart. */
interface Request {
  readonly facets?: readonly string[];
  readonly filter?: unknown;
  readonly page?: number;
  readonly path?: readonly string[];
  /** Several paths, answered at once. */
  readonly paths?: readonly (readonly string[])[];
  readonly select?: readonly string[];
  readonly size?: number;
  /** Fields to sort by, `-` before a descending one. */
  readonly sorts?: readonly string[];
}

/** A condition node. */
const where = (
  field: string,
  operator: string,
  ...values: string[]
): object => ({ condition: { field, operator, values } });

/** What the search box sends. */
const search = (text: string): object =>
  where("about-any-field", "CONTAINS", text);

const slugsOf = ({ texts }: Page): string[] => texts.map(({ slug }) => slug);

const CICERO = ["cicero/de-officiis", "cicero/oratio"];
const HANDS = [1, 2, 3, 4].map((number) => `hands/regions/${String(number)}`);
const BOOKS = ["ovid/metamorphoses/2", "ovid/metamorphoses/10"];

/** Every text by its title. */
const TITLES = [
  "apuleius/apologia",
  "cicero/de-officiis",
  ...HANDS,
  "ovid/fasti",
  ...BOOKS,
  "erasmus/moria",
  "cicero/oratio",
];

/** A span marked in a field. */
const span = (
  field: string,
  start: number,
  end: number,
): Page["texts"][0]["matches"][0] => ({ end, field, start });

/** Ovid's names, as a search for "ovid" marks them. */
const OVID_NAMES = [span("author", 0, 4), span("author-full-name", 8, 12)];

/** Each filter or search, its texts, and the spans marked in each. */
const CASES: [
  name: string,
  filter: object,
  texts: string[],
  matches?: Page["texts"][0]["matches"][],
][] = [
  ["era", where("era", "IS", "neo-latin"), ["erasmus/moria"]],
  [
    "author years",
    where("author-years", "BETWEEN", "-50", "10"),
    ["cicero/de-officiis", "ovid/fasti", ...BOOKS, "cicero/oratio"],
  ],
  [
    "province and material",
    {
      and: [where("province", "IS", "roma"), where("material", "IS", "marble")],
    },
    HANDS.slice(0, 1),
  ],
  [
    "inscription type",
    where("inscription-type", "IS", "altar"),
    HANDS.slice(1, 2),
  ],
  [
    "inscription years",
    where("inscription-years", "BETWEEN", "45", ""),
    HANDS.slice(1, 3),
  ],
  ["print years", where("print-year", "AT_LEAST", "1908"), CICERO],
  [
    "line count",
    where("line-count", "BETWEEN", "5", "20"),
    [...HANDS.slice(1, 2), ...BOOKS],
  ],
  [
    "word count, with a search for an author",
    { and: [search("ovid"), where("word-count", "AT_LEAST", "500")] },
    ["ovid/fasti", "ovid/metamorphoses/10"],
    [OVID_NAMES, OVID_NAMES],
  ],
  [
    "a search for a full name",
    search("naso"),
    ["ovid/fasti", ...BOOKS],
    [1, 2, 3].map(() => [span("author-full-name", 16, 20)]),
  ],
  [
    "a search for an edition",
    search(" Teubner "),
    ["cicero/de-officiis", "ovid/fasti"],
    [[span("edition", 5, 12)], [span("edition", 0, 7)]],
  ],
  [
    "a search for a title and a province",
    search("dacia"),
    [...HANDS.slice(2, 3), "cicero/oratio"],
    [[span("province", 0, 5)], [span("title", 10, 15), span("work", 10, 15)]],
  ],
  [
    "a search for a find spot",
    search("via app"),
    HANDS.slice(0, 1),
    [[span("find-spot", 0, 7)]],
  ],
  [
    "a search for a material",
    search("marble"),
    [HANDS[0] ?? "", ...HANDS.slice(2)],
    [1, 2, 3].map(() => [span("material", 0, 6)]),
  ],
  ["a search for nothing there", search("%_"), []],
];

/** Asks the served API for texts of a small library. */
describe("libraryTexts", { timeout: 60_000 }, () => {
  let application: SeededApplication;

  beforeAll(async () => {
    application = await startSeededApplication(seedLibraryTexts);
    await ingestAnalytical(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  });

  /** What the API answers, refusals included. */
  async function ask({
    facets = [],
    filter,
    page = 1,
    path,
    paths,
    select,
    size = 50,
    sorts,
  }: Request): Promise<z.infer<typeof answerSchema>> {
    return answerSchema.parse(
      await application.execute(paths ? LIBRARY_TEXTS_BY_PATH : LIBRARY_TEXTS, {
        ...(paths && { paths }),
        query: {
          pagination: { page, size },
          ...(filter !== undefined && { filtering: { root: filter } }),
          ...(facets.length > 0 && { grouping: { facets } }),
          ...(path && { path }),
          ...(select && { selecting: { attributes: select } }),
          ...(sorts && {
            sorting: {
              facets: sorts.map((sort) => ({
                field: sort.replace(/^-/u, ""),
                order: sort.startsWith("-") ? "DESCENDING" : "ASCENDING",
              })),
            },
          }),
        },
      }),
    );
  }

  /** One page of texts. */
  async function read(request: Request): Promise<Page> {
    const { data, errors } = await ask(request);
    expect(errors).toBeUndefined();

    return pageSchema.parse(data?.libraryTexts);
  }

  it("shows everything known of a text, and the author's facts, when nothing is grouped", async () => {
    expect.hasAssertions();

    const { pageInfo, texts } = await read({});

    expect(pageInfo).toStrictEqual({ page: 1, size: 50, total: 11 });
    expect(texts[1]).toStrictEqual({
      matches: [],
      properties: [
        { slug: "author", values: ["cicero"] },
        { slug: "author-full-name", values: ["Marcus Tullius Cicero"] },
        { slug: "era", values: ["classical"] },
        { slug: "author-years", values: ["-106", "-43"] },
        { slug: "work", values: ["cicero-de-officiis"] },
        { slug: "collection", values: ["perseus"] },
        { slug: "edition", values: ["100% Teubner"] },
        { slug: "editors", values: ["C. Atzert"] },
        { slug: "print-year", values: ["1923"] },
        { slug: "province", values: [] },
        { slug: "inscription-type", values: [] },
        { slug: "material", values: [] },
        { slug: "find-spot", values: [] },
        { slug: "inscription-years", values: [] },
        { slug: "line-count", values: ["300"] },
        { slug: "word-count", values: ["300"] },
        { slug: "recognised-word-count", values: ["290"] },
      ],
      slug: "cicero/de-officiis",
      title: "De Officiis",
    });
    // Its last year is unknown.
    expect(
      texts
        .find(({ slug }) => slug === HANDS[3])
        ?.properties.find(({ slug }) => slug === "inscription-years"),
    ).toStrictEqual({ slug: "inscription-years", values: ["50", ""] });
  });

  it("leaves to the headings opened what they show", async () => {
    expect.hasAssertions();

    const select = ["author", "author-years", "era", "province", "work"];
    const shownOf = async (request: Request): Promise<string[]> => {
      const { texts } = await read({ ...request, select });

      return texts[0]?.properties.map(({ slug }) => slug) ?? [];
    };

    await expect(shownOf({})).resolves.toStrictEqual(select);
    await expect(
      shownOf({
        facets: ["author", "work"],
        path: ["author/ovid", "work/ovid-fasti"],
      }),
    ).resolves.toStrictEqual(["province"]);
    await expect(
      shownOf({ facets: ["era"], path: ["era/imperial"] }),
    ).resolves.toStrictEqual(["author", "author-years", "province", "work"]);
    // A province has no properties, so no heading shows it as one.
    await expect(
      shownOf({ facets: ["province"], path: ["province/roma"] }),
    ).resolves.toStrictEqual(select);
  });

  it("answers only what is selected", async () => {
    expect.hasAssertions();

    const { texts } = await read({ select: ["word-count", "author-years"] });

    expect(texts[0]?.properties).toStrictEqual([
      { slug: "word-count", values: ["700"] },
      { slug: "author-years", values: ["124", ""] },
    ]);

    const none = await read({ select: [] });

    expect(none.texts[0]).toStrictEqual({
      matches: [],
      properties: [],
      slug: "apuleius/apologia",
      title: "Apologia",
    });
  });

  it("orders titles by their numbers, in a work and out of it", async () => {
    expect.hasAssertions();

    await expect(read({}).then(slugsOf)).resolves.toStrictEqual(TITLES);
    await expect(
      read({
        facets: ["author", "work"],
        path: ["author/ovid", "work/ovid-metamorphoses"],
        // Orders of headings, which no text has.
        sorts: ["-count", "-total-words"],
      }).then(slugsOf),
    ).resolves.toStrictEqual(BOOKS);
    await expect(
      read({ filter: where("work", "IS", "ovid-metamorphoses") }).then(slugsOf),
    ).resolves.toStrictEqual(BOOKS);
  });

  it("orders ungrouped texts by their authors' years, those of none last", async () => {
    expect.hasAssertions();

    const OVID = ["ovid/fasti", ...BOOKS];

    await expect(
      read({ sorts: ["author-years"] }).then(slugsOf),
    ).resolves.toStrictEqual([
      ...CICERO,
      ...OVID,
      "apuleius/apologia",
      "erasmus/moria",
      ...HANDS,
    ]);
    await expect(
      read({ sorts: ["-author-years", "-title"] }).then(slugsOf),
    ).resolves.toStrictEqual([
      "erasmus/moria",
      "apuleius/apologia",
      ...OVID.toReversed(),
      ...CICERO.toReversed(),
      ...HANDS.toReversed(),
    ]);
  });

  it("pages every text once, though most tie", async () => {
    expect.hasAssertions();

    const pages: string[] = [];
    for (const page of [1, 2, 3, 4]) {
      pages.push(
        ...slugsOf(await read({ page, size: 3, sorts: ["collection"] })),
      );
    }

    expect(pages).toHaveLength(TITLES.length);
    expect(pages.toSorted()).toStrictEqual(TITLES.toSorted());
    await expect(read({ page: 5, size: 3 })).resolves.toStrictEqual({
      pageInfo: { page: 5, size: 3, total: 11 },
      texts: [],
    });
  });

  it.each(CASES)(
    "finds texts, and marks what a search finds, by %s",
    async (_name, filter, expected, matches) => {
      expect.hasAssertions();

      const page = await read({ filter });

      expect(slugsOf(page)).toStrictEqual(expected);
      expect(page.pageInfo.total).toBe(expected.length);
      expect(page.texts.map((text) => text.matches)).toStrictEqual(
        matches ?? expected.map(() => []),
      );
    },
  );

  it.each<[string, Request, string[][]]>([
    [
      "the books of several works",
      { facets: ["author", "work"] },
      [
        ["author/ovid", "work/ovid-metamorphoses"],
        ["author/hands", "work/hands-regions"],
        ["author/cicero", "work/cicero-oratio"],
      ],
    ],
    [
      "second pages, sorted by a property",
      { facets: ["era"], page: 2, size: 1, sorts: ["-author-years"] },
      [["era/classical"], ["era/imperial"], ["era/neo-latin"], ["era/other"]],
    ],
    [
      "what a search finds, one path holding nothing",
      { facets: ["collection"], filter: search("ovid") },
      [["collection/perseus"], ["collection/csel"]],
    ],
  ])("reads %s at once, as each path alone", async (_name, request, paths) => {
    expect.hasAssertions();

    const alone = await Promise.all(
      paths.map(async (path) => read({ ...request, path })),
    );
    const { data } = await ask({ ...request, paths });

    expect(data?.libraryTextsByPath).toStrictEqual(alone);
  });

  it("marks a search in the title, the names and the words shown", async () => {
    expect.hasAssertions();

    const matchesOf = async (
      text: string,
      request: Request = {},
    ): Promise<Page["texts"][0]["matches"][]> => {
      const { texts } = await read({ filter: search(text), ...request });

      return texts.map(({ matches }) => matches);
    };

    await expect(matchesOf("apologia")).resolves.toStrictEqual([
      [
        { end: 8, field: "title", start: 0 },
        { end: 8, field: "work", start: 0 },
      ],
    ]);
    await expect(
      matchesOf("OVID", { select: ["author", "author-full-name"], size: 1 }),
    ).resolves.toStrictEqual([
      [
        { end: 4, field: "author", start: 0 },
        { end: 12, field: "author-full-name", start: 8 },
      ],
    ]);
    // Only the title of the work the books are in.
    await expect(matchesOf("metamorph")).resolves.toStrictEqual([
      [{ end: 9, field: "work", start: 0 }],
      [{ end: 9, field: "work", start: 0 }],
    ]);
    await expect(
      matchesOf("via app", { select: ["find-spot"] }),
    ).resolves.toStrictEqual([[{ end: 7, field: "find-spot", start: 0 }]]);
    await expect(
      matchesOf("limestone", { select: ["material"] }),
    ).resolves.toStrictEqual([[{ end: 18, field: "material", start: 9 }]]);
    // Not shown, so nothing to mark.
    await expect(
      matchesOf("metamorph", { select: ["era"] }),
    ).resolves.toStrictEqual([[], []]);
  });

  it.each<[Request, string, string]>([
    [{ select: ["title"] }, "BAD_USER_INPUT", "title cannot be selected."],
    [{ sorts: ["letters"] }, "NOT_FOUND", "No sort is named letters."],
    [
      { facets: ["author"], paths: [["author/ovid"], []] },
      "BAD_USER_INPUT",
      "A query's paths must be equally deep.",
    ],
    [
      { facets: ["author"], path: ["author/nobody"] },
      "NOT_FOUND",
      "No group or filter is named author/nobody.",
    ],
    [
      { filter: where("letters", "ANY") },
      "NOT_FOUND",
      "No attribute is named letters.",
    ],
  ])("refuses %j", async (request, code, message) => {
    expect.hasAssertions();

    await expect(ask(request)).resolves.toMatchObject({
      errors: [{ extensions: { code }, message }],
    });
  });
});
