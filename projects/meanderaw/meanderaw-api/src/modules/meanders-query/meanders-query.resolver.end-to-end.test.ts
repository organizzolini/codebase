import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  SortOrder,
} from "@codebase/interface";
import { Meander } from "@codebase/meanderaw-db";
import { AnalyticalIngestService } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { linkMeander, saveAttributes } from "../../../testing/attribute-seed";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startMeanderawApplication,
  takeOverIngest,
} from "../../../testing/meanderaw-application";

import { MeandersQueryModule } from "./meanders-query.module";
import { MeandersQueryService } from "./meanders-query.service";

import type { MeanderawApplication } from "../../../testing/meanderaw-application";
import type { SqlStatement } from "./modules/query-lookup/query-lookup.types";
import type { GraphQLData, QueryInput } from "@codebase/interface";
import type { Type } from "@nestjs/common";

/** A filter node as a request writes it. */
interface Node {
  and?: Node[];
  condition?: {
    field: string;
    operator: keyof typeof ConditionOperator;
    values: string[];
  };
  not?: Node;
  or?: Node[];
}

const QUERY = `query ($query: QueryInput!) { meanders(query: $query) {
  meanders { code columns rows repeats attributes { slug values } }
  pageInfo { page size total }
} }`;

const answerSchema = z.object({
  meanders: z.object({
    meanders: z.array(
      z.object({
        attributes: z.array(
          z.object({ slug: z.string(), values: z.array(z.string()) }),
        ),
        code: z.string(),
        columns: z.number(),
        repeats: z.number(),
        rows: z.number(),
      }),
    ),
    pageInfo: z.object({
      page: z.number(),
      size: z.number(),
      total: z.number(),
    }),
  }),
});

const PATTERNS = [
  "arcade",
  "bars",
  "boxes",
  "chain",
  "comb",
  "crenellation",
  "egg",
  "fret",
];

/** Each field and its values, a number's value after its slug. */
const TREE: readonly (readonly [string, readonly string[]])[] = [
  ["rows", ["rows-2", "rows-4"]],
  // No meander has four columns.
  ["columns", ["columns-1", "columns-2", "columns-3", "columns-4"]],
  ["dot-count", ["dot-count-1", "dot-count-2", "dot-count-3"]],
  ["pattern", PATTERNS],
  ["letter", ["alef-a", "alef-b"]],
  ["trait", ["closed-loop"]],
  ["turn-count", ["turn-count-1", "turn-count-2"]],
];

const GROUP_QUERY = `query ($query: QueryInput!) { meanders(query: $query) {
  groups {
    headings { filter name note count metrics { slug value } }
    pageInfo { page size total }
  }
  meanders { code }
  pageInfo { page size total }
} }`;

const pageInfoSchema = z.object({
  page: z.number(),
  size: z.number(),
  total: z.number(),
});

const PATHS_QUERY = `query ($query: QueryInput!, $paths: [[String!]!]!) {
  meandersByPath(query: $query, paths: $paths) {
    groups {
      headings { filter name note count metrics { slug value } }
      pageInfo { page size total }
    }
    meanders { code columns rows repeats attributes { slug values } }
    pageInfo { page size total }
  }
}`;

/** The same page of one path, read alone. */
const PATH_QUERY = PATHS_QUERY.replace(", $paths: [[String!]!]!", "")
  .replace("meandersByPath", "meanders")
  .replace(", paths: $paths", "");

const groupedSchema = z.object({
  meanders: z.object({
    groups: z
      .object({
        headings: z.array(
          z.object({
            count: z.number(),
            filter: z.string(),
            metrics: z.array(z.unknown()),
            name: z.string(),
            note: z.string().nullable(),
          }),
        ),
        pageInfo: pageInfoSchema,
      })
      .nullable(),
    meanders: z.array(z.object({ code: z.string() })).nullable(),
    pageInfo: pageInfoSchema,
  }),
});

/** Which variants of a letter a meander holds, half the time none. */
const LETTERS = [["alef-a"], ["alef-b"], ["alef-a", "alef-b"], [], [], []];

/** A meander and the tags it was linked to. */
interface Seeded {
  readonly code: string;
  readonly columns: number;
  readonly linked: readonly string[];
  readonly rows: number;
}

/** Repeatable numbers, so a failing tree can be run again. */
const randomFrom = (seed: number): ((below: number) => number) => {
  let state = seed;

  return (below) => {
    state = (state * 48_271) % 2_147_483_647;

    return state % below;
  };
};

/** The meanders, each pattern held by at least one. */
const seeded = (): Seeded[] => {
  const random = randomFrom(7);

  return Array.from({ length: 40 }, (_, index) => {
    const rows = random(2) === 0 ? 2 : 4;
    const columns = 1 + random(3);
    const digits = index.toString(16).padStart(rows * columns, "0");
    const dots = random(4);
    const linked = [
      `rows-${String(rows)}`,
      `columns-${String(columns)}`,
      ...(dots === 0 ? [] : [`dot-count-${String(dots)}`]),
      // Every tenth meander fits no pattern.
      ...new Set(
        [
          PATTERNS[index % PATTERNS.length] ?? "",
          PATTERNS[random(PATTERNS.length)] ?? "",
        ].filter(() => index % 10 !== 9),
      ),
      ...(random(2) === 0 ? ["closed-loop"] : []),
      // Every third meander holds no turn count.
      ...(index % 3 === 0 ? [] : [`turn-count-${String(1 + (index % 2))}`]),
      // Some hold both variants, so a heading must count each meander once.
      ...(LETTERS[random(LETTERS.length)] ?? []),
    ];

    return {
      code: `0${String(columns)}x0${String(rows)}y${digits}`,
      columns,
      linked,
      rows,
    };
  });
};

const MEANDERS = seeded();

/** What a meander holds: its values. */
const held = ({ linked }: Seeded): Set<string> => new Set(linked);

/** By rows, columns, then Code: the order of an unsorted query. */
const inOrder = (meanders: readonly Seeded[]): Seeded[] =>
  meanders.toSorted(
    (left, right) =>
      left.rows - right.rows ||
      left.columns - right.columns ||
      left.code.localeCompare(right.code),
  );

/** The number a meander holds of a field, an absent one 0. */
const numberOf = (meander: Seeded, field: string): number =>
  Number(
    meander.linked
      .find((slug) => slug.startsWith(`${field}-`))
      ?.slice(field.length + 1) ?? 0,
  );

