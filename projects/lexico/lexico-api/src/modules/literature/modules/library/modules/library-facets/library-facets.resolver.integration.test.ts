/* cspell:words Desiderius Fasti fasti moria Naso Officiis officiis oratio Ovidius Publius Roterodamus Tullius apologia apuleius Āpuleius */

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import { Author, Text } from "@codebase/lexico-db";

import {
  type SeededApplication,
  startSeededApplication,
} from "../../../../../../../testing/applications/seeded-application";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalytical,
} from "../../../../../../../testing/database";
import { seedLibraryTexts } from "../../../../../../../testing/literature/library-texts";

const FACET_PAGE = `{
  headings {
    count filter name note
    metrics { slug value }
    properties { slug values }
  }
  pageInfo { page size total }
}`;

const LIBRARY_FACET = `query($query: QueryInput!, $metrics: [String!]) {
  libraryFacet(query: $query, metrics: $metrics) ${FACET_PAGE}
}`;

const LIBRARY_FACET_BY_PATH = `query(
  $query: QueryInput!, $paths: [[String!]!]!, $metrics: [String!]
) {
  libraryFacetByPath(query: $query, paths: $paths, metrics: $metrics) ${FACET_PAGE}
}`;

const facetSchema = z.object({
  headings: z.array(
    z.object({
      count: z.number(),
      filter: z.string(),
      metrics: z.array(
        z.object({ slug: z.string(), value: z.number().nullable() }),
      ),
      name: z.string(),
      note: z.string().nullable(),
      properties: z
        .array(z.object({ slug: z.string(), values: z.array(z.string()) }))
        .nullable(),
    }),
  ),
  pageInfo: z.object({ page: z.number(), size: z.number(), total: z.number() }),
});

