import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import {
  ATTRIBUTES,
  BUCKETS,
  FIELDS,
  ROOTS,
  TAGS,
} from "@codebase/enumerrans-core";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  INGESTED_MAXIMUM,
  startEnumerransApplication,
} from "../testing/enumerrans-application";

import type { EnumerransApplication } from "../testing/enumerrans-application";

/** The divisors of `value`, found by trial, independently of enumerrans-core. */
const divisorsOf = (value: number): number[] =>
  Array.from({ length: value }, (_, index) => index + 1).filter(
    (candidate) => value % candidate === 0,
  );

const sigma = (value: number): number =>
  divisorsOf(value).reduce((sum, divisor) => sum + divisor, 0);

const VALUES = Array.from(
  { length: INGESTED_MAXIMUM },
  (_, index) => index + 1,
);
const PRIMES = VALUES.filter((value) => divisorsOf(value).length === 2);
const ABUNDANT = VALUES.filter((value) => sigma(value) > 2 * value);

const headingsSchema = z.object({
  numbers: z.object({
    groups: z.object({
      headings: z.array(
        z.object({
          count: z.number(),
          filter: z.string(),
          metrics: z.array(
            z.object({ slug: z.string(), value: z.number().nullable() }),
          ),
          name: z.string(),
        }),
      ),
      pageInfo: z.object({
        page: z.number(),
        size: z.number(),
        total: z.number(),
      }),
    }),
  }),
});

const HEADINGS = `headings { count filter name metrics { slug value } }
  pageInfo { page size total }`;

const FACET = `query Facet($query: QueryInput!, $metrics: [String!]) {
  numbers(query: $query, metrics: $metrics) { groups { ${HEADINGS} } }
}`;

const PAGE = { page: 1, size: 100 };

/** A query with headings, for an alias whose answer a test ignores. */
const HEADED = { grouping: { facets: ["primality"] }, pagination: PAGE };

/** A condition naming any of a group's filters. */
const is = (field: string, ...values: string[]): Record<string, unknown> => ({
  condition: { field, operator: "IS", values },
});

/** A condition on a field's range, a side open. */
const between = (
  field: string,
  start: string,
  end: string,
): Record<string, unknown> => ({
  condition: { field, operator: "BETWEEN", values: [start, end] },
});