/** A field's values. */
const optionsOf = (facet: string): readonly string[] =>
  TREE.find(([field]) => field === facet)?.[1] ?? [];

/** Another root, whose one field cannot be sorted by. */
const SHAPES_ROOT = { isFilterable: false, slug: "seed-shapes" };

/** A root and its fields, in order; `trait` cannot be sorted by. */
const COUNTS_ROOT = { isFilterable: false, slug: "counts-root" };

const COUNTS = ["turn-count", "dot-count", "trait"];

/** The fields whose values stand for numbers. */
const NUMBERS = new Set(["columns", "dot-count", "rows", "turn-count"]);

/** A number against a condition's values, an empty `BETWEEN` side open. */
const compares = (
  number: number,
  operator: keyof typeof ConditionOperator,
  values: readonly string[],
): boolean => {
  const [first = 0, second = 0] = values.map(Number);

  if (operator === "IS") return values.map(Number).includes(number);
  if (operator === "ANY") return !values.map(Number).includes(number);
  if (operator === "BETWEEN") {
    return (
      (values[0] === "" || number >= first) &&
      (values[1] === "" || number <= second)
    );
  }
  if (operator === "AT_LEAST") return number >= first;
  if (operator === "AT_MOST") return number <= first;
  if (operator === "GREATER_THAN") return number > first;

  return number < first;
};

/** The plain reading of one condition. */
const meets = (
  meander: Seeded,
  { field, operator, values }: NonNullable<Node["condition"]>,
): boolean => {
  if (NUMBERS.has(field)) {
    return compares(numberOf(meander, field), operator, values);
  }

  const tags = held(meander);
  const holdsAny = optionsOf(field).some((option) => tags.has(option));
  const isHeld = (value: string): boolean =>
    value === "other" ? !holdsAny : tags.has(value);

  if (operator === "ALL_OF") return values.every((value) => isHeld(value));
  if (operator === "ANY") {
    return holdsAny && !values.some((value) => isHeld(value));
  }

  return values.some((value) => isHeld(value));
};

/** The plain reading of a filter tree. */
const holds = (node: Node, meander: Seeded): boolean => {
  if (node.and) return node.and.every((child) => holds(child, meander));
  if (node.or) return node.or.some((child) => holds(child, meander));
  if (node.not) return !holds(node.not, meander);

  return node.condition ? meets(meander, node.condition) : false;
};

/** The codes the evaluator keeps, in order. */
const kept = (node: Node): string[] =>
  inOrder(MEANDERS.filter((meander) => holds(node, meander))).map(
    ({ code }) => code,
  );

const when = (
  field: string,
  operator: keyof typeof ConditionOperator,
  ...values: string[]
): Node => ({ condition: { field, operator, values } });

const is = (field: string, ...values: string[]): Node =>
  when(field, "IS", ...values);

/** Every meander, as a required filter must still have its condition. */
const EVERY_ROW = when("rows", "ANY");

const CONDITIONS = [
  is("rows", "2"),
  when("rows", "AT_LEAST", "3"),
  is("columns", "1", "3"),
  is("dot-count", "2"),
  when("dot-count", "ANY", "1"),
  when("turn-count", "LESS_THAN", "2"),
  is("pattern", "arcade", "bars", "boxes", "chain"),
  when("pattern", "ANY", "fret"),
  is("trait", "closed-loop", "other"),
  when("letter", "ALL_OF", "alef-a", "alef-b"),
  is("letter", "alef-b"),
];

/** A random and/or/not tree over the conditions. */
const tree = (random: (below: number) => number, depth: number): Node => {
  const kind = depth === 0 ? 3 : random(4);
  const child = (): Node => tree(random, depth - 1);

  if (kind === 0) return { and: [child(), child()] };
  if (kind === 1) return { or: [child(), child()] };
  if (kind === 2) return { not: child() };

  return CONDITIONS[random(CONDITIONS.length)] ?? EVERY_ROW;
};

const TREES = Array.from({ length: 40 }, (_, index) => ({
  index,
  root: tree(randomFrom(index * 101 + 3), 4),
}));

/** A meander holding two patterns, for `ALL_OF`. */
const TWO_PATTERNS =
  MEANDERS.map(({ linked }) =>
    linked.filter((value) => PATTERNS.includes(value)),
  ).find(({ length }) => length > 1) ?? [];

/** More values than one `bigint` has bits for, each a `glyph`. */
const GLYPHS = Array.from(
  { length: 70 },
  (_, index) => `glyph-${String(index)}`,
);

/** The glyphs linked: each side of the first `bigint`'s end. */
const LINKED_GLYPHS = [0, 61, 62, 69].map((glyph, index) => ({
  code: MEANDERS[index]?.code ?? "",
  glyph: `glyph-${String(glyph)}`,
}));

/** The one value ranked ahead of the rest. */
const FIRST_RANKED = "chain";

/** A value's heading: a number's is the number. */
const headingSlug = (facet: string, value: string): string =>
  NUMBERS.has(facet) && value !== "other"
    ? value.slice(facet.length + 1)
    : value;

/** Whether a meander sits under the heading `facet/heading`. */
const isUnder = (meander: Seeded, facet: string, heading: string): boolean => {
  if (NUMBERS.has(facet)) return numberOf(meander, facet) === Number(heading);
  if (heading === "other") {
    return !optionsOf(facet).some((option) => held(meander).has(option));
  }

  return held(meander).has(heading);
};

/** A value's rank, then its number, then its slug. */
const compare = (left: string, right: string): number => {
  const rank = (slug: string): number => (slug === FIRST_RANKED ? -1 : 0);
  const value = (slug: string): number => Number(/-(\d)$/.exec(slug)?.[1] ?? 0);

  return (
    rank(left) - rank(right) ||
    value(left) - value(right) ||
    left.localeCompare(right)
  );
};

/** A facet's headings in menu order, `other` or a number's 0. */
const menuOf = (facet: string): string[] => {
  const values = optionsOf(facet)
    .toSorted(compare)
    .map((option) => headingSlug(facet, option));

  return NUMBERS.has(facet) ? ["0", ...values] : [...values, "other"];
};