const answerSchema = z.object({
  data: z
    .object({
      libraryFacet: z.optional(facetSchema),
      libraryFacetByPath: z.optional(z.array(facetSchema)),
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

type Answer = z.infer<typeof answerSchema>;
type Facet = z.infer<typeof facetSchema>;

/** A facet request, its page and metrics apart. */
interface Request {
  readonly facets?: readonly string[];
  readonly filter?: unknown;
  readonly metrics?: readonly string[];
  readonly page?: number;
  readonly path?: readonly string[];
  /** Several paths, answered at once. */
  readonly paths?: readonly (readonly string[])[];
  readonly select?: readonly string[];
  readonly size?: number;
  /** Fields to sort by, `-` before a descending one. */
  readonly sorts?: readonly string[];
}

const METRICS = ["texts", "works", "total-words"];

/** Authors by name, two of them called Ovid. */
const AUTHORS = [
  "author/cicero",
  "author/erasmus",
  "author/ovid",
  "author/ovidius",
  "author/hands",
  "author/apuleius",
];

/** A condition node. */
const where = (
  field: string,
  operator: string,
  ...values: string[]
): object => ({
  condition: { field, operator, values },
});

const slugsOf = ({ headings }: Facet): string[] =>
  headings.map(({ filter }) => filter);

/** Asks the served API for facets of a small library. */
describe("libraryFacet", { timeout: 60_000 }, () => {
  let application: SeededApplication;

  beforeAll(async () => {
    application = await startSeededApplication(seedLibraryTexts);
    // Another Ovid, with another Fasti.
    const authors = application.database.repository(Author);
    const texts = application.database.repository(Text);
    const author = await authors.save(
      authors.create({ name: "Ovid", slug: "ovidius" }),
    );
    await texts.save(
      texts.create({
        author,
        slug: "ovidius/fasti",
        title: "Fasti",
        type: "text",
        wordCount: 50,
      }),
    );
    await ingestAnalytical(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  });

  /** What the API answers, refusals included. */
  async function ask({
    facets = ["author", "work"],
    filter,
    metrics,
    page = 1,
    path,
    paths,
    select,
    size = 50,
    sorts,
  }: Request): Promise<Answer> {
    return answerSchema.parse(
      await application.execute(paths ? LIBRARY_FACET_BY_PATH : LIBRARY_FACET, {
        ...(metrics && { metrics }),
        ...(paths && { paths }),
        query: {
          grouping: { facets },
          pagination: { page, size },
          ...(filter !== undefined && { filtering: { root: filter } }),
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

  /** One facet's page. */
  async function read(request: Request): Promise<Facet> {
    const { data, errors } = await ask(request);
    expect(errors).toBeUndefined();

    return facetSchema.parse(data?.libraryFacet);
  }

  /** Each heading with its metrics' values. */
  async function measure(
    request: Request,
  ): Promise<[string, ...(null | number)[]][]> {
    const { headings } = await read({ metrics: METRICS, ...request });

    return headings.map(({ filter, metrics }) => [
      filter,
      ...metrics.map(({ value }) => value),
    ]);
  }

  it("shows who each author is, and what the texts add up to", async () => {
    expect.hasAssertions();

    const { headings, pageInfo } = await read({ metrics: METRICS });

    expect(headings.map(({ filter }) => filter)).toStrictEqual(AUTHORS);
    expect(headings[0]).toStrictEqual({
      count: 2,
      filter: "author/cicero",
      metrics: [
        { slug: "texts", value: 2 },
        { slug: "works", value: 2 },
        { slug: "total-words", value: 300 },
      ],
      name: "cicero",
      note: null,
      properties: [
        { slug: "author-full-name", values: ["Marcus Tullius Cicero"] },
        { slug: "era", values: ["classical"] },
        { slug: "author-years", values: ["-106", "-43"] },
      ],
    });
    // No last year, then nothing known.
    expect(headings[5]?.properties).toStrictEqual([
      { slug: "author-full-name", values: [] },
      { slug: "era", values: ["imperial"] },
      { slug: "author-years", values: ["124", ""] },
    ]);
    expect(headings[4]?.properties).toStrictEqual([
      { slug: "author-full-name", values: [] },
      { slug: "era", values: [] },
      { slug: "author-years", values: [] },
    ]);
    expect(pageInfo).toStrictEqual({ page: 1, size: 50, total: 6 });
  });

  it("opens an author into their works, and names each one's author", async () => {
    expect.hasAssertions();

    const { headings } = await read({
      metrics: ["texts"],
      path: ["author/ovid"],
    });

    expect(headings).toStrictEqual([
      {
        count: 1,
        filter: "work/ovid-fasti",
        metrics: [{ slug: "texts", value: 1 }],
        name: "Fasti",
        note: "A work by Ovid",
        properties: null,
      },
      {
        count: 2,
        filter: "work/ovid-metamorphoses",
        metrics: [{ slug: "texts", value: 2 }],
        name: "Metamorphoses",
        note: "A work by Ovid",
        properties: null,
      },
    ]);
  });

  it("keeps apart the authors and the works of one name", async () => {
    expect.hasAssertions();

    const { headings } = await read({ facets: ["work"] });
    const named = headings.filter(({ name }) => name === "Fasti");

    expect(named.map(({ filter }) => filter)).toStrictEqual([
      "work/ovid-fasti",
      "work/ovidius-fasti",
    ]);
    // Grouped by work alone, a work shows its author.
    expect(named[0]?.properties).toStrictEqual([
      { slug: "author", values: ["ovid"] },
      { slug: "author-full-name", values: ["Publius Ovidius Naso"] },
      { slug: "era", values: ["imperial"] },
      { slug: "author-years", values: ["-43", "17"] },
    ]);
    expect(slugsOf(await read({ path: ["author/ovidius"] }))).toStrictEqual([
      "work/ovidius-fasti",
    ]);
  });

  it("measures what the filter keeps, and never changes who an author is", async () => {
    expect.hasAssertions();

    const filter = where("word-count", "AT_LEAST", "900");
    const propertiesOf = (facet: Facet): Facet["headings"][0]["properties"][] =>
      facet.headings
        .filter(({ filter: slug }) =>
          ["author/erasmus", "author/ovid"].includes(slug),
        )
        .map(({ properties }) => properties);
    const kept = await read({ filter });

    await expect(measure({})).resolves.toStrictEqual([
      ["author/cicero", 2, 2, 300],
      ["author/erasmus", 1, 1, 900],
      ["author/ovid", 3, 2, 1500],
      ["author/ovidius", 1, 1, 50],
      ["author/hands", 4, 1, 30],
      ["author/apuleius", 1, 1, 700],
    ]);
    await expect(measure({ filter })).resolves.toStrictEqual([
      ["author/erasmus", 1, 1, 900],
      ["author/ovid", 1, 1, 900],
    ]);
    expect(kept.pageInfo.total).toBe(2);
    expect(propertiesOf(kept)).toStrictEqual(propertiesOf(await read({})));
  });

  it.each<[string, object, string[]]>([
    [
      "a search",
      where("about-any-field", "CONTAINS", "marble"),
      ["author/hands"],
    ],
    [
      "a property",
      where("author-years", "BETWEEN", "0", ""),
      ["author/erasmus", "author/ovid"],
    ],
    [
      "a rule within a rule",
      {
        or: [{ not: where("era", "ANY") }, where("collection", "IS", "csel")],
      },
      ["author/cicero", "author/ovidius", "author/hands"],
    ],
  ])("filters headings by %s", async (_name, filter, expected) => {
    expect.hasAssertions();

    const facet = await read({ filter });

    expect(slugsOf(facet)).toStrictEqual(expected);
    expect(facet.pageInfo.total).toBe(expected.length);
  });

  describe("sorting", () => {
    it("orders authors by their years, those of none last", async () => {
      expect.hasAssertions();

      expect(slugsOf(await read({ sorts: ["author-years"] }))).toStrictEqual([
        "author/cicero",
        "author/ovid",
        "author/apuleius",
        "author/erasmus",
        "author/ovidius",
        "author/hands",
      ]);
      expect(
        slugsOf(await read({ page: 2, size: 2, sorts: ["-author-years"] })),
      ).toStrictEqual(["author/ovid", "author/cicero"]);
    });

    it("orders authors by years under eras left in their own order", async () => {
      expect.hasAssertions();

      const facets = ["era", "author"];
      const sorts = ["-author-years"];
      const eras = await read({ facets, sorts });

      expect(slugsOf(eras)).toStrictEqual([
        "era/classical",
        "era/imperial",
        "era/neo-latin",
        "era/other",
      ]);
      expect(eras.headings.map(({ name }) => name).at(-1)).toBe("Other");
      expect(eras.headings.map(({ properties }) => properties)).toStrictEqual([
        null,
        null,
        null,
        null,
      ]);
      expect(
        slugsOf(await read({ facets, path: ["era/imperial"], sorts })),
      ).toStrictEqual(["author/apuleius", "author/ovid"]);
      expect(
        slugsOf(await read({ facets, path: ["era/other"], sorts })),
      ).toStrictEqual(["author/ovidius", "author/hands"]);
    });

    it("orders works by title whatever sorts the authors above them", async () => {
      expect.hasAssertions();

      expect(
        slugsOf(
          await read({
            path: ["author/cicero"],
            sorts: ["-author", "-author-years", "-title"],
          }),
        ),
      ).toStrictEqual(["work/cicero-de-officiis", "work/cicero-oratio"]);
      expect(slugsOf(await read({ sorts: ["-author"] }))).toStrictEqual(
        AUTHORS.toReversed(),
      );
    });

    it("orders by a metric without returning it", async () => {
      expect.hasAssertions();

      const { headings } = await read({
        metrics: ["works"],
        sorts: ["-total-words"],
      });

      expect(
        headings.map(({ filter, metrics }) => [filter, metrics]),
      ).toStrictEqual([
        ["author/ovid", [{ slug: "works", value: 2 }]],
        ["author/erasmus", [{ slug: "works", value: 1 }]],
        ["author/apuleius", [{ slug: "works", value: 1 }]],
        ["author/cicero", [{ slug: "works", value: 2 }]],
        ["author/ovidius", [{ slug: "works", value: 1 }]],
        ["author/hands", [{ slug: "works", value: 1 }]],
      ]);
    });

    it("orders by the count at every facet", async () => {
      expect.hasAssertions();

      const sorts = ["-count"];

      expect(slugsOf(await read({ size: 2, sorts }))).toStrictEqual([
        "author/hands",
        "author/ovid",
      ]);
      expect(
        slugsOf(await read({ path: ["author/ovid"], sorts })),
      ).toStrictEqual(["work/ovid-metamorphoses", "work/ovid-fasti"]);
    });
  });

  it("gathers the texts without a value last, under every order", async () => {
    expect.hasAssertions();

    const request = { facets: ["province", "author"] };

    await expect(measure(request)).resolves.toStrictEqual([
      ["province/dacia", 1, 1, null],
      ["province/roma", 2, 1, 30],
      ["province/other", 9, 8, 3450],
    ]);
    expect(
      slugsOf(await read({ ...request, sorts: ["-texts"] })),
    ).toStrictEqual(["province/roma", "province/dacia", "province/other"]);
    expect(
      slugsOf(await read({ ...request, path: ["province/other"] })),
    ).toStrictEqual(AUTHORS);
  });

  it("answers only the properties and metrics asked for", async () => {
    expect.hasAssertions();

    const { headings } = await read({ select: ["era", "word-count"] });

    expect(headings[0]?.metrics).toStrictEqual([]);
    expect(headings[0]?.properties).toStrictEqual([
      { slug: "era", values: ["classical"] },
    ]);

    const none = await read({ select: [] });

    expect(none.headings[0]?.properties).toBeNull();
  });

  it.each<[string, Request, string[][]]>([
    [
      "the works of several authors",
      {},
      [["author/ovid"], ["author/hands"], ["author/cicero"]],
    ],
    [
      "authors with their properties, one path holding nothing",
      {
        facets: ["era", "author"],
        filter: where("word-count", "AT_LEAST", "300"),
      },
      [["era/imperial"], ["era/other"], ["era/neo-latin"]],
    ],
    [
      "second pages of authors by their years",
      {
        facets: ["province", "author"],
        page: 2,
        size: 1,
        sorts: ["-author-years"],
      },
      [["province/other"], ["province/roma"], ["province/dacia"]],
    ],
    [
      "authors by a metric",
      { facets: ["era", "author"], sorts: ["-total-words"] },
      [["era/other"], ["era/imperial"]],
    ],
    [
      "paths below the last facet",
      { facets: ["author"] },
      [["author/ovid"], ["author/cicero"]],
    ],
  ])("reads %s at once, as each path alone", async (_name, request, paths) => {
    expect.hasAssertions();

    const metrics = METRICS;
    const alone = await Promise.all(
      paths.map(async (path) => read({ ...request, metrics, path })),
    );
    const { data } = await ask({ ...request, metrics, paths });

    expect(data?.libraryFacetByPath).toStrictEqual(alone);
  });

  it("groups by a root as its attributes", async () => {
    expect.hasAssertions();

    const facets = ["about-authors"];
    const { headings } = await read({ facets });

    expect(headings.map(({ filter }) => filter)).toStrictEqual(AUTHORS);
    expect(
      slugsOf(await read({ facets, path: ["author/cicero"] })),
    ).toStrictEqual(["era/classical"]);
  });

  it("counts every heading on a page past the last", async () => {
    expect.hasAssertions();

    const page = { page: 4, size: 2 };

    await expect(read(page)).resolves.toStrictEqual({
      headings: [],
      pageInfo: { ...page, total: 6 },
    });
    await expect(
      read({ path: ["author/ovid", "work/ovid-fasti"] }),
    ).resolves.toStrictEqual({
      headings: [],
      pageInfo: { page: 1, size: 50, total: 0 },
    });
  });

  it.each<[Request, string, string]>([
    [{ metrics: ["letters"] }, "NOT_FOUND", "No metric is named letters."],
    [{ metrics: ["era"] }, "BAD_USER_INPUT", "era is not a metric."],
    [{ sorts: ["letters"] }, "NOT_FOUND", "No sort is named letters."],
    [{ facets: ["title"] }, "BAD_USER_INPUT", "title cannot be grouped by."],
    [{ select: ["title"] }, "BAD_USER_INPUT", "title cannot be selected."],
    [
      { path: ["author/ovid"], paths: [["author/ovid"]] },
      "BAD_USER_INPUT",
      "A query takes its path or paths, not both.",
    ],
    [
      { path: ["author/nobody"] },
      "NOT_FOUND",
      "No group or filter is named author/nobody.",
    ],
    [
      { filter: where("author-years", "ANY", "17") },
      "BAD_USER_INPUT",
      "any of author-years takes no exceptions.",
    ],
  ])("refuses %j", async (request, code, message) => {
    expect.hasAssertions();

    const refusal = [{ extensions: { code }, message }];

    await expect(ask(request)).resolves.toMatchObject({ errors: refusal });
    // As much below the last facet, unless the path itself is at fault.
    await expect(
      ask({ path: ["author/ovid", "work/ovid-fasti"], ...request }),
    ).resolves.toMatchObject({ errors: [{ extensions: { code } }] });
  });
});