describe("enumerrans-api GraphQL end-to-end suite", () => {
  let application: EnumerransApplication;

  beforeAll(async () => {
    application = await startEnumerransApplication();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  });

  /** The headings `numbers` opens at the query's path. */
  const facet = async (
    query: Record<string, unknown>,
    metrics?: string[],
  ): Promise<z.infer<typeof headingsSchema>["numbers"]["groups"]> => {
    const { numbers } = await application.query(headingsSchema, FACET, {
      metrics,
      query: { pagination: PAGE, ...query },
    });

    return numbers.groups;
  };

  it("ingested the whole range through the real command", async () => {
    const [row] = await application.database.dataSource.query<
      { count: string }[]
    >("select count(*) from numbers");

    expect(Number(row?.count)).toBe(INGESTED_MAXIMUM);
  });

  describe("attributes", () => {
    const attributesSchema = z.object({
      attributes: z.object({
        attributes: z.array(
          z.object({
            count: z.number().nullable(),
            groupingSteps: z.array(
              z.object({
                buckets: z.array(
                  z.object({ name: z.string(), slug: z.string() }),
                ),
                slug: z.string(),
              }),
            ),
            implies: z.array(z.string()),
            isDisabled: z.boolean(),
            isFilterable: z.boolean(),
            isGroupable: z.boolean(),
            isSelectable: z.boolean(),
            isSortable: z.boolean(),
            oeis: z.array(z.string()),
            operators: z.array(z.string()),
            parents: z.array(z.object({ order: z.number(), slug: z.string() })),
            slug: z.string(),
            valueType: z.string().nullable(),
          }),
        ),
      }),
    });
    const ROWS = `{ attributes { attributes {
      count groupingSteps { slug buckets { name slug } } implies isDisabled
      isFilterable isGroupable isSelectable isSortable oeis operators
      parents { order slug } slug valueType
    } } }`;

    const bySlugOf = async (): Promise<
      Map<
        string,
        z.infer<typeof attributesSchema>["attributes"]["attributes"][number]
      >
    > => {
      const { attributes } = await application.query(attributesSchema, ROWS);

      return new Map(attributes.attributes.map((found) => [found.slug, found]));
    };

    it("lists the roots, the attributes and each value once, with what may be done with each", async () => {
      const bySlug = await bySlugOf();
      const listed = new Set<string>(
        ATTRIBUTES.flatMap((attribute) =>
          "values" in attribute ? attribute.values : [],
        ),
      );

      expect([...bySlug.keys()]).toStrictEqual([
        ...ROOTS.map(({ slug }) => slug),
        ...ATTRIBUTES.map(({ slug }) => slug),
        ...TAGS.map(({ slug }) => slug).filter((slug) => listed.has(slug)),
      ]);
      expect(bySlug.get("abundance")).toMatchObject({
        isFilterable: true,
        isGroupable: true,
        isSelectable: false,
        isSortable: true,
        operators: ["IS", "ALL_OF", "ANY"],
        parents: [{ slug: "aliquot" }],
        valueType: "CATEGORY",
      });
      expect(bySlug.get("perfect")).toMatchObject({
        implies: ["multi-perfect", "in-a-loop"],
        isDisabled: false,
        isFilterable: true,
        isGroupable: false,
        isSelectable: true,
        isSortable: false,
      });
      expect(bySlug.get("divisor-sum")?.oeis).toStrictEqual(
        FIELDS.find(({ slug }) => slug === "divisor-sum")?.oeis,
      );
    });

    it("counts each value's numbers, listing those with none as disabled", async () => {
      const bySlug = await bySlugOf();

      expect(bySlug.get("prime")?.count).toBe(PRIMES.length);
      expect(bySlug.get("abundant")?.count).toBe(ABUNDANT.length);
      expect(bySlug.get("primality")?.count).toBeNull();
      expect(bySlug.get("sociable")).toMatchObject({
        count: 0,
        isDisabled: true,
      });
      expect(bySlug.get("divisor-sum")?.count).toBeNull();
    });

    it("lists each step's buckets as its facet's headings", async () => {
      const bySlug = await bySlugOf();
      const steps = [...bySlug.values()].flatMap(
        ({ groupingSteps }) => groupingSteps,
      );

      expect(steps.map(({ slug }) => slug).toSorted()).toStrictEqual(
        BUCKETS.map(({ slug }) => slug).toSorted(),
      );

      for (const { buckets, slug } of steps) {
        const { headings } = await facet({ grouping: { facets: [slug] } });

        expect(buckets).toStrictEqual(
          headings.map(({ filter, name }) => ({
            name,
            slug: filter.slice(slug.length + 1),
          })),
        );
      }
      expect(bySlug.get("prime")?.groupingSteps).toStrictEqual([]);
    });
  });

  describe("headings", () => {
    it("counts the top facet of primality", async () => {
      const { headings, pageInfo } = await facet({
        grouping: { facets: ["primality"] },
      });

      expect(
        Object.fromEntries(
          headings.map(({ count, filter }) => [filter, count]),
        ),
      ).toStrictEqual({
        "primality/composite": INGESTED_MAXIMUM - PRIMES.length - 1,
        "primality/prime": PRIMES.length,
        "primality/unit": 1,
      });
      expect(headings.map(({ name }) => name).toSorted()).toStrictEqual([
        "Composite",
        "Prime",
        "Unit",
      ]);
      expect(pageInfo).toStrictEqual({ page: 1, size: 100, total: 3 });
    });

    it("orders a tag group's headings by their tags' catalog ranks", async () => {
      const { headings } = await facet({
        grouping: { facets: ["primality"] },
      });

      expect(headings.map(({ filter }) => filter)).toStrictEqual([
        "primality/unit",
        "primality/prime",
        "primality/composite",
      ]);
    });

    it("keeps a value out of another attribute's headings, yet filters by it", async () => {
      const { headings } = await facet({
        filtering: { root: is("prime-type", "mersenne-prime") },
        grouping: { facets: ["magnitude"] },
      });
      const { headings: primality } = await facet({
        grouping: { facets: ["primality"] },
      });

      // 3, 7, 31 and 127: the primes 2^p - 1.
      expect(headings.reduce((sum, { count }) => sum + count, 0)).toBe(4);
      expect(primality.map(({ filter }) => filter)).not.toContain(
        "primality/mersenne-prime",
      );
    });

    it("groups a root as its attributes, facet by facet", async () => {
      const facets = ATTRIBUTES.filter(
        (attribute) => attribute.root === "perfection",
      ).map(({ slug }) => slug);
      const top = await facet({ grouping: { facets: ["perfection"] } });

      expect(top).toStrictEqual(await facet({ grouping: { facets } }));

      const [heading] = top.headings;
      const path = [heading?.filter ?? ""];

      expect(heading?.filter).toMatch(/^perfection-type\//u);
      await expect(
        facet({ grouping: { facets: ["perfection"] }, path }),
      ).resolves.toStrictEqual(await facet({ grouping: { facets }, path }));
    });

    it("groups a number attribute by its first step", async () => {
      const asked = await facet({ grouping: { facets: ["divisor-count"] } });

      expect(asked).toStrictEqual(
        await facet({ grouping: { facets: ["divisor-count-by-10"] } }),
      );
    });

    it("orders a bucket set's headings by where they start, not as text", async () => {
      const { headings } = await facet({
        grouping: { facets: ["aliquot-sum-by-magnitude"] },
      });

      expect(headings.map(({ filter }) => filter)).toStrictEqual([
        "aliquot-sum-by-magnitude/below-1",
        "aliquot-sum-by-magnitude/1",
        "aliquot-sum-by-magnitude/11",
        "aliquot-sum-by-magnitude/101",
      ]);
      expect(headings.map(({ name }) => name)).toStrictEqual([
        "Below 1",
        "1–10",
        "11–100",
        "101–1,000",
      ]);
    });

    it("names the numbers holding no value Other, after the values", async () => {
      const { headings } = await facet({
        grouping: { facets: ["perfection-type"] },
      });

      expect(headings.at(-1)).toMatchObject({
        filter: "perfection-type/other",
        name: "Other",
      });
    });

    it("names a fractional range by its half-open bounds", async () => {
      const { headings } = await facet({
        grouping: { facets: ["abundancy-by-1"] },
      });

      expect(headings.map(({ name }) => name).slice(0, 2)).toStrictEqual([
        "1–2",
        "2–3",
      ]);
    });

    it.each([
      ["abundancy-by-0-1", "1-0"],
      ["abundancy-by-0-5", "2-0"],
    ])("opens the link the site already has to %s/%s", async (group, start) => {
      const { headings } = await facet({ grouping: { facets: [group] } });
      const filter = `${group}/${start}`;

      expect(headings.map((heading) => heading.filter)).toContain(filter);
      await expect(
        facet({ grouping: { facets: [group, "primality"] }, path: [filter] }),
      ).resolves.toHaveProperty("headings.length", expect.any(Number));
    });

    it("opens abundance/abundant grouped by divisor count", async () => {
      const { headings } = await facet({
        grouping: { facets: ["abundance", "divisor-count-by-10"] },
        path: ["abundance/abundant"],
      });
      const expected = new Map<string, number>();

      for (const value of ABUNDANT) {
        const count = divisorsOf(value).length;
        const slug = `divisor-count-by-10/${String(count - (count % 10))}`;
        expected.set(slug, (expected.get(slug) ?? 0) + 1);
      }

      expect(headings.length).toBeGreaterThan(1);
      expect(
        Object.fromEntries(
          headings.map(({ count, filter }) => [filter, count]),
        ),
      ).toStrictEqual(Object.fromEntries(expected));
      expect(headings.map(({ name }) => name).slice(0, 2)).toStrictEqual([
        "0–9",
        "10–19",
      ]);
    });

    it("returns the mean-divisor-sum metric computed from the heading's rows", async () => {
      const { headings } = await facet(
        { grouping: { facets: ["primality"] } },
        ["mean-divisor-sum"],
      );
      const prime = headings.find(({ filter }) => filter === "primality/prime");
      const mean =
        PRIMES.reduce((sum, value) => sum + sigma(value), 0) / PRIMES.length;

      expect(prime?.metrics).toStrictEqual([
        { slug: "mean-divisor-sum", value: mean },
      ]);
    });

    it("computes a metric within the restriction, not over the whole heading", async () => {
      const { headings } = await facet(
        {
          filtering: {
            root: between("divisor-sum", "0", "50"),
          },
          grouping: { facets: ["primality"] },
        },
        ["mean-divisor-sum"],
      );
      const prime = headings.find(({ filter }) => filter === "primality/prime");
      const inside = PRIMES.filter((value) => sigma(value) <= 50);

      expect(prime?.count).toBe(inside.length);
      expect(prime?.metrics[0]?.value).toBe(
        inside.reduce((sum, value) => sum + sigma(value), 0) / inside.length,
      );
    });

    it("answers no headings for an empty filter", async () => {
      const { headings, pageInfo } = await facet({
        filtering: {
          root: {
            and: [is("primality", "prime"), is("primality", "composite")],
          },
        },
        grouping: { facets: ["abundance"] },
      });

      expect(headings).toStrictEqual([]);
      expect(pageInfo.total).toBe(0);
    });

    it("refuses a view with BAD_USER_INPUT, since only the site keeps views", async () => {
      const error = await application.fail(FACET, {
        query: { pagination: PAGE, viewing: { view: "perfect-family" } },
      });

      expect(error.extensions?.code).toBe("BAD_USER_INPUT");
      expect(error.message).toContain("keeps no views");
    });

    it("opens a heading of two facets by its path, splitting its count", async () => {
      const grouping = { facets: ["aliquot-fate", "aliquot-length-by-10"] };
      const first = await facet({ grouping });
      const [heading] = first.headings;
      const second = await facet({ grouping, path: [heading?.filter ?? ""] });

      expect(second.headings.length).toBeGreaterThan(0);
      expect(
        second.headings.every(({ filter }) =>
          filter.startsWith("aliquot-length-by-10/"),
        ),
      ).toBe(true);
      expect(
        second.headings.reduce((total, { count }) => total + count, 0),
      ).toBe(heading?.count);
    });

    it.each([
      ["a group", { grouping: { facets: ["no-such-group"] } }, "no-such-group"],
      [
        "a filter in a path",
        {
          grouping: { facets: ["primality"] },
          path: ["primality/no-such-filter"],
        },
        "no-such-filter",
      ],
      [
        "a filtering field",
        {
          filtering: {
            root: {
              condition: {
                field: "no-such-field",
                operator: "BETWEEN",
                values: ["1", ""],
              },
            },
          },
        },
        "no-such-field",
      ],
      [
        "a condition's option",
        {
          filtering: {
            root: {
              condition: {
                field: "abundance",
                operator: "IS",
                values: ["no-such-option"],
              },
            },
          },
        },
        "no-such-option",
      ],
      [
        "a malformed option",
        {
          filtering: {
            root: {
              condition: {
                field: "abundance",
                operator: "IS",
                values: ["Is Amor"],
              },
            },
          },
        },
        "Is Amor",
      ],
      [
        "an option with a slash",
        {
          filtering: {
            root: {
              condition: {
                field: "abundance",
                operator: "IS",
                values: ["perfect/deficient"],
              },
            },
          },
        },
        "perfect/deficient",
      ],
      [
        "an option with a null byte",
        {
          filtering: {
            root: {
              condition: {
                field: "abundance",
                operator: "IS",
                values: ["perfect\u0000"],
              },
            },
          },
        },
        "perfect\u0000",
      ],
      [
        "a sort slug",
        {
          sorting: {
            facets: [{ field: "no-such-sort", order: "ASCENDING" }],
          },
        },
        "no-such-sort",
      ],
    ])(
      "names an unknown slug of %s with NOT_FOUND",
      async (_what, query, slug) => {
        const error = await application.fail(FACET, {
          query: { pagination: PAGE, ...query },
        });

        expect(error.extensions?.code).toBe("NOT_FOUND");
        expect(error.message).toContain(slug);
      },
    );

    it.each(["number-tens", "perfection-family", "divisor-count-value"])(
      "names the removed group %s of an old link with NOT_FOUND",
      async (group) => {
        const queries = [
          { grouping: { facets: [group] } },
          {
            grouping: { facets: ["primality", group] },
            path: [`${group}/1`],
          },
          { filtering: { root: is(group, "1") } },
          { filtering: { root: between(group, "1", "2") } },
        ];

        for (const query of queries) {
          const error = await application.fail(FACET, {
            query: { pagination: PAGE, ...query },
          });

          expect(error.extensions?.code).toBe("NOT_FOUND");
          expect(error.message).toContain(group);
        }
      },
    );

    it("names an unknown metric with NOT_FOUND", async () => {
      const error = await application.fail(FACET, {
        metrics: ["no-such-metric"],
        query: { grouping: { facets: ["primality"] }, pagination: PAGE },
      });

      expect(error.extensions?.code).toBe("NOT_FOUND");
      expect(error.message).toContain("no-such-metric");
    });

    it("rejects more than eight metrics with BAD_USER_INPUT", async () => {
      const error = await application.fail(FACET, {
        metrics: Array.from({ length: 9 }, () => "mean-divisor-sum"),
        query: { grouping: { facets: ["primality"] }, pagination: PAGE },
      });

      expect(error.extensions?.code).toBe("BAD_USER_INPUT");
    });

    it("rejects a malformed query with BAD_USER_INPUT", async () => {
      const error = await application.fail(FACET, {
        query: { pagination: { page: 0, size: 10 } },
      });

      expect(error.extensions?.code).toBe("BAD_USER_INPUT");
    });

    it("rejects a sorting with two count facets with BAD_USER_INPUT", async () => {
      const error = await application.fail(FACET, {
        query: {
          grouping: { facets: ["primality"] },
          pagination: PAGE,
          sorting: {
            facets: [
              { field: "count", order: "ASCENDING" },
              { field: "count", order: "DESCENDING" },
            ],
          },
        },
      });

      expect(error.extensions?.code).toBe("BAD_USER_INPUT");
      expect(error.message).toContain("at most one");
    });
  });

  describe("numbers under a grouping", () => {
    const bothSchema = z.object({
      numbers: z.object({
        groups: z.object({ headings: z.array(z.unknown()) }).nullable(),
        numbers: z.array(z.object({ value: z.number() })).nullable(),
        pageInfo: z.object({ total: z.number() }),
      }),
    });
    const BOTH = `query Both($query: QueryInput!, $metrics: [String!]) {
      numbers(query: $query, metrics: $metrics) {
        groups { ${HEADINGS} }
        numbers { value }
        pageInfo { total }
      }
    }`;

    it("lists the numbers, and no headings, once the path is as deep", async () => {
      const query = {
        grouping: { facets: ["primality"] },
        pagination: PAGE,
        path: ["primality/prime"],
      };
      const { numbers } = await application.query(bothSchema, BOTH, { query });

      expect(numbers.groups).toBeNull();
      expect(numbers.numbers).toHaveLength(PRIMES.length);
    });

    it("counts the numbers the path holds beside the headings", async () => {
      const { numbers } = await application.query(bothSchema, BOTH, {
        query: {
          grouping: { facets: ["primality", "abundance"] },
          pagination: PAGE,
          path: ["primality/prime"],
        },
      });

      expect(numbers.pageInfo.total).toBe(PRIMES.length);
    });

    it("names an unknown metric with NOT_FOUND where it lists numbers", async () => {
      const error = await application.fail(BOTH, {
        metrics: ["no-such-metric"],
        query: { pagination: PAGE },
      });

      expect(error.extensions?.code).toBe("NOT_FOUND");
    });
  });

  describe("several paths", () => {
    const SELECTED = `groups { ${HEADINGS} }
      numbers { value tags fields { slug value } }
      pageInfo { page size total }`;
    const TOGETHER = `query ($query: QueryInput!, $paths: [[String!]!]!, $metrics: [String!]) {
      numbersByPath(query: $query, paths: $paths, metrics: $metrics) { ${SELECTED} }
    }`;
    const ALONE = `query ($query: QueryInput!, $metrics: [String!]) {
      numbers(query: $query, metrics: $metrics) { ${SELECTED} }
    }`;

    it.each<[string, Record<string, unknown>, string[][]]>([
      [
        "the headings and their metrics, one path holding nothing",
        { grouping: { facets: ["primality", "abundance"] } },
        [["primality/prime"], ["primality/composite"], ["primality/other"]],
      ],
      [
        "a second page of headings",
        {
          grouping: { facets: ["primality", "divisor-count-by-10"] },
          pagination: { page: 2, size: 1 },
        },
        [["primality/composite"], ["primality/prime"]],
      ],
      [
        "a second page of numbers two levels deep",
        {
          grouping: { facets: ["abundance", "primality"] },
          pagination: { page: 2, size: 4 },
          selecting: { attributes: ["divisor-sum", "abundant", "prime"] },
          sorting: { facets: [{ field: "divisor-sum", order: "DESCENDING" }] },
        },
        [
          ["abundance/deficient", "primality/prime"],
          ["abundance/abundant", "primality/composite"],
          ["abundance/abundant", "primality/prime"],
        ],
      ],
      [
        "the numbers of two paths",
        { grouping: { facets: ["primality"] } },
        [["primality/prime"], ["primality/composite"]],
      ],
    ])("answers %s as of each alone", async (_what, part, paths) => {
      const query = { pagination: PAGE, ...part };
      const metrics = ["mean-divisor-sum"];
      const together = await application.query(
        z.object({ numbersByPath: z.array(z.unknown()) }),
        TOGETHER,
        { metrics, paths, query },
      );
      const alone = await Promise.all(
        paths.map(async (path) => {
          const { numbers } = await application.query(
            z.object({ numbers: z.unknown() }),
            ALONE,
            { metrics, query: { ...query, path } },
          );

          return numbers;
        }),
      );

      expect(together.numbersByPath).toStrictEqual(alone);
    });

    it.each([
      ["of several depths", [[], ["primality/prime"]], "equally deep"],
      ["alike", [["primality/prime"], ["primality/prime"]], "must differ"],
    ])(
      "refuses paths %s with BAD_USER_INPUT",
      async (_what, paths, message) => {
        const error = await application.fail(TOGETHER, {
          paths,
          query: HEADED,
        });

        expect(error.extensions?.code).toBe("BAD_USER_INPUT");
        expect(error.message).toContain(message);
      },
    );
  });

  describe("conditions", () => {
    const BOTH = `query Both($numbers: QueryInput!, $facet: QueryInput!) {
      numbers(query: $numbers) { numbers { value } pageInfo { total } }
      facet: numbers(query: $facet) {
        groups { headings { count filter } pageInfo { total } }
      }
    }`;
    const bothSchema = z.object({
      facet: z.object({
        groups: z.object({
          headings: z.array(
            z.object({ count: z.number(), filter: z.string() }),
          ),
          pageInfo: z.object({ total: z.number() }),
        }),
      }),
      numbers: z.object({
        numbers: z.array(z.object({ value: z.number() })),
        pageInfo: z.object({ total: z.number() }),
      }),
    });
    const answer = async (
      root: Record<string, unknown>,
    ): Promise<z.infer<typeof bothSchema>> =>
      application.query(bothSchema, BOTH, {
        facet: {
          filtering: { root },
          grouping: { facets: ["primality"] },
          pagination: PAGE,
        },
        numbers: { filtering: { root }, pagination: PAGE },
      });
    /** The numbers under one heading, opened by its path, which names it. */
    const opened = async (
      group: string,
      filter: string,
    ): Promise<z.infer<typeof bothSchema>["numbers"]> => {
      const { numbers } = await application.query(bothSchema, BOTH, {
        facet: HEADED,
        numbers: {
          grouping: { facets: [group] },
          pagination: PAGE,
          path: [filter],
        },
      });

      return numbers;
    };

    /** Every heading of the attributes with values and the bucket sets. */
    const presentFilters = async (): Promise<string[]> => {
      const found: string[] = [];
      const listed = ATTRIBUTES.filter((attribute) => "values" in attribute);

      for (const { slug } of [...listed, ...BUCKETS]) {
        const { headings } = await facet({ grouping: { facets: [slug] } });
        found.push(...headings.map(({ filter }) => filter));
      }

      return found;
    };

    it(
      "answers IS on each present filter as opening its heading",
      async () => {
        const filters = await presentFilters();

        expect(filters).toContain("abundant-type/weird");
        expect(filters).toContain("divisor-sum-by-magnitude/101");
        // A fraction is spelled with a dash, so a path can hold it.
        expect(filters).toContain("abundancy-by-0-5/1-5");

        for (const filter of filters) {
          const [group = "", slug = ""] = filter.split("/");
          const found = await answer(is(group, slug));

          expect(found.numbers).toStrictEqual(await opened(group, filter));
          expect(
            found.facet.groups.headings.reduce(
              (total, { count }) => total + count,
              0,
            ),
          ).toBe(found.numbers.pageInfo.total);
        }
      },
      DATABASE_TIMEOUT_MILLISECONDS,
    );

    it.each([
      ["prime-type", "mersenne-prime"],
      ["loop-type", "amicable"],
      ["abundant-type", "weird"],
    ])(
      "answers %s/%s alike in a filter, a heading and a path",
      async (group, slug) => {
        const filter = `${group}/${slug}`;
        const found = await answer(is(group, slug));

        await expect(opened(group, filter)).resolves.toStrictEqual(
          found.numbers,
        );

        const { headings } = await facet({ grouping: { facets: [group] } });

        // A heading with no number is left out.
        expect(
          headings.find((heading) => heading.filter === filter)?.count ?? 0,
        ).toBe(found.numbers.pageInfo.total);
      },
    );

    it("opens every heading with its own count", async () => {
      const { headings } = await facet({
        grouping: { facets: ["abundance"] },
      });

      expect(headings.map(({ filter }) => filter)).toStrictEqual([
        "abundance/deficient",
        "abundance/perfect",
        "abundance/abundant",
      ]);

      for (const { count, filter } of headings) {
        await expect(opened("abundance", filter)).resolves.toHaveProperty(
          "pageInfo.total",
          count,
        );
      }
    });

    it("gives perfect the same numbers under every attribute listing it", async () => {
      const expected = await answer(is("exact-ratio-type", "perfect"));

      expect(expected.numbers.pageInfo.total).toBeGreaterThan(0);

      for (const group of ["abundance", "loop-type"]) {
        await expect(answer(is(group, "perfect"))).resolves.toHaveProperty(
          "numbers",
          expected.numbers,
        );
      }
    });

    it("refuses a tag that is not below the group as a bad query", async () => {
      for (const query of [
        { filtering: { root: is("abundance", "prime") } },
        { grouping: { facets: ["abundance"] }, path: ["abundance/prime"] },
      ]) {
        const error = await application.fail(FACET, {
          query: { pagination: PAGE, ...query },
        });

        expect(error.extensions?.code).toBe("BAD_USER_INPUT");
        expect(error.message).toContain("prime is not a value of abundance");
      }
    });

    it("oRs the values of one condition, and negates it under not", async () => {
      const leaves = {
        or: [is("abundance", "deficient"), is("abundance", "perfect")],
      };
      const condition = is("abundance", "deficient", "perfect");

      await expect(answer(condition)).resolves.toStrictEqual(
        await answer(leaves),
      );
      await expect(answer({ not: condition })).resolves.toStrictEqual(
        await answer({ not: leaves }),
      );
    });

    it.each([
      ["divisor-sum", "10", "50", (value: number) => sigma(value)],
      ["divisor-sum", "300", "", (value: number) => sigma(value)],
      ["abundancy", "", "1.5", (value: number) => sigma(value) / value],
    ])(
      "answers %s BETWEEN %j and %j as its closed range",
      async (field, start, end, measure) => {
        const inside = VALUES.filter(
          (value) =>
            (start === "" || measure(value) >= Number(start)) &&
            (end === "" || measure(value) <= Number(end)),
        );
        const { facet: headings, numbers: found } = await answer(
          between(field, start, end),
        );

        expect(inside.length).toBeGreaterThan(0);
        expect(found.pageInfo.total).toBe(inside.length);
        expect(found.numbers.map(({ value }) => value)).toStrictEqual(
          inside.slice(0, PAGE.size),
        );
        expect(
          headings.groups.headings.reduce(
            (total, { count }) => total + count,
            0,
          ),
        ).toBe(inside.length);
      },
    );

    it.each([
      [
        "a filter leaf",
        "filtering",
        { root: { filter: "primality/prime" } },
        "filter",
      ],
      [
        "a range leaf",
        "filtering",
        { root: { range: { field: "divisor-sum", start: 1 } } },
        "range",
      ],
      [
        "selected fields",
        "selecting",
        { attributes: [], fields: [] },
        "fields",
      ],
      ["selected tags", "selecting", { attributes: [], tags: [] }, "tags"],
      ["no selected attributes", "selecting", {}, "attributes"],
    ])(
      "refuses the old shape of %s with BAD_USER_INPUT",
      async (_what, strip, value, key) => {
        const error = await application.fail(BOTH, {
          facet: HEADED,
          numbers: { pagination: PAGE, [strip]: value },
        });

        expect(error.extensions?.code).toBe("BAD_USER_INPUT");
        expect(error.message).toContain("$numbers");
        expect(error.message).toContain(`"${key}"`);
      },
    );

    it("rejects an operator the attribute does not take with BAD_USER_INPUT", async () => {
      const error = await application.fail(BOTH, {
        facet: HEADED,
        numbers: {
          filtering: {
            root: {
              condition: {
                field: "divisor-sum",
                operator: "CONTAINS",
                values: ["1"],
              },
            },
          },
          pagination: PAGE,
        },
      });

      expect(error.extensions?.code).toBe("BAD_USER_INPUT");
      expect(error.message).toBe("CONTAINS does not apply to divisor-sum.");
    });
  });

  describe("numbers", () => {
    const NUMBERS = `query Numbers($query: QueryInput!) {
      numbers(query: $query) {
        numbers { value tags fields { slug value } }
        pageInfo { page size total }
      }
    }`;
    const numbersSchema = z.object({
      numbers: z.object({
        numbers: z.array(
          z.object({
            fields: z.array(
              z.object({ slug: z.string(), value: z.number().nullable() }),
            ),
            tags: z.array(z.string()),
            value: z.number(),
          }),
        ),
        pageInfo: z.object({
          page: z.number(),
          size: z.number(),
          total: z.number(),
        }),
      }),
    });
    const numbers = async (
      query: Record<string, unknown>,
    ): Promise<z.infer<typeof numbersSchema>["numbers"]> => {
      const { numbers: found } = await application.query(
        numbersSchema,
        NUMBERS,
        { query },
      );

      return found;
    };

    it("pages in value order", async () => {
      const second = await numbers({ pagination: { page: 2, size: 10 } });

      expect(second.numbers.map(({ value }) => value)).toStrictEqual(
        VALUES.slice(10, 20),
      );
      expect(second.pageInfo).toStrictEqual({
        page: 2,
        size: 10,
        total: INGESTED_MAXIMUM,
      });
    });

    it("lists the members of an opened heading with the selected fields and tags", async () => {
      const { numbers: opened, pageInfo } = await numbers({
        grouping: { facets: ["primality"] },
        pagination: PAGE,
        path: ["primality/prime"],
        selecting: { attributes: ["divisor-sum", "prime", "composite"] },
      });

      expect(opened.map(({ value }) => value)).toStrictEqual(PRIMES);
      expect(pageInfo.total).toBe(PRIMES.length);
      expect(opened[0]).toStrictEqual({
        fields: [{ slug: "divisor-sum", value: 3 }],
        tags: ["prime"],
        value: 2,
      });
    });

    it("answers selected attributes as fields and tags", async () => {
      const { numbers: found } = await numbers({
        pagination: { page: 12, size: 1 },
        selecting: { attributes: ["divisor-sum", "abundant", "composite"] },
      });

      expect(found).toStrictEqual([
        {
          fields: [{ slug: "divisor-sum", value: sigma(12) }],
          tags: ["abundant", "composite"],
          value: 12,
        },
      ]);
    });

    it.each([
      [70, "abundant", ["abundant", "primitive-abundant", "weird"]],
      [6, "composite", ["composite"]],
    ])(
      "answers %i selecting the branch %s with the children it is under",
      async (value, branch, tags) => {
        const { numbers: found } = await numbers({
          pagination: { page: value, size: 1 },
          selecting: { attributes: [branch] },
        });

        expect(found).toStrictEqual([{ fields: [], tags, value }]);
      },
    );

    it.each(["number-tens", "perfection-family"])(
      "names %s, which selects nothing, NOT_FOUND",
      async (slug) => {
        const error = await application.fail(NUMBERS, {
          query: { pagination: PAGE, selecting: { attributes: [slug] } },
        });

        expect(error.extensions?.code).toBe("NOT_FOUND");
        expect(error.message).toContain(slug);
      },
    );

    it("sorts by a sortable branch, ordered by the child carried", async () => {
      const { numbers: ordered } = await numbers({
        pagination: { page: 1, size: 3 },
        sorting: { facets: [{ field: "abundance", order: "DESCENDING" }] },
      });

      expect(ordered.map(({ value }) => value)).toStrictEqual(
        ABUNDANT.slice(0, 3),
      );
    });

    it("orders by a field and its order", async () => {
      const { numbers: ordered } = await numbers({
        pagination: { page: 1, size: 3 },
        sorting: { facets: [{ field: "divisor-sum", order: "DESCENDING" }] },
      });
      const expected = VALUES.toSorted(
        (left, right) => sigma(right) - sigma(left) || left - right,
      ).slice(0, 3);

      expect(ordered.map(({ value }) => value)).toStrictEqual(expected);
    });

    it("orders by the number itself for the slug value", async () => {
      const { numbers: ordered } = await numbers({
        pagination: { page: 1, size: 3 },
        sorting: { facets: [{ field: "value", order: "DESCENDING" }] },
      });

      expect(ordered.map(({ value }) => value)).toStrictEqual([
        INGESTED_MAXIMUM,
        INGESTED_MAXIMUM - 1,
        INGESTED_MAXIMUM - 2,
      ]);
    });

    it("names an unknown selected field with NOT_FOUND", async () => {
      const error = await application.fail(NUMBERS, {
        query: {
          pagination: PAGE,
          selecting: { attributes: ["no-such-field"] },
        },
      });

      expect(error.extensions?.code).toBe("NOT_FOUND");
      expect(error.message).toContain("no-such-field");
    });

    describe("a slug it knows, used wrongly", () => {
      it.each([
        [
          "a sort by an attribute",
          { sorting: { facets: [{ field: "primality", order: "ASCENDING" }] } },
        ],
        [
          "a sort by a root",
          {
            sorting: { facets: [{ field: "perfection", order: "ASCENDING" }] },
          },
        ],
        ["a selected attribute", { selecting: { attributes: ["loop-type"] } }],
        [
          "a selected attribute that is a tag",
          { selecting: { attributes: ["abundance"] } },
        ],
        [
          "ALL_OF other",
          {
            filtering: {
              root: {
                condition: {
                  field: "abundance",
                  operator: "ALL_OF",
                  values: ["other"],
                },
              },
            },
          },
        ],
      ])("is a bad query: %s", async (_case, query) => {
        const error = await application.fail(NUMBERS, {
          query: { pagination: PAGE, ...query },
        });

        expect(error.extensions?.code).toBe("BAD_USER_INPUT");
      });
    });
  });

  describe("number", () => {
    const NUMBER = `query Number($value: Int!) {
      number(value: $value) {
        value
        fields { slug value }
        tags
        divisors
        sequences { kind terms ending }
        partners
      }
    }`;
    const numberSchema = z.object({
      number: z.object({
        divisors: z.array(z.number()),
        fields: z.array(
          z.object({ slug: z.string(), value: z.number().nullable() }),
        ),
        partners: z.array(z.number()),
        sequences: z.array(
          z.object({
            ending: z.string(),
            kind: z.string(),
            terms: z.array(z.number()),
          }),
        ),
        tags: z.array(z.string()),
        value: z.number(),
      }),
    });
    const numberOf = async (
      value: number,
    ): Promise<z.infer<typeof numberSchema>["number"]> => {
      const { number: found } = await application.query(numberSchema, NUMBER, {
        value,
      });

      return found;
    };

    it("returns sigma 28 and the tags composite and abundant for 12", async () => {
      const twelve = await numberOf(12);

      expect(twelve.value).toBe(12);
      expect(
        twelve.fields.find(({ slug }) => slug === "divisor-sum")?.value,
      ).toBe(28);
      expect(twelve.tags).toStrictEqual(
        expect.arrayContaining(["composite", "abundant"]),
      );
      expect(twelve.tags).not.toContain("prime");
      expect(twelve.divisors).toStrictEqual([1, 2, 3, 4, 6, 12]);
    });

    it("returns every tag 12 carries, new ones included, all of them attributes", async () => {
      const { tags } = await numberOf(12);
      const { attributes } = await application.query(
        z.object({
          attributes: z.object({
            attributes: z.array(z.object({ slug: z.string() })),
          }),
        }),
        "{ attributes { attributes { slug } } }",
      );

      expect(tags).toStrictEqual([
        "abundant",
        "colossally-abundant",
        "composite",
        "friendly",
        "highly-composite",
        "magnitude-11-100",
        "near-perfect",
        "quasi-abundant",
        "quasi-terminates",
        "quasi-touchable",
        "robin-violator",
        "semi-perfect",
        "sublime",
        "superabundant",
        "terminates",
        "touchable",
      ]);
      expect(attributes.attributes.map(({ slug }) => slug)).toStrictEqual(
        expect.arrayContaining(tags),
      );
    });

    it.each([
      // 5 is untouchable: no number's proper divisors sum to 5.
      [5, "untouchable"],
      // 70 is the first weird number: abundant, yet no sum of its divisors is 70.
      [70, "weird"],
      // 3 = 2^2 - 1 is the first Mersenne prime.
      [3, "mersenne-prime"],
      // 6 = 1 + 2 + 3 is perfect, and sits under two parent tags.
      [6, "perfect"],
    ])("tags %i with %s exactly once", async (value, tag) => {
      const { tags } = await numberOf(value);

      expect(tags.filter((found) => found === tag)).toStrictEqual([tag]);
    });

    it("walks the aliquot sequence to a missing target", async () => {
      const { sequences } = await numberOf(12);

      expect(sequences.find(({ kind }) => kind === "aliquot")).toStrictEqual({
        ending: "missing",
        kind: "aliquot",
        terms: [12, 16, 15, 9, 4, 3, 1],
      });
      expect(sequences.map(({ kind }) => kind)).toStrictEqual([
        "aliquot",
        "quasi-aliquot",
      ]);
    });

    it("ends a sequence that leaves the range, and one that repeats", async () => {
      // 102, 114, 126, 186, 198, 270, then 450.
      const { sequences } = await numberOf(102);
      const perfect = await numberOf(6);

      expect(sequences[0]?.ending).toBe("beyond-range");
      expect(sequences[0]?.terms.at(-1)).toBeGreaterThan(INGESTED_MAXIMUM);
      expect(perfect.sequences[0]).toStrictEqual({
        ending: "repeat",
        kind: "aliquot",
        terms: [6, 6],
      });
      expect(perfect.partners).toStrictEqual([]);
    });

    it("pairs the amicable numbers 220 and 284 as each other's partners", async () => {
      // The proper divisors of 220 sum to 284, and those of 284 sum to 220.
      const first = await numberOf(220);
      const second = await numberOf(284);

      expect(first.partners).toStrictEqual([284]);
      expect(second.partners).toStrictEqual([220]);
      expect(first.sequences[0]).toStrictEqual({
        ending: "repeat",
        kind: "aliquot",
        terms: [220, 284, 220],
      });
    });

    it("names an unknown number with NOT_FOUND", async () => {
      const error = await application.fail(NUMBER, {
        value: INGESTED_MAXIMUM + 1,
      });

      expect(error.extensions?.code).toBe("NOT_FOUND");
      expect(error.message).toContain(String(INGESTED_MAXIMUM + 1));
    });
  });
});