/** The plain reading of a facet: each heading holding any meander. */
const headingsOf = (
  members: readonly Seeded[],
  facet: string,
): { count: number; filter: string }[] =>
  menuOf(facet).flatMap((value) => {
    const count = members.filter((meander) =>
      isUnder(meander, facet, value),
    ).length;

    return count === 0 ? [] : [{ count, filter: `${facet}/${value}` }];
  });

const GROUPABLE = TREE.map(([field]) => field);

/** Random groupings of one to three facets, each beside a random filter. */
const GROUPINGS = Array.from({ length: 24 }, (_, index) => {
  const random = randomFrom(index * 193 + 11);
  const facets = Array.from(
    { length: 1 + (index % 3) },
    () => GROUPABLE[random(GROUPABLE.length)] ?? "rows",
  );

  return { facets, index, random, root: tree(randomFrom(index * 57 + 5), 2) };
});

/** A tree as the service takes it: operator values. */
const filteringOf = (
  root: Node,
): NonNullable<GraphQLData<QueryInput>["filtering"]> =>
  JSON.parse(JSON.stringify({ root }), (key, value: unknown) =>
    key === "operator"
      ? ConditionOperator[value as keyof typeof ConditionOperator]
      : value,
  ) as NonNullable<GraphQLData<QueryInput>["filtering"]>;

const pagination = { page: 1, size: 100 };

const where = (root: Node): Record<string, unknown> => ({
  filtering: { root },
  pagination,
});

