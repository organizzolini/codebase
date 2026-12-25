import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import { BUCKETS, FIELDS, TAGS } from "@codebase/enumerrans-core";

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
  level: z.object({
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
});

const LEVEL = `query Level($query: QueryInput!, $metrics: [String!]) {
  level(query: $query, metrics: $metrics) {
    headings { count filter name metrics { slug value } }
    pageInfo { page size total }
  }
}`;

const PAGE = { page: 1, size: 100 };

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

  const level = async (
    query: Record<string, unknown>,
    metrics?: string[],
  ): Promise<z.infer<typeof headingsSchema>["level"]> => {
    const { level: found } = await application.query(headingsSchema, LEVEL, {
      metrics,
      query: { pagination: PAGE, ...query },
    });

    return found;
  };

  it("ingested the whole range through the real command", async () => {
    const [row] = await application.database.dataSource.query<
      { count: string }[]
    >("select count(*) from numbers");

    expect(Number(row?.count)).toBe(INGESTED_MAXIMUM);
  });

  describe("catalog", () => {
    const catalogSchema = z.object({
      catalog: z.object({
        attributes: z.array(
          z.object({
            isDiscrete: z.boolean(),
            operators: z.array(z.string()),
            slug: z.string(),
            strips: z.array(z.string()),
          }),
        ),
        groups: z.array(
          z.object({ oeis: z.array(z.string()), slug: z.string() }),
        ),
        tags: z.array(
          z.object({
            isDisabled: z.boolean(),
            isFilterable: z.boolean(),
            isGroupable: z.boolean(),
            isSelectable: z.boolean(),
            isSortable: z.boolean(),
            parents: z.array(z.string()),
            slug: z.string(),
          }),
        ),
        views: z.array(
          z.object({ grouping: z.array(z.string()), slug: z.string() }),
        ),
      }),
    });
    const CATALOG = `{ catalog {
      attributes { slug isDiscrete operators strips }
      groups { slug oeis }
      tags { slug parents isDisabled isFilterable isGroupable isSelectable isSortable }
      views { slug grouping }
    } }`;

    it("lists every tag with its parents and flags", async () => {
      const { catalog } = await application.query(catalogSchema, CATALOG);

      expect(catalog.tags.map(({ slug }) => slug)).toStrictEqual(
        TAGS.map(({ slug }) => slug),
      );
      expect(catalog.tags.find(({ slug }) => slug === "perfect")).toStrictEqual(
        {
          isDisabled: false,
          isFilterable: true,
          isGroupable: false,
          isSelectable: false,
          isSortable: false,
          parents: ["abundance", "in-a-loop", "multi-perfect"],
          slug: "perfect",
        },
      );
    });

    it("lists the groupable branches and bucket sets as groups", async () => {
      const { catalog } = await application.query(catalogSchema, CATALOG);

      expect(catalog.groups.map(({ slug }) => slug)).toStrictEqual(
        [...TAGS.filter(({ isGroupable }) => isGroupable), ...BUCKETS].map(
          ({ slug }) => slug,
        ),
      );
      expect(
        catalog.groups.find(({ slug }) => slug === "divisor-sum-by-magnitude")
          ?.oeis,
      ).toStrictEqual(FIELDS.find(({ slug }) => slug === "divisor-sum")?.oeis);
    });

    it("lists one attribute per tag, bucket set and field", async () => {
      const { catalog } = await application.query(catalogSchema, CATALOG);

      expect(catalog.attributes.map(({ slug }) => slug)).toStrictEqual(
        [...TAGS, ...BUCKETS, ...FIELDS].map(({ slug }) => slug),
      );
      expect(
        catalog.attributes.find(({ slug }) => slug === "abundance"),
      ).toStrictEqual({
        isDiscrete: true,
        operators: ["IS"],
        slug: "abundance",
        strips: ["FILTER", "GROUP", "SELECT", "SORT"],
      });
    });

    it("groups each preset view by attributes it lists", async () => {
      const { catalog } = await application.query(catalogSchema, CATALOG);

      expect(catalog.views).toStrictEqual([
        { grouping: ["perfection"], slug: "perfect-family" },
        {
          grouping: ["aliquot-fate", "aliquot-length-by-10"],
          slug: "aliquot-fates",
        },
      ]);

      const listed = catalog.attributes.map(({ slug }) => slug);

      expect(listed).toStrictEqual(
        expect.arrayContaining(
          catalog.views.flatMap(({ grouping }) => grouping),
        ),
      );
    });
  });

  describe("attributes", () => {
    const FLAGS = `isDiscrete isNumeric name note operators slug strips`;
    const EVERYTHING = `
      limits { filterNodes groupingFilters }
      measures { icon name note rank slug unit }
      metrics { icon name note rank slug unit }
      oeis { id name note rank }
      views { grouping name note slug selecting { attributes } sorting { field order } }`;
    const attributeSchema = z.object({
      isDiscrete: z.boolean(),
      isNumeric: z.boolean(),
      name: z.string(),
      note: z.string(),
      operators: z.array(z.string()),
      slug: z.string(),
      strips: z.array(z.string()),
    });
    const bothSchema = z.object({
      attributes: z.looseObject({
        attributes: z.array(
          attributeSchema.extend({
            count: z.number().nullable(),
            furtherParents: z.array(z.string()),
            isDisabled: z.boolean(),
            isFilterable: z.boolean(),
            isTag: z.boolean(),
            oeis: z.array(z.string()),
            parent: z.string().nullable(),
          }),
        ),
      }),
      catalog: z.looseObject({
        attributes: z.array(attributeSchema),
        fields: z.array(z.looseObject({ slug: z.string() })),
        groups: z.array(
          z.object({ oeis: z.array(z.string()), slug: z.string() }),
        ),
        tags: z.array(
          z.object({
            isDisabled: z.boolean(),
            isFilterable: z.boolean(),
            isGroupable: z.boolean(),
            isSelectable: z.boolean(),
            isSortable: z.boolean(),
            name: z.string(),
            note: z.string(),
            oeis: z.array(z.string()),
            parents: z.array(z.string()),
            slug: z.string(),
          }),
        ),
      }),
    });
    const BOTH = `{
      attributes {
        attributes { ${FLAGS} count furtherParents isDisabled isFilterable isTag oeis parent }
        ${EVERYTHING}
      }
      catalog {
        attributes { ${FLAGS} }
        fields { name note oeis slug }
        groups { oeis slug }
        tags { isDisabled isFilterable isGroupable isSelectable isSortable name note oeis parents slug }
        ${EVERYTHING}
      }
    }`;

    it("offers everything the catalog does", async () => {
      const { attributes, catalog } = await application.query(bothSchema, BOTH);
      const offered = attributes.attributes;
      const bySlug = new Map(offered.map((found) => [found.slug, found]));

      expect(
        offered.map((found) => attributeSchema.parse(found)),
      ).toStrictEqual(catalog.attributes);
      expect(
        offered
          .filter(({ isTag }) => isTag)
          .map((found) => ({
            isDisabled: found.isDisabled,
            isFilterable: found.isFilterable,
            isGroupable: found.strips.includes("GROUP"),
            isSelectable: found.strips.includes("SELECT"),
            isSortable: found.strips.includes("SORT"),
            name: found.name,
            note: found.note,
            oeis: found.oeis,
            parents: [
              ...(found.parent === null ? [] : [found.parent]),
              ...found.furtherParents,
            ],
            slug: found.slug,
          })),
      ).toStrictEqual(
        // A tag no number holds is disabled here too, checked below.
        catalog.tags.map((tag) => ({
          ...tag,
          isDisabled: expect.any(Boolean),
        })),
      );
      expect(
        catalog.tags
          .filter(({ isDisabled }) => isDisabled)
          .every(({ slug }) => bySlug.get(slug)?.isDisabled),
      ).toBe(true);
      expect(
        offered
          .filter(({ isNumeric }) => isNumeric)
          .map(({ name, note, oeis, slug }) => ({ name, note, oeis, slug })),
      ).toStrictEqual(catalog.fields);
      expect(
        catalog.groups.map(({ slug }) => ({
          oeis: bySlug.get(slug)?.oeis,
          slug,
        })),
      ).toStrictEqual(catalog.groups);

      for (const key of ["limits", "measures", "metrics", "oeis", "views"]) {
        expect(attributes[key]).toStrictEqual(catalog[key]);
      }
    });

    it("counts each tag's numbers, listing those with none as disabled", async () => {
      const { attributes } = await application.query(bothSchema, BOTH);
      const bySlug = new Map(
        attributes.attributes.map((found) => [found.slug, found]),
      );

      expect(bySlug.get("prime")?.count).toBe(PRIMES.length);
      expect(bySlug.get("abundant")?.count).toBe(ABUNDANT.length);
      expect(bySlug.get("primality")?.count).toBe(INGESTED_MAXIMUM);
      expect(bySlug.get("sociable")).toMatchObject({
        count: 0,
        isDisabled: true,
      });
      expect(bySlug.get("divisor-sum")?.count).toBeNull();
    });

    it("lists each bucket set's buckets as its level's headings", async () => {
      const { attributes } = await application.query(
        z.object({
          attributes: z.object({
            attributes: z.array(
              z.object({
                buckets: z
                  .array(z.object({ name: z.string(), slug: z.string() }))
                  .nullable(),
                slug: z.string(),
              }),
            ),
          }),
        }),
        `{ attributes { attributes { slug buckets { name slug } } } }`,
      );
      const bySlug = new Map(
        attributes.attributes.map((found) => [found.slug, found.buckets]),
      );

      for (const { slug } of BUCKETS) {
        const { headings } = await level({ grouping: { levels: [slug] } });

        expect(bySlug.get(slug)).toStrictEqual(
          headings.map(({ filter, name }) => ({
            name,
            slug: filter.slice(slug.length + 1),
          })),
        );
      }
      expect(bySlug.get("prime")).toBeNull();
    });
  });

  describe("level", () => {
    it("counts the top level of primality", async () => {
      const { headings, pageInfo } = await level({
        grouping: { levels: ["primality"] },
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
      const { headings } = await level({
        grouping: { levels: ["primality"] },
      });

      expect(headings.map(({ filter }) => filter)).toStrictEqual([
        "primality/unit",
        "primality/prime",
        "primality/composite",
      ]);
    });

    it("keeps a tag's child out of its grandparent's headings, yet filters by it", async () => {
      const { headings } = await level({
        filtering: { root: is("prime", "mersenne-prime") },
        grouping: { levels: ["magnitude"] },
      });
      const { headings: primality } = await level({
        grouping: { levels: ["primality"] },
      });

      // 3, 7, 31 and 127: the primes 2^p - 1.
      expect(headings.reduce((sum, { count }) => sum + count, 0)).toBe(4);
      expect(primality.map(({ filter }) => filter)).not.toContain(
        "primality/mersenne-prime",
      );
    });

    it("orders a bucket set's headings by where they start, not as text", async () => {
      const { headings } = await level({
        grouping: { levels: ["aliquot-sum-by-magnitude"] },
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

    it("names the numbers fitting no child Other, after the children", async () => {
      const { headings } = await level({
        grouping: { levels: ["perfection"] },
      });

      expect(headings.at(-1)).toMatchObject({
        filter: "perfection/other",
        name: "Other",
      });
    });

    it("names a fractional range by its half-open bounds", async () => {
      const { headings } = await level({
        grouping: { levels: ["abundancy-by-1"] },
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
      const { headings } = await level({ grouping: { levels: [group] } });
      const filter = `${group}/${start}`;

      expect(headings.map((heading) => heading.filter)).toContain(filter);
      await expect(
        level({ grouping: { levels: [group, "primality"] }, path: [filter] }),
      ).resolves.toHaveProperty("headings.length", expect.any(Number));
    });

    it("opens abundance/abundant grouped by divisor count", async () => {
      const { headings } = await level({
        grouping: { levels: ["abundance", "divisor-count-by-10"] },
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

    it("keeps only the chosen headings of a grouping", async () => {
      const { headings, pageInfo } = await level({
        grouping: {
          filters: ["abundance/perfect", "abundance/abundant"],
          levels: ["abundance"],
        },
      });

      expect(headings.map(({ filter }) => filter).toSorted()).toStrictEqual([
        "abundance/abundant",
        "abundance/perfect",
      ]);
      expect(pageInfo.total).toBe(2);
    });

    it("returns the mean-divisor-sum metric computed from the heading's rows", async () => {
      const { headings } = await level(
        { grouping: { levels: ["primality"] } },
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
      const { headings } = await level(
        {
          filtering: {
            root: between("divisor-sum", "0", "50"),
          },
          grouping: { levels: ["primality"] },
        },
        ["mean-divisor-sum"],
      );
      const prime = headings.find(({ filter }) => filter === "primality/prime");
      const inside = PRIMES.filter((value) => sigma(value) < 50);

      expect(prime?.count).toBe(inside.length);
      expect(prime?.metrics[0]?.value).toBe(
        inside.reduce((sum, value) => sum + sigma(value), 0) / inside.length,
      );
    });

    it("answers no headings for an empty filter", async () => {
      const { headings, pageInfo } = await level({
        filtering: {
          root: {
            and: [is("primality", "prime"), is("primality", "composite")],
          },
        },
        grouping: { levels: ["abundance"] },
      });

      expect(headings).toStrictEqual([]);
      expect(pageInfo.total).toBe(0);
    });

    it("resolves a view and lets an explicit grouping override it", async () => {
      const viewed = await level({ viewing: { view: "perfect-family" } });
      const overridden = await level({
        grouping: { levels: ["primality"] },
        viewing: { view: "perfect-family" },
      });

      expect(
        viewed.headings.every(({ filter }) => filter.startsWith("perfection/")),
      ).toBe(true);
      expect(
        overridden.headings.every(({ filter }) =>
          filter.startsWith("primality/"),
        ),
      ).toBe(true);
    });

    it("resolves the aliquot-fates view level by level, opening one heading by its path", async () => {
      const viewing = { view: "aliquot-fates" };
      const first = await level({ viewing });
      const [heading] = first.headings;

      expect(first.headings.length).toBeGreaterThan(1);
      expect(
        first.headings.every(({ filter }) =>
          filter.startsWith("aliquot-fate/"),
        ),
      ).toBe(true);

      const second = await level({
        path: [heading?.filter ?? ""],
        viewing,
      });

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
      ["a group", { grouping: { levels: ["no-such-group"] } }, "no-such-group"],
      [
        "a filter in a path",
        {
          grouping: { levels: ["primality"] },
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
        "a grouping filter",
        {
          grouping: {
            filters: ["abundance/no-such-heading"],
            levels: ["abundance"],
          },
        },
        "no-such-heading",
      ],
      ["a view", { viewing: { view: "no-such-view" } }, "no-such-view"],
      [
        "a sort slug",
        {
          sorting: {
            levels: [{ field: "no-such-sort", order: "ASCENDING" }],
          },
        },
        "no-such-sort",
      ],
    ])(
      "names an unknown slug of %s with NOT_FOUND",
      async (_what, query, slug) => {
        const error = await application.fail(LEVEL, {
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
          { grouping: { levels: [group] } },
          {
            grouping: { levels: ["primality", group] },
            path: [`${group}/1`],
          },
          { filtering: { root: is(group, "1") } },
          { filtering: { root: between(group, "1", "2") } },
        ];

        for (const query of queries) {
          const error = await application.fail(LEVEL, {
            query: { pagination: PAGE, ...query },
          });

          expect(error.extensions?.code).toBe("NOT_FOUND");
          expect(error.message).toContain(group);
        }
      },
    );

    it("names an unknown metric with NOT_FOUND", async () => {
      const error = await application.fail(LEVEL, {
        metrics: ["no-such-metric"],
        query: { grouping: { levels: ["primality"] }, pagination: PAGE },
      });

      expect(error.extensions?.code).toBe("NOT_FOUND");
      expect(error.message).toContain("no-such-metric");
    });

    it("rejects more than eight metrics with BAD_USER_INPUT", async () => {
      const error = await application.fail(LEVEL, {
        metrics: Array.from({ length: 9 }, () => "mean-divisor-sum"),
        query: { grouping: { levels: ["primality"] }, pagination: PAGE },
      });

      expect(error.extensions?.code).toBe("BAD_USER_INPUT");
    });

    it("rejects a malformed query with BAD_USER_INPUT", async () => {
      const error = await application.fail(LEVEL, {
        query: { pagination: { page: 0, size: 10 } },
      });

      expect(error.extensions?.code).toBe("BAD_USER_INPUT");
    });

    it("rejects a sorting with two count levels with BAD_USER_INPUT", async () => {
      const error = await application.fail(LEVEL, {
        query: {
          grouping: { levels: ["primality"] },
          pagination: PAGE,
          sorting: {
            levels: [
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
    const answerSchema = z.looseObject({
      headings: z.array(z.unknown()),
      pageInfo: z.object({ total: z.number() }),
    });
    const bothSchema = z.object({
      level: answerSchema,
      numbers: z.object({
        groups: answerSchema.nullable(),
        numbers: z.array(z.object({ value: z.number() })).nullable(),
        pageInfo: z.object({ total: z.number() }),
      }),
    });
    const HEADINGS = `headings { count filter name note metrics { slug value } }
      pageInfo { page size total }`;
    const BOTH = `query Both($query: QueryInput!, $metrics: [String!]) {
      level(query: $query, metrics: $metrics) { ${HEADINGS} }
      numbers(query: $query, metrics: $metrics) {
        groups { ${HEADINGS} }
        numbers { value }
        pageInfo { total }
      }
    }`;
    const levels = ["primality", "abundance", "divisor-count-by-10"];
    const metrics = ["mean-divisor-sum", "mean-aliquot-sum"];
    const filtering = { root: between("divisor-sum", "0", "300") };
    const sorting = { levels: [{ field: "count", order: "ASCENDING" }] };

    it.each<[string, Record<string, unknown>]>([
      ["the first level", { grouping: { levels } }],
      [
        "the second, filtered and sorted",
        {
          filtering,
          grouping: { levels },
          path: ["primality/composite"],
          sorting,
        },
      ],
      [
        "the third, filtered and sorted",
        {
          filtering,
          grouping: { levels },
          path: ["primality/composite", "abundance/deficient"],
          sorting,
        },
      ],
      [
        "chosen headings on a later page",
        {
          grouping: {
            filters: ["abundance/perfect", "abundance/abundant"],
            levels: ["abundance"],
          },
          pagination: { page: 2, size: 1 },
        },
      ],
      ["a view", { viewing: { view: "aliquot-fates" } }],
    ])(
      "answers the same headings as level, and no numbers, at %s",
      async (_what, query) => {
        const { level: expected, numbers } = await application.query(
          bothSchema,
          BOTH,
          { metrics, query: { pagination: PAGE, ...query } },
        );

        expect(expected.headings.length).toBeGreaterThan(0);
        expect(numbers.groups).toStrictEqual(expected);
        expect(numbers.numbers).toBeNull();
        expect(numbers.pageInfo.total).toBeGreaterThan(0);
      },
    );

    it("lists the numbers, and no headings, once the path is as deep", async () => {
      const query = {
        grouping: { levels: ["primality"] },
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
          grouping: { levels: ["primality", "abundance"] },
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

  describe("conditions", () => {
    const BOTH = `query Both($numbers: QueryInput!, $level: QueryInput!) {
      numbers(query: $numbers) { numbers { value } pageInfo { total } }
      level(query: $level) { headings { count filter } pageInfo { total } }
    }`;
    const bothSchema = z.object({
      level: z.object({
        headings: z.array(z.object({ count: z.number(), filter: z.string() })),
        pageInfo: z.object({ total: z.number() }),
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
        level: {
          filtering: { root },
          grouping: { levels: ["primality"] },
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
        level: { pagination: PAGE },
        numbers: {
          grouping: { levels: [group] },
          pagination: PAGE,
          path: [filter],
        },
      });

      return numbers;
    };

    /** Every heading of the groupable filterable branches and bucket sets. */
    const presentFilters = async (): Promise<string[]> => {
      const found: string[] = [];
      const filterable = TAGS.filter(
        ({ isFilterable, isGroupable }) => isFilterable && isGroupable,
      );

      for (const { slug } of [...filterable, ...BUCKETS]) {
        const { headings } = await level({ grouping: { levels: [slug] } });
        found.push(...headings.map(({ filter }) => filter));
      }

      return found;
    };

    it(
      "answers IS on each present filter as opening its heading",
      async () => {
        const filters = await presentFilters();

        expect(filters).toContain("abundant/weird");
        expect(filters).toContain("divisor-sum-by-magnitude/101");
        // A fraction is spelled with a dash, so a path can hold it.
        expect(filters).toContain("abundancy-by-0-5/1-5");

        for (const filter of filters) {
          const [group = "", slug = ""] = filter.split("/");
          const found = await answer(is(group, slug));

          expect(found.numbers).toStrictEqual(await opened(group, filter));
          expect(
            found.level.headings.reduce((total, { count }) => total + count, 0),
          ).toBe(found.numbers.pageInfo.total);
        }
      },
      DATABASE_TIMEOUT_MILLISECONDS,
    );

    it.each([
      ["primality", "mersenne-prime", "prime"],
      ["aliquot-fate", "amicable", "in-a-loop"],
      ["abundance", "weird", "abundant"],
    ])(
      "names %s/%s as it does under %s, in a filter, a heading and a path",
      async (group, slug, parent) => {
        const filter = `${group}/${slug}`;
        const found = await answer(is(group, slug));

        await expect(answer(is(parent, slug))).resolves.toHaveProperty(
          "numbers",
          found.numbers,
        );
        await expect(opened(group, filter)).resolves.toStrictEqual(
          found.numbers,
        );

        const { headings } = await level({
          grouping: { filters: [filter], levels: [group] },
        });

        expect(headings.map((heading) => [heading.filter, heading.count]))
          // A heading with no number is left out.
          .toStrictEqual(
            found.numbers.pageInfo.total === 0
              ? []
              : [[filter, found.numbers.pageInfo.total]],
          );
      },
    );

    it("opens every chosen heading of mixed depths with its own count", async () => {
      const filters = ["abundance/weird", "abundance/deficient"];
      const { headings } = await level({
        grouping: { filters, levels: ["abundance"] },
      });

      expect(headings.map(({ filter }) => filter)).toStrictEqual(
        filters.toReversed(),
      );

      for (const { count, filter } of headings) {
        await expect(opened("abundance", filter)).resolves.toHaveProperty(
          "pageInfo.total",
          count,
        );
      }
    });

    it("gives perfect the same numbers under every branch above it", async () => {
      const expected = await answer(is("multi-perfect", "perfect"));

      expect(expected.numbers.pageInfo.total).toBeGreaterThan(0);

      for (const group of ["perfection", "abundance", "aliquot-fate"]) {
        await expect(answer(is(group, "perfect"))).resolves.toHaveProperty(
          "numbers",
          expected.numbers,
        );
      }
    });

    it("names a tag that is not below the group with NOT_FOUND", async () => {
      for (const query of [
        { filtering: { root: is("abundance", "prime") } },
        {
          grouping: { filters: ["abundance/prime"], levels: ["abundance"] },
        },
        { grouping: { levels: ["abundance"] }, path: ["abundance/prime"] },
      ]) {
        const error = await application.fail(LEVEL, {
          query: { pagination: PAGE, ...query },
        });

        expect(error.extensions?.code).toBe("NOT_FOUND");
        expect(error.message).toContain("abundance/prime");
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
      "answers %s BETWEEN %j and %j as its half-open range",
      async (field, start, end, measure) => {
        const inside = VALUES.filter(
          (value) =>
            (start === "" || measure(value) >= Number(start)) &&
            (end === "" || measure(value) < Number(end)),
        );
        const { level: headings, numbers: found } = await answer(
          between(field, start, end),
        );

        expect(inside.length).toBeGreaterThan(0);
        expect(found.pageInfo.total).toBe(inside.length);
        expect(found.numbers.map(({ value }) => value)).toStrictEqual(
          inside.slice(0, PAGE.size),
        );
        expect(
          headings.headings.reduce((total, { count }) => total + count, 0),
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
          level: { pagination: PAGE },
          numbers: { pagination: PAGE, [strip]: value },
        });

        expect(error.extensions?.code).toBe("BAD_USER_INPUT");
        expect(error.message).toContain("$numbers");
        expect(error.message).toContain(`"${key}"`);
      },
    );

    it("rejects an operator the attribute does not take with BAD_USER_INPUT", async () => {
      const error = await application.fail(BOTH, {
        level: { pagination: PAGE },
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
        grouping: { levels: ["primality"] },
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
      [6, "perfection", ["chosen-divisors", "divisor-averages", "exact-ratio"]],
      [70, "abundant", ["abundant", "primitive-abundant", "weird"]],
      [6, "primality", ["composite"]],
      [6, "aliquot", []],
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

    it.each(["number-tens", "divisor-count-by-10"])(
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
        sorting: { levels: [{ field: "abundance", order: "DESCENDING" }] },
      });

      expect(ordered.map(({ value }) => value)).toStrictEqual(
        ABUNDANT.slice(0, 3),
      );
    });

    it("orders by a field and its order", async () => {
      const { numbers: ordered } = await numbers({
        pagination: { page: 1, size: 3 },
        sorting: { levels: [{ field: "divisor-sum", order: "DESCENDING" }] },
      });
      const expected = VALUES.toSorted(
        (left, right) => sigma(right) - sigma(left) || left - right,
      ).slice(0, 3);

      expect(ordered.map(({ value }) => value)).toStrictEqual(expected);
    });

    it("orders by the number itself for the slug value", async () => {
      const { numbers: ordered } = await numbers({
        pagination: { page: 1, size: 3 },
        sorting: { levels: [{ field: "value", order: "DESCENDING" }] },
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

    it("returns every tag 12 carries, new ones included, all in the catalog", async () => {
      const { tags } = await numberOf(12);
      const { catalog } = await application.query(
        z.object({
          catalog: z.object({ tags: z.array(z.object({ slug: z.string() })) }),
        }),
        "{ catalog { tags { slug } } }",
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
      expect(catalog.tags.map(({ slug }) => slug)).toStrictEqual(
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