/** Serves the `meanders` query over HTTP from a migrated Postgres and its copies. */
describe("meanders query end-to-end suite", () => {
  let analyticalIngestService: AnalyticalIngestService;

  let application: MeanderawApplication;

  const read = async (
    query: Record<string, unknown>,
  ): Promise<z.infer<typeof answerSchema>["meanders"]> => {
    const body = await application.query(QUERY, { query });

    expect(body.errors).toBeUndefined();

    return answerSchema.parse(body.data).meanders;
  };

  const codesOf = async (query: Record<string, unknown>): Promise<string[]> => {
    const { meanders } = await read(query);

    return meanders.map(({ code }) => code);
  };

  const readGroups = async (
    query: Record<string, unknown>,
  ): Promise<z.infer<typeof groupedSchema>["meanders"]> => {
    const body = await application.query(GROUP_QUERY, { query });

    expect(body.errors).toBeUndefined();

    return groupedSchema.parse(body.data).meanders;
  };

  /** A facet's headings as their filters and counts. */
  const listed = async (
    query: Record<string, unknown>,
  ): Promise<{ count: number; filter: string }[]> => {
    const { groups } = await readGroups(query);

    return (groups?.headings ?? []).map(({ count, filter }) => ({
      count,
      filter,
    }));
  };

  /** How many meanders a path holds. */
  const totalOf = async (query: Record<string, unknown>): Promise<number> => {
    const { pageInfo } = await readGroups(query);

    return pageInfo.total;
  };

  /** Rows, with numbers either engine wrote as text made numbers. */
  const plain = (rows: unknown): unknown =>
    JSON.parse(JSON.stringify(rows), (_key, value: unknown) =>
      typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value,
    );

  const fromPostgres = async ({
    parameters,
    sort,
    sql,
  }: SqlStatement): Promise<unknown> => {
    const runner = application.database.dataSource.createQueryRunner();
    await runner.startTransaction();
    await runner.query(`SET LOCAL search_path = meanderaw`);
    const rows: unknown = await runner.query(
      `${sql}\norder by ${sort.join(", ")}`,
      [...parameters],
    );
    await runner.rollbackTransaction();
    await runner.release();

    return plain(rows);
  };

  const fromCopies = async (statement: SqlStatement): Promise<unknown> =>
    plain(
      await analyticalIngestService.query(
        application.database.dataSource,
        statement,
        statement.parameters,
      ),
    );

  const serviceOf = <Service>(token: Type<Service>): Service =>
    application.database.module.get(token, { strict: false });

  beforeAll(async () => {
    ({ instance: analyticalIngestService } = await buildTestingModule(
      AnalyticalIngestService,
    ));

    application = await startMeanderawApplication([MeandersQueryModule]);
    const { database } = application;
    const ingest = await takeOverIngest(database);
    const ids = await saveAttributes(
      database,
      [
        ...TREE,
        ["glyph", GLYPHS] as const,
        ["share", ["share-0-5"]] as const,
      ].map(([slug, values]) => ({
        ...(COUNTS.includes(slug)
          ? { rank: COUNTS.indexOf(slug), root: COUNTS_ROOT }
          : {}),
        ...(slug === "letter" ? { root: SHAPES_ROOT } : {}),
        isFilterRequired: slug === "rows",
        isGroupable: true,
        isSortable: ["columns", "dot-count", "rows", "turn-count"].includes(
          slug,
        ),
        slug,
        values: values.map((value) => {
          const number =
            slug === "glyph" ? undefined : /-(\d)$/.exec(value)?.[1];
          // A fraction, as `density` holds.
          if (slug === "share") return { slug: value, value: 0.5 };

          return {
            ...(value === FIRST_RANKED
              ? { name: "Chain", note: "Linked" }
              : {}),
            rank: value === FIRST_RANKED ? -1 : 0,
            slug: value,
            ...(number === undefined ? {} : { value: Number(number) }),
          };
        }),
      })),
    );
    await database.repository(Meander).insert(
      MEANDERS.map(({ code, columns, rows }) => ({
        code,
        columns,
        isHardcoded: false,
        lattice: "square",
        repeats: 1,
        rows,
        symmetricalCodes: [],
      })),
    );
    for (const { code, linked } of MEANDERS) {
      await linkMeander(database, ids, { code, slugs: linked });
    }
    for (const { code, glyph } of LINKED_GLYPHS) {
      await linkMeander(database, ids, { code, slugs: [glyph] });
    }
    await linkMeander(database, ids, {
      code: MEANDERS[0]?.code ?? "",
      slugs: ["share-0-5"],
    });
    await ingest();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it.each(TREES)(
    "keeps what the plain evaluator keeps for tree $index",
    async ({ root }) => {
      expect.hasAssertions();

      const filter = { and: [EVERY_ROW, root] };
      const expected = kept(filter);
      const { meanders, pageInfo } = await read(where(filter));

      expect(meanders.map(({ code }) => code)).toStrictEqual(expected);
      expect(pageInfo.total).toBe(expected.length);
    },
  );

  it.each<[string, Node]>([
    ["is any of", is("rows", "2", "4")],
    ["is none of", { not: is("rows", "4") }],
    [
      "is none of beside other rules",
      {
        and: [
          { not: is("rows", "2") },
          is("trait", "closed-loop"),
          { not: is("dot-count", "1") },
        ],
      },
    ],
    [
      "either of two rows rules",
      { or: [is("rows", "4"), { not: is("rows", "4") }] },
    ],
  ])("answers the site's %s on rows", async (_case, root) => {
    expect.hasAssertions();

    await expect(codesOf(where({ and: [root] }))).resolves.toStrictEqual(
      kept(root),
    );
  });

  it.each<[string, Node]>([
    ["a count that is 0", is("dot-count", "0")],
    ["a count less than 3", when("dot-count", "LESS_THAN", "3")],
    ["a count that is not 2", { not: is("dot-count", "2") }],
    ["a count between 1 and 2", when("dot-count", "BETWEEN", "1", "2")],
    ["a count between 0 and no end", when("dot-count", "BETWEEN", "0", "")],
    ["a count of at least 2", when("dot-count", "AT_LEAST", "2")],
    ["a count of at most 1", when("dot-count", "AT_MOST", "1")],
    ["a count greater than 0.5", when("dot-count", "GREATER_THAN", "0.5")],
    ["any count", when("dot-count", "ANY")],
    ["any count but 1", when("dot-count", "ANY", "1")],
    ["any count but 0", when("dot-count", "ANY", "0")],
    ["all of two patterns", when("pattern", "ALL_OF", ...TWO_PATTERNS)],
    ["any pattern", when("pattern", "ANY")],
    ["any pattern but arcade", when("pattern", "ANY", "arcade")],
    ["no pattern", is("pattern", "other")],
    ["no pattern or arcade", is("pattern", "arcade", "other")],
    ["not no pattern", { not: is("pattern", "other") }],
    [
      "one of several attributes",
      {
        or: [
          is("dot-count", "0"),
          is("pattern", "chain"),
          when("trait", "ALL_OF", "closed-loop"),
          when("turn-count", "GREATER_THAN", "1"),
        ],
      },
    ],
  ])("keeps %s", async (_case, root) => {
    expect.hasAssertions();

    const filter = { and: [EVERY_ROW, root] };

    expect(kept(filter).length).toBeGreaterThan(0);
    await expect(codesOf(where(filter))).resolves.toStrictEqual(kept(filter));
  });

  it("filters rows by comparing numbers, which meets the required filter", async () => {
    expect.hasAssertions();

    const root = when("rows", "AT_LEAST", "3");

    expect(kept(root).length).toBeGreaterThan(0);
    await expect(codesOf(where(root))).resolves.toStrictEqual(kept(root));
  });

  it("filters a category of more values than one bigint has bits for", async () => {
    expect.hasAssertions();

    const codes = LINKED_GLYPHS.map(({ code }) => code);
    const matching = async (node: Node): Promise<string[]> => {
      const found = await codesOf(where({ and: [EVERY_ROW, node] }));

      return found.toSorted();
    };

    for (const { code, glyph } of LINKED_GLYPHS) {
      await expect(matching(is("glyph", glyph))).resolves.toStrictEqual([code]);
    }
    await expect(matching(when("glyph", "ANY"))).resolves.toStrictEqual(
      codes.toSorted(),
    );
    await expect(
      matching(when("glyph", "ANY", "glyph-62", "glyph-0")),
    ).resolves.toStrictEqual([codes[1], codes[3]].toSorted());
    await expect(matching(is("glyph", "other"))).resolves.toHaveLength(
      MEANDERS.length - codes.length,
    );
  });

  it.each<[string, readonly (readonly [string, SortOrder])[]]>([
    ["ascending", [["dot-count", SortOrder.ASCENDING]]],
    ["descending", [["dot-count", SortOrder.DESCENDING]]],
    [
      "on two facets",
      [
        ["rows", SortOrder.DESCENDING],
        ["dot-count", SortOrder.ASCENDING],
      ],
    ],
    [
      "by two numbers",
      [
        ["dot-count", SortOrder.DESCENDING],
        ["turn-count", SortOrder.ASCENDING],
      ],
    ],
    [
      "by columns then rows",
      [
        ["columns", SortOrder.DESCENDING],
        ["rows", SortOrder.DESCENDING],
      ],
    ],
  ])(
    "sorts %s, a missing value as 0 and ties by rows, columns, then Code",
    async (_case, facets) => {
      expect.hasAssertions();

      const expected = inOrder(MEANDERS)
        .toSorted((left, right) => {
          for (const [field, order] of facets) {
            const difference = numberOf(left, field) - numberOf(right, field);
            if (difference !== 0) {
              return order === SortOrder.ASCENDING ? difference : -difference;
            }
          }

          return 0;
        })
        .map(({ code }) => code);

      await expect(
        codesOf({
          ...where(EVERY_ROW),
          sorting: {
            facets: facets.map(([field, order]) => ({
              field,
              order: order.toUpperCase(),
            })),
          },
        }),
      ).resolves.toStrictEqual(expected);
    },
  );

  it("pages by number, empty past the end with the total", async () => {
    expect.hasAssertions();

    const all = kept(EVERY_ROW);
    const second = await read({
      ...where(EVERY_ROW),
      pagination: { page: 2, size: 7 },
    });

    expect(second.meanders.map(({ code }) => code)).toStrictEqual(
      all.slice(7, 14),
    );
    expect(second.pageInfo).toStrictEqual({ page: 2, size: 7, total: 40 });

    const past = await read({
      ...where(EVERY_ROW),
      pagination: { page: 9, size: 7 },
    });

    expect(past).toStrictEqual({
      meanders: [],
      pageInfo: { page: 9, size: 7, total: 40 },
    });
  });

  it("gives each meander its shape and the values of the selected attributes", async () => {
    expect.hasAssertions();

    const { meanders } = await read({
      ...where(EVERY_ROW),
      selecting: { attributes: ["dot-count", "pattern", "chain"] },
    });
    const expected = inOrder(MEANDERS).map((meander) => ({
      attributes: [
        {
          slug: "dot-count",
          values: [String(numberOf(meander, "dot-count"))],
        },
        {
          slug: "pattern",
          values: meander.linked
            .filter((value) => optionsOf("pattern").includes(value))
            .toSorted(),
        },
        {
          slug: "chain",
          values: meander.linked.filter((value) => value === "chain"),
        },
      ],
      code: meander.code,
      columns: meander.columns,
      repeats: 1,
      rows: meander.rows,
    }));

    expect(meanders).toStrictEqual(expected);
  });

  it("sorts and selects an absent count as 0, apart from a selected value", async () => {
    expect.hasAssertions();

    const { meanders } = await read({
      ...where(EVERY_ROW),
      selecting: { attributes: ["turn-count", "rows-4"] },
      sorting: { facets: [{ field: "turn-count", order: "ASCENDING" }] },
    });
    const counts = meanders.map(({ attributes }) => attributes[0]?.values);
    const absent = MEANDERS.filter(
      (meander) => numberOf(meander, "turn-count") === 0,
    ).length;

    expect(absent).toBeGreaterThan(0);
    expect(counts.slice(0, absent)).toStrictEqual(
      Array.from({ length: absent }, () => ["0"]),
    );
    expect(counts.slice(absent)).not.toContainEqual(["0"]);
    for (const { attributes, rows } of meanders) {
      expect(attributes[1]?.values).toStrictEqual(rows === 4 ? ["rows-4"] : []);
    }
  });

  it("gives the same rows from Postgres and from the copies", async () => {
    expect.hasAssertions();

    const service = serviceOf(MeandersQueryService);
    const queries: GraphQLData<QueryInput>[] = [
      ...TREES.slice(0, 8).map(({ root }) => ({
        filtering: filteringOf({ and: [EVERY_ROW, root] }),
        pagination: { page: 2, size: 3 },
      })),
      {
        filtering: {
          root: {
            condition: {
              field: "rows",
              operator: ConditionOperator.IS,
              values: ["4"],
            },
          },
        },
        pagination: { page: 1, size: 9 },
        sorting: {
          facets: [{ field: "dot-count", order: SortOrder.DESCENDING }],
        },
      },
    ];

    for (const query of queries) {
      const { statement } = await service.compile([query]);

      await expect(fromCopies(statement)).resolves.toStrictEqual(
        await fromPostgres(statement),
      );
    }
  });

  it.each<[string, Record<string, unknown>, string]>([
    ["filter field", where({ and: [EVERY_ROW, is("nope", "1")] }), "nope"],
    ["filter value", where(is("pattern", "nope")), "nope"],
    ["value with a null byte", where(is("pattern", "ar\0cade")), "ar"],
    [
      "sort",
      {
        ...where(EVERY_ROW),
        sorting: { facets: [{ field: "no-sort", order: "ASCENDING" }] },
      },
      "no-sort",
    ],
    [
      "selection",
      { ...where(EVERY_ROW), selecting: { attributes: ["no-select"] } },
      "no-select",
    ],
  ])(
    "answers NOT_FOUND for an unknown %s, naming it",
    async (_case, query, slug) => {
      expect.hasAssertions();

      const body = await application.query(QUERY, { query });

      expect(body.errors?.[0]?.extensions?.code).toBe("NOT_FOUND");
      expect(body.errors?.[0]?.message).toContain(slug);
    },
  );

  it.each<[string, Record<string, unknown>, string]>([
    [
      "a value of another attribute",
      where(is("pattern", "closed-loop")),
      "closed-loop is not a value of pattern.",
    ],
    [
      "text that is no number",
      where(is("rows", "rows-4")),
      "rows-4 is not a number.",
    ],
    [
      "a list operator on a number",
      where(when("rows", "ALL_OF", "4")),
      "ALL_OF does not apply to rows.",
    ],
    [
      "a number operator on a category",
      where(when("pattern", "AT_LEAST", "1")),
      "AT_LEAST does not apply to pattern.",
    ],
    [
      "other as an exception",
      where(when("pattern", "ANY", "other")),
      "other is not a value of pattern.",
    ],
    [
      "a value as a field",
      where(is("alef-a", "alef-a")),
      "alef-a cannot be filtered by.",
    ],
    [
      "a root as a field",
      where(is("seed-root", "alef-a")),
      "seed-root cannot be filtered by.",
    ],
    ["no filter", { pagination }, "must filter by rows"],
    [
      "a filter that only excludes another attribute",
      where({ not: is("trait", "closed-loop") }),
      "must filter by rows",
    ],
    [
      "rows in one branch of an or",
      where({ or: [is("rows", "2"), is("trait", "closed-loop")] }),
      "must filter by rows",
    ],
    [
      "a view",
      { ...where(EVERY_ROW), viewing: { view: "arcade" } },
      "Meanderaw keeps no views",
    ],
    ["a blank value", where(is("rows", " ")), "blank"],
  ])("refuses %s as bad input", async (_case, query, message) => {
    expect.hasAssertions();

    const body = await application.query(QUERY, { query });

    expect(body.errors?.[0]?.extensions?.code).toBe("BAD_USER_INPUT");
    expect(body.errors?.[0]?.message).toContain(message);
  });

  it("refuses a second meanders field in one operation before reading", async () => {
    expect.hasAssertions();

    const body = await application.query(
      `query ($query: QueryInput!) {
        a: meanders(query: $query) { pageInfo { total } }
        b: meanders(query: $query) { pageInfo { total } }
      }`,
      { query: where(EVERY_ROW) },
    );

    expect(body.data).toBeUndefined();
    expect(body.errors?.map(({ message }) => message)).toStrictEqual([
      "One operation may ask for meanders once. Send each in an operation of its own.",
    ]);
  });

  it("answers each meanders operation of a list, refusing only one that asks twice", async () => {
    expect.hasAssertions();

    const field = "meanders(query: $query) { pageInfo { total } }";
    const variables = { query: where(EVERY_ROW) };
    const response = await fetch(application.endpoint, {
      body: JSON.stringify(
        [field, `a: ${field} b: ${field}`, field].map((fields) => ({
          query: `query ($query: QueryInput!) { ${fields} }`,
          variables,
        })),
      ),
      headers: { "content-type": "application/json" },
      method: "POST",
    });
    const total = {
      data: { meanders: { pageInfo: { total: expect.any(Number) as number } } },
    };

    await expect(response.json()).resolves.toStrictEqual([
      total,
      { errors: [expect.anything()] },
      total,
    ]);
  });

  it("counts a meander under each of its patterns, once in the total", async () => {
    expect.hasAssertions();

    const { groups, meanders, pageInfo } = await readGroups({
      ...where(EVERY_ROW),
      grouping: { facets: ["pattern"] },
    });
    const sum = groups?.headings.reduce((all, { count }) => all + count, 0);

    expect(meanders).toBeNull();
    expect(pageInfo.total).toBe(MEANDERS.length);
    expect(sum).toBeGreaterThan(MEANDERS.length);
    expect(groups?.headings[0]).toStrictEqual({
      count: MEANDERS.filter((meander) => held(meander).has(FIRST_RANKED))
        .length,
      filter: `pattern/${FIRST_RANKED}`,
      metrics: [],
      name: "Chain",
      note: "Linked",
    });
    expect(groups?.headings.at(-1)).toStrictEqual({
      count: 4,
      filter: "pattern/other",
      metrics: [],
      name: "Other",
      note: null,
    });
  });

  it("counts a meander once in a total though it holds two values", async () => {
    expect.hasAssertions();

    const both = MEANDERS.filter(
      ({ linked }) => linked.includes("alef-a") && linked.includes("alef-b"),
    );
    const grouped = { ...where(EVERY_ROW), grouping: { facets: ["letter"] } };

    expect(both.length).toBeGreaterThan(0);
    await expect(totalOf(grouped)).resolves.toBe(MEANDERS.length);
    await expect(listed(grouped)).resolves.toStrictEqual(
      headingsOf(MEANDERS, "letter"),
    );
  });

  it.each(GROUPINGS)(
    "groups as the plain evaluator does for grouping $index",
    async ({ facets, random, root }) => {
      expect.hasAssertions();

      const filter = { and: [EVERY_ROW, root] };
      const query = { ...where(filter), grouping: { facets } };
      let members = MEANDERS.filter((meander) => holds(filter, meander));
      const path: string[] = [];

      for (const facet of facets) {
        const expected = headingsOf(members, facet);
        const { groups, meanders, pageInfo } = await readGroups({
          ...query,
          path,
        });

        expect(meanders).toBeNull();
        expect(pageInfo.total).toBe(members.length);
        expect(groups?.pageInfo.total).toBe(expected.length);
        expect(
          groups?.headings.map(({ count, filter: heading }) => ({
            count,
            filter: heading,
          })),
        ).toStrictEqual(expected);

        const opened = expected[random(expected.length)]?.filter;
        if (opened === undefined) return;

        const value = opened.slice(facet.length + 1);
        members = members.filter((meander) => isUnder(meander, facet, value));
        path.push(opened);
      }

      const leaf = await readGroups({ ...query, path });

      expect(leaf.groups).toBeNull();
      expect(leaf.meanders?.map(({ code }) => code)).toStrictEqual(
        inOrder(members).map(({ code }) => code),
      );
      expect(leaf.pageInfo.total).toBe(members.length);
    },
  );

  it.each([...PATTERNS, "other"])(
    "opens as many as each heading counts, three facets beneath pattern/%s",
    async (pattern) => {
      expect.hasAssertions();

      const query = {
        ...where(EVERY_ROW),
        grouping: { facets: ["pattern", "dot-count", "trait"] },
      };
      const first = `pattern/${pattern}`;
      const roots = await listed(query);
      const seconds = await listed({ ...query, path: [first] });

      await expect(totalOf({ ...query, path: [first] })).resolves.toBe(
        roots.find(({ filter }) => filter === first)?.count,
      );

      for (const second of seconds) {
        const path = [first, second.filter];

        await expect(totalOf({ ...query, path })).resolves.toBe(second.count);

        for (const third of await listed({ ...query, path })) {
          await expect(
            totalOf({ ...query, path: [...path, third.filter] }),
          ).resolves.toBe(third.count);
        }
      }
    },
  );

  it("lists a category's values, then Other", async () => {
    expect.hasAssertions();

    const headings = await listed({
      ...where(EVERY_ROW),
      grouping: { facets: ["letter"] },
    });

    expect(headings.map(({ filter }) => filter)).toStrictEqual([
      "letter/alef-a",
      "letter/alef-b",
      "letter/other",
    ]);
  });

  it("names a number's heading by its number, absent counts under 0", async () => {
    expect.hasAssertions();

    const { groups } = await readGroups({
      ...where(EVERY_ROW),
      grouping: { facets: ["dot-count"] },
    });

    expect(groups?.headings[0]).toStrictEqual({
      count: MEANDERS.filter((meander) => numberOf(meander, "dot-count") === 0)
        .length,
      filter: "dot-count/0",
      metrics: [],
      name: "0",
      note: null,
    });
  });

  it("opens a fraction's heading by its path, whose slug holds no dot", async () => {
    expect.hasAssertions();

    const grouped = { ...where(EVERY_ROW), grouping: { facets: ["share"] } };
    const { groups } = await readGroups(grouped);

    expect(
      groups?.headings.map(({ count, filter, name }) => [filter, name, count]),
    ).toStrictEqual([
      ["share/0", "0", MEANDERS.length - 1],
      ["share/0-5", "0.5", 1],
    ]);
    await expect(totalOf({ ...grouped, path: ["share/0-5"] })).resolves.toBe(1);
    await expect(totalOf({ ...grouped, path: ["share/0"] })).resolves.toBe(
      MEANDERS.length - 1,
    );
  });

  it("groups by a root as by its fields, in order", async () => {
    expect.hasAssertions();

    const query = {
      ...where(EVERY_ROW),
      grouping: { facets: ["counts-root"] },
    };
    let members: readonly Seeded[] = MEANDERS;
    const path: string[] = [];

    // A path deeper than the one facet sent.
    for (const facet of COUNTS) {
      const expected = headingsOf(members, facet);

      await expect(listed({ ...query, path })).resolves.toStrictEqual(expected);

      const opened = expected[0]?.filter ?? "";
      const value = opened.slice(facet.length + 1);
      members = members.filter((meander) => isUnder(meander, facet, value));
      path.push(opened);
    }

    const leaf = await readGroups({ ...query, path });

    expect(leaf.meanders?.map(({ code }) => code)).toStrictEqual(
      inOrder(members).map(({ code }) => code),
    );
  });

  it("sorts by a root as by its sortable fields, in order", async () => {
    expect.hasAssertions();

    const sorted = async (...fields: string[]): Promise<string[]> =>
      codesOf({
        ...where(EVERY_ROW),
        sorting: {
          facets: fields.map((field) => ({ field, order: "DESCENDING" })),
        },
      });
    const byRoot = await sorted("counts-root");

    expect(byRoot).toStrictEqual(await sorted("turn-count", "dot-count"));
    expect(byRoot).not.toStrictEqual(await sorted("dot-count", "turn-count"));
  });

  it.each(PATTERNS)("finds exactly the %s meanders by it", async (pattern) => {
    expect.hasAssertions();

    const root: Node = { and: [EVERY_ROW, is("pattern", pattern)] };

    await expect(codesOf(where(root))).resolves.toStrictEqual(kept(root));
  });

  it.each<[string, Node, Node]>([
    // Every meander with a glyph has a pattern, so `pattern` stands for both.
    [
      "any value of a root's categories",
      when("seed-root", "ANY"),
      when("pattern", "ANY"),
    ],
    [
      "any value of another root's category",
      when("seed-shapes", "ANY"),
      when("letter", "ANY"),
    ],
    [
      "a root with exceptions, hidden under the category listing them",
      when("seed-root", "ANY", "fret"),
      { and: [when("pattern", "ANY"), { not: is("pattern", "fret") }] },
    ],
    [
      "no value of a root",
      { not: when("counts-root", "ANY") },
      { not: when("trait", "ANY") },
    ],
  ])("filters by %s, rows kept", async (_case, root, plain) => {
    expect.hasAssertions();

    await expect(
      codesOf(where({ and: [EVERY_ROW, root] })),
    ).resolves.toStrictEqual(kept({ and: [EVERY_ROW, plain] }));
  });

  it.each<[string, Node, string]>([
    [
      "with no condition on rows",
      when("seed-root", "ANY"),
      "A query must filter by rows",
    ],
    [
      "excepting a value it does not list",
      { and: [EVERY_ROW, when("seed-root", "ANY", "closed-loop")] },
      "closed-loop is not a value of",
    ],
    [
      "compared other than by any",
      { and: [EVERY_ROW, is("seed-root", "fret")] },
      "seed-root cannot be filtered by.",
    ],
  ])("refuses a root's filter %s", async (_case, root, message) => {
    expect.hasAssertions();

    const body = await application.query(QUERY, { query: where(root) });

    expect(body.errors?.[0]?.message).toContain(message);
    expect(body.errors?.[0]?.extensions?.code).toBe("BAD_USER_INPUT");
  });

  it("counts a root's filter as sent against the filter limit", async () => {
    expect.hasAssertions();

    // The limit exactly: the tree's root, three conditions of no value and the
    // rest of one. The root written out would pass it.
    const full: Node = {
      and: [
        EVERY_ROW,
        when("seed-root", "ANY"),
        ...Array.from({ length: (FILTER_MAXIMUM_NODES - 4) / 2 }, () =>
          when("rows", "AT_LEAST", "1"),
        ),
        when("columns", "ANY"),
      ],
    };

    await expect(codesOf(where(full))).resolves.toStrictEqual(
      kept(when("pattern", "ANY")),
    );
  });

  it("counts the facets a reader sends against the limit, not a root's", async () => {
    expect.hasAssertions();

    const facets = ["counts-root", ...Array.from({ length: 7 }, () => "rows")];
    const { groups } = await readGroups({
      ...where(EVERY_ROW),
      grouping: { facets },
    });

    expect(groups?.headings.length).toBeGreaterThan(0);

    const body = await application.query(GROUP_QUERY, {
      query: {
        ...where(EVERY_ROW),
        grouping: { facets: [...facets, "rows"] },
      },
    });

    expect(body.errors?.[0]?.extensions?.code).toBe("BAD_USER_INPUT");
  });

  it("pages the headings, empty past the end with both totals", async () => {
    expect.hasAssertions();

    const query = {
      ...where(EVERY_ROW),
      grouping: { facets: ["pattern"] },
    };
    const all = headingsOf(MEANDERS, "pattern");
    const second = { ...query, pagination: { page: 2, size: 5 } };
    const past = await readGroups({
      ...query,
      pagination: { page: 9, size: 5 },
    });

    await expect(listed(second)).resolves.toStrictEqual(all.slice(5, 10));
    expect(past).toStrictEqual({
      groups: {
        headings: [],
        pageInfo: { page: 9, size: 5, total: all.length },
      },
      meanders: null,
      pageInfo: { page: 9, size: 5, total: MEANDERS.length },
    });
  });

  it("opens a value with no meanders as an empty page", async () => {
    expect.hasAssertions();

    const path = ["columns/4"];
    const info = { page: 1, size: 100, total: 0 };

    await expect(
      readGroups({
        ...where(EVERY_ROW),
        grouping: { facets: ["columns"] },
        path,
      }),
    ).resolves.toStrictEqual({ groups: null, meanders: [], pageInfo: info });
    await expect(
      readGroups({
        ...where(EVERY_ROW),
        grouping: { facets: ["columns", "pattern"] },
        path,
      }),
    ).resolves.toStrictEqual({
      groups: { headings: [], pageInfo: info },
      meanders: null,
      pageInfo: info,
    });
  });

  it.each<[string, Record<string, unknown>, string[][]]>([
    [
      "the headings",
      { grouping: { facets: ["pattern", "rows"] } },
      [["pattern/arcade"], ["pattern/bars"], ["pattern/other"]],
    ],
    [
      "a category's headings, one path holding nothing",
      { grouping: { facets: ["columns", "pattern"] } },
      [["columns/3"], ["columns/4"], ["columns/1"]],
    ],
    [
      "a second page of headings",
      {
        grouping: { facets: ["columns", "pattern"] },
        pagination: { page: 2, size: 4 },
      },
      [["columns/1"], ["columns/2"]],
    ],
    [
      // Some meanders hold two patterns.
      "the meanders",
      {
        grouping: { facets: ["pattern"] },
        selecting: { attributes: ["dot-count", "pattern"] },
        sorting: { facets: [{ field: "dot-count", order: "DESCENDING" }] },
      },
      PATTERNS.map((pattern) => [`pattern/${pattern}`]),
    ],
    [
      "a second page of meanders two levels deep",
      {
        grouping: { facets: ["rows", "columns"] },
        pagination: { page: 2, size: 3 },
      },
      [
        ["rows/2", "columns/1"],
        ["rows/4", "columns/3"],
        ["rows/4", "columns/4"],
      ],
    ],
    ["the unopened path", { grouping: { facets: ["rows"] } }, [[]]],
  ])(
    "answers %s of several paths as of each alone",
    async (_case, part, paths) => {
      expect.hasAssertions();

      const query = { ...where(EVERY_ROW), ...part };
      const together = await application.query(PATHS_QUERY, { paths, query });
      const alone = await Promise.all(
        paths.map(async (path) =>
          application.query(PATH_QUERY, { query: { ...query, path } }),
        ),
      );

      expect(together.errors).toBeUndefined();
      expect(together.data).toStrictEqual({
        meandersByPath: alone.map(({ data }) => data?.["meanders"]),
      });
    },
  );

  it.each<[string, Record<string, unknown>, string[][], string]>([
    [
      "several depths",
      {},
      [["rows/2"], ["rows/2", "columns/1"]],
      "must be equally deep",
    ],
    ["no path", {}, [], "1 to 32 paths"],
    ["one twice", {}, [["rows/2"], ["rows/2"]], "must differ"],
    [
      "too many rows",
      { pagination: { page: 1, size: 12_501 } },
      [["rows/2"], ["rows/4"]],
      "at most 25000 rows",
    ],
    ["a path beside them", { path: ["rows/2"] }, [["rows/4"]], "not both"],
    ["a bad path among them", {}, [["rows/2"], ["columns/1"]], "columns/1"],
  ])("refuses paths of %s", async (_case, part, paths, message) => {
    expect.hasAssertions();

    const body = await application.query(PATHS_QUERY, {
      paths,
      query: {
        ...where(EVERY_ROW),
        grouping: { facets: ["rows", "columns"] },
        ...part,
      },
    });

    expect(body.errors?.[0]?.extensions?.code).toBe("BAD_USER_INPUT");
    expect(body.errors?.[0]?.message).toContain(message);
  });

  it.each<[string, Record<string, unknown>, string]>([
    ["facet", { grouping: { facets: ["no-facet"] } }, "no-facet"],
    [
      "deeper facet",
      { grouping: { facets: ["rows", "no-facet"] } },
      "no-facet",
    ],
    [
      "path step",
      { grouping: { facets: ["pattern"] }, path: ["pattern/nope"] },
      "nope",
    ],
    [
      "path group",
      { grouping: { facets: ["rows"] }, path: ["nope/2"] },
      "nope",
    ],
  ])(
    "answers NOT_FOUND for an unknown %s of a grouping, naming it",
    async (_case, part, slug) => {
      expect.hasAssertions();

      const body = await application.query(GROUP_QUERY, {
        query: { ...where(EVERY_ROW), ...part },
      });

      expect(body.errors?.[0]?.extensions?.code).toBe("NOT_FOUND");
      expect(body.errors?.[0]?.message).toContain(slug);
    },
  );

  it.each<[string, Record<string, unknown>, string]>([
    [
      "a value as a facet",
      { grouping: { facets: ["alef-a"] } },
      "alef-a cannot be grouped by.",
    ],
    [
      "a path deeper than the grouping",
      { grouping: { facets: ["rows"] }, path: ["rows/2", "rows/4"] },
      "A path cannot be deeper than the grouping facets.",
    ],
    [
      "a path step outside its facet's field",
      { grouping: { facets: ["pattern"] }, path: ["pattern/alef-a"] },
      "alef-a is not a heading of pattern.",
    ],
    [
      "a path step of another facet",
      { grouping: { facets: ["pattern"] }, path: ["rows/2"] },
      "rows/2 is not a heading of pattern.",
    ],
    [
      "a facet's own field as its heading",
      { grouping: { facets: ["rows"] }, path: ["rows/rows"] },
      "rows is not a heading of rows.",
    ],
    [
      "Other of a number",
      { grouping: { facets: ["dot-count"] }, path: ["dot-count/other"] },
      "other is not a heading of dot-count.",
    ],
    [
      "a root with nothing to sort by",
      { sorting: { facets: [{ field: "seed-shapes", order: "ASCENDING" }] } },
      "seed-shapes cannot be sorted by.",
    ],
  ])("refuses %s as bad input", async (_case, part, message) => {
    expect.hasAssertions();

    const body = await application.query(GROUP_QUERY, {
      query: { ...where(EVERY_ROW), ...part },
    });

    expect(body.errors?.[0]?.extensions?.code).toBe("BAD_USER_INPUT");
    expect(body.errors?.[0]?.message).toContain(message);
  });

  it.each<[string, Partial<GraphQLData<QueryInput>>]>([
    ["root headings", { grouping: { facets: ["pattern"] } }],
    [
      "headings beneath Other",
      {
        grouping: { facets: ["pattern", "dot-count"] },
        path: ["pattern/other"],
      },
    ],
    [
      "the meanders of an opened 0",
      { grouping: { facets: ["dot-count"] }, path: ["dot-count/0"] },
    ],
    ["a number's headings", { grouping: { facets: ["share"] } }],
  ])(
    "gives the same %s from Postgres and from the copies",
    async (_case, part) => {
      expect.hasAssertions();

      const service = application.database.module.get(MeandersQueryService, {
        strict: false,
      });
      const { statement } = await service.compile([
        {
          filtering: {
            root: {
              condition: {
                field: "rows",
                operator: ConditionOperator.ANY,
                values: [],
              },
            },
          },
          pagination,
          ...part,
        },
      ]);

      await expect(fromCopies(statement)).resolves.toStrictEqual(
        await fromPostgres(statement),
      );
    },
  );

  it("draws each meander from 1 to 24 repeats across", async () => {
    expect.hasAssertions();

    const draw = async (repeats: number): Promise<unknown> =>
      application.query(
        `query ($query: QueryInput!) { meanders(query: $query) { meanders { svg(repeats: ${String(repeats)}) } } }`,
        { query: { ...where(EVERY_ROW), pagination: { page: 1, size: 1 } } },
      );

    await expect(draw(24)).resolves.not.toHaveProperty("errors");
    await expect(draw(25)).resolves.toMatchObject({
      errors: [{ message: expect.stringContaining("from 1 to 24") as string }],
    });
  });
});
