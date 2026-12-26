import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import { ConditionOperator, SortOrder } from "@codebase/interface";
import { Meander } from "@codebase/meanderaw-db";
import { queryAnalytical } from "@codebase/persistence";

import { linkMeander, saveAttributes } from "../../../testing/attribute-seed";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startMeanderawApplication,
  takeOverIngest,
} from "../../../testing/meanderaw-application";

import { MeandersQueryModule } from "./meanders-query.module";
import { MeandersQueryService } from "./meanders-query.service";
import { FilteringSqlService } from "./modules/filtering-sql/filtering-sql.service";
import { QueryLookupService } from "./modules/query-lookup/query-lookup.service";

import type { MeanderawApplication } from "../../../testing/meanderaw-application";
import type { SqlStatement } from "./modules/query-lookup/query-lookup.types";
import type { GraphQLData, QueryInput } from "@codebase/interface";
import type { Type } from "@nestjs/common";

/** A filter node as a request writes it. */
interface Node {
  and?: Node[];
  condition?: { field: string; operator: "IS"; values: string[] };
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

/** What a meander holds: its values, and each value's field. */
const held = ({ linked }: Seeded): Set<string> =>
  new Set([
    ...linked,
    ...TREE.filter(([, values]) =>
      values.some((value) => linked.includes(value)),
    ).map(([field]) => field),
  ]);

/** By rows, columns, then Code: the order of an unsorted query. */
const inOrder = (meanders: readonly Seeded[]): Seeded[] =>
  meanders.toSorted(
    (left, right) =>
      left.rows - right.rows ||
      left.columns - right.columns ||
      left.code.localeCompare(right.code),
  );

/** The plain reading of a filter tree. */
const holds = (node: Node, tags: ReadonlySet<string>): boolean => {
  if (node.and) return node.and.every((child) => holds(child, tags));
  if (node.or) return node.or.some((child) => holds(child, tags));
  if (node.not) return !holds(node.not, tags);

  return node.condition?.values.some((value) => tags.has(value)) ?? false;
};

/** The codes the evaluator keeps, in order. */
const kept = (node: Node): string[] =>
  inOrder(MEANDERS.filter((meander) => holds(node, held(meander)))).map(
    ({ code }) => code,
  );

const is = (field: string, ...values: string[]): Node => ({
  condition: { field, operator: "IS", values },
});

/** Every meander, as a required filter must still name its values. */
const EVERY_ROW = is("rows", "rows");

const CONDITIONS = [
  is("rows", "rows-2"),
  is("rows-4", "rows-4"),
  is("columns", "columns-1", "columns-3"),
  is("dot-count", "dot-count-2"),
  is("dot-count", "dot-count"),
  is("pattern", "arcade", "bars", "boxes", "chain"),
  is("pattern", "pattern"),
  is("trait", "closed-loop"),
  is("letter", "letter"),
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

/** The one value ranked ahead of the rest. */
const FIRST_RANKED = "chain";

/** The number a meander holds of a field, an absent one 0. */
const numberOf = (meander: Seeded, field: string): number =>
  Number(
    meander.linked
      .find((slug) => slug.startsWith(`${field}-`))
      ?.slice(field.length + 1) ?? 0,
  );

/** A field's values. */
const optionsOf = (level: string): readonly string[] =>
  TREE.find(([field]) => field === level)?.[1] ?? [];

/** Whether a meander sits under the heading `level/value`. */
const isUnder = (meander: Seeded, level: string, value: string): boolean =>
  value === "other"
    ? !optionsOf(level).some((option) => held(meander).has(option))
    : held(meander).has(value);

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

/** The plain reading of a level: each heading holding any meander. */
const headingsOf = (
  members: readonly Seeded[],
  level: string,
): { count: number; filter: string }[] =>
  [...optionsOf(level).toSorted(compare), "other"].flatMap((value) => {
    const count = members.filter((meander) =>
      isUnder(meander, level, value),
    ).length;

    return count === 0 ? [] : [{ count, filter: `${level}/${value}` }];
  });

const GROUPABLE = TREE.map(([field]) => field);

/** Random groupings of one to three levels, each beside a random filter. */
const GROUPINGS = Array.from({ length: 24 }, (_, index) => {
  const random = randomFrom(index * 193 + 11);
  const levels = Array.from(
    { length: 1 + (index % 3) },
    () => GROUPABLE[random(GROUPABLE.length)] ?? "rows",
  );

  return { index, levels, random, root: tree(randomFrom(index * 57 + 5), 2) };
});

/** A tree as the service takes it: operator values. */
const filteringOf = (
  root: Node,
): NonNullable<GraphQLData<QueryInput>["filtering"]> =>
  JSON.parse(
    JSON.stringify({ root }).replaceAll(`"IS"`, `"${ConditionOperator.IS}"`),
  ) as NonNullable<GraphQLData<QueryInput>["filtering"]>;

const pagination = { page: 1, size: 100 };
const where = (root: Node): Record<string, unknown> => ({
  filtering: { root },
  pagination,
});

/** Serves the `meanders` query over HTTP from a migrated Postgres and its copies. */
describe("meanders query end-to-end suite", () => {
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

  /** A level's headings as their filters and counts. */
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
      await queryAnalytical(
        application.database.dataSource,
        statement,
        statement.parameters,
      ),
    );

  const serviceOf = <Service>(token: Type<Service>): Service =>
    application.database.module.get(token, { strict: false });

  beforeAll(async () => {
    application = await startMeanderawApplication([MeandersQueryModule]);
    const { database } = application;
    const ingest = await takeOverIngest(database);
    const ids = await saveAttributes(
      database,
      TREE.map(([slug, values]) => ({
        isFilterRequired: slug === "rows",
        isGroupable: true,
        isSortable: ["columns", "dot-count", "rows", "turn-count"].includes(
          slug,
        ),
        slug,
        values: values.map((value) => {
          const number = /-(\d)$/.exec(value)?.[1];

          return {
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
    ["is any of", is("rows", "rows-2", "rows-4")],
    ["is none of", { not: is("rows", "rows-4") }],
    [
      "is none of beside other rules",
      {
        and: [
          { not: is("rows", "rows-2") },
          is("trait", "closed-loop"),
          { not: is("dot-count", "dot-count-1") },
        ],
      },
    ],
    [
      "either of two rows rules",
      { or: [is("rows", "rows-4"), { not: is("rows", "rows-4") }] },
    ],
  ])("answers the site's %s on rows", async (_case, root) => {
    expect.hasAssertions();

    await expect(codesOf(where({ and: [root] }))).resolves.toStrictEqual(
      kept(root),
    );
  });

  it.each<[string, readonly (readonly [string, SortOrder])[]]>([
    ["ascending", [["dot-count", SortOrder.ASCENDING]]],
    ["descending", [["dot-count", SortOrder.DESCENDING]]],
    [
      "on two levels",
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
    async (_case, levels) => {
      expect.hasAssertions();

      const expected = inOrder(MEANDERS)
        .toSorted((left, right) => {
          for (const [field, order] of levels) {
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
            levels: levels.map(([field, order]) => ({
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
      sorting: { levels: [{ field: "turn-count", order: "ASCENDING" }] },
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
              values: ["rows-4"],
            },
          },
        },
        pagination: { page: 1, size: 9 },
        sorting: {
          levels: [{ field: "dot-count", order: SortOrder.DESCENDING }],
        },
      },
    ];

    for (const query of queries) {
      const { statement } = await service.compile(query);

      await expect(fromCopies(statement)).resolves.toStrictEqual(
        await fromPostgres(statement),
      );
    }
  });

  it.each<[string, Record<string, unknown>, string]>([
    ["filter field", where({ and: [EVERY_ROW, is("nope", "rows")] }), "nope"],
    ["filter value", where(is("rows", "rows-9")), "rows-9"],
    ["value with a null byte", where(is("rows", "ro\0ws")), "ro"],
    [
      "sort",
      {
        ...where(EVERY_ROW),
        sorting: { levels: [{ field: "no-sort", order: "ASCENDING" }] },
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
      where(is("rows", "closed-loop")),
      "closed-loop is not a value of rows.",
    ],
    ["no filter", { pagination }, "must filter by rows"],
    [
      "a filter that only excludes another attribute",
      where({ not: is("trait", "closed-loop") }),
      "must filter by rows",
    ],
    [
      "rows in one branch of an or",
      where({ or: [is("rows", "rows-2"), is("trait", "closed-loop")] }),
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
      "One operation may ask for meanders once. Send each in its own request.",
    ]);
  });

  it.each<[string, Node]>([
    [
      "one row value and another field",
      { and: [is("rows", "rows-4"), is("trait", "closed-loop")] },
    ],
    [
      "either row value beside another condition",
      {
        and: [
          { or: [is("rows", "rows-2"), is("rows", "rows-4")] },
          is("trait", "closed-loop"),
        ],
      },
    ],
  ])(
    "semi joins the meanders of %s, the same on both engines",
    async (_case, root) => {
      expect.hasAssertions();

      const { statement } = await serviceOf(MeandersQueryService).compile({
        filtering: filteringOf(root),
        pagination,
      });
      const expected = kept(root);

      expect(statement.sql).toContain(`as "driver"`);
      expect(expected.length).toBeGreaterThan(0);
      await expect(codesOf(where(root))).resolves.toStrictEqual(expected);
      await expect(fromCopies(statement)).resolves.toStrictEqual(
        await fromPostgres(statement),
      );
    },
  );

  it("tests more sets of values than a 32-bit integer has bits", async () => {
    expect.hasAssertions();

    const sets = [
      ...PATTERNS.map((pattern) => [pattern]),
      ...PATTERNS.flatMap((left, index) =>
        PATTERNS.slice(index + 1).map((right) => [left, right]),
      ),
    ];
    const conditions = sets.map((values) => is("pattern", ...values));
    // Each set takes a bit in the order the tree names it, so the last two,
    // which alone decide, take the highest.
    const [last = EVERY_ROW, beforeLast = EVERY_ROW] = conditions.toReversed();
    const root = {
      and: [
        EVERY_ROW,
        {
          or: [
            ...conditions.map((condition) => ({
              and: [condition, { not: condition }],
            })),
            { and: [last, { not: beforeLast }] },
          ],
        },
      ],
    };
    const catalog = await serviceOf(QueryLookupService).readAttributes([
      "rows",
      "pattern",
      ...PATTERNS,
    ]);
    const statement = {
      ...serviceOf(FilteringSqlService).compile(
        filteringOf(root).root,
        catalog,
      ),
      sort: [`"id"`] as const,
    };
    const rows = (await fromCopies(statement)) as { id: string }[];
    const meanders = await application.database.repository(Meander).find();
    const codes = new Map(meanders.map(({ code, id }) => [id, code]));

    expect(sets.length).toBeGreaterThan(32);
    expect(rows.map(({ id }) => codes.get(id)).toSorted()).toStrictEqual(
      kept(root).toSorted(),
    );
    expect(rows.length).toBeGreaterThan(0);
    await expect(fromPostgres(statement)).resolves.toStrictEqual(rows);
  });

  it("counts a meander under each of its patterns, once in the total", async () => {
    expect.hasAssertions();

    const { groups, meanders, pageInfo } = await readGroups({
      ...where(EVERY_ROW),
      grouping: { levels: ["pattern"] },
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
      name: FIRST_RANKED,
      note: null,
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
    const grouped = { ...where(EVERY_ROW), grouping: { levels: ["letter"] } };

    expect(both.length).toBeGreaterThan(0);
    await expect(totalOf(grouped)).resolves.toBe(MEANDERS.length);
    await expect(listed(grouped)).resolves.toStrictEqual(
      headingsOf(MEANDERS, "letter"),
    );
  });

  it.each(GROUPINGS)(
    "groups as the plain evaluator does for grouping $index",
    async ({ levels, random, root }) => {
      expect.hasAssertions();

      const filter = { and: [EVERY_ROW, root] };
      const query = { ...where(filter), grouping: { levels } };
      let members = MEANDERS.filter((meander) => holds(filter, held(meander)));
      const path: string[] = [];

      for (const level of levels) {
        const expected = headingsOf(members, level);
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

        const value = opened.slice(level.length + 1);
        members = members.filter((meander) => isUnder(meander, level, value));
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
    "opens as many as each heading counts, three levels beneath pattern/%s",
    async (pattern) => {
      expect.hasAssertions();

      const query = {
        ...where(EVERY_ROW),
        grouping: { levels: ["pattern", "dot-count", "trait"] },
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

  it.each<[string, string[], string[]]>([
    [
      "no chosen heading",
      [],
      ["letter/alef-a", "letter/alef-b", "letter/other"],
    ],
    [
      "chosen headings",
      ["letter/alef-b", "letter/other"],
      ["letter/alef-b", "letter/other"],
    ],
    ["only Other left out", ["letter/alef-a"], ["letter/alef-a"]],
  ])("lists a level with %s", async (_case, filters, expected) => {
    expect.hasAssertions();

    const headings = await listed({
      ...where(EVERY_ROW),
      grouping: { filters, levels: ["letter"] },
    });

    expect(headings.map(({ filter }) => filter)).toStrictEqual(expected);
  });

  it("pages the headings, empty past the end with both totals", async () => {
    expect.hasAssertions();

    const query = {
      ...where(EVERY_ROW),
      grouping: { levels: ["pattern"] },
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

    const path = ["columns/columns-4"];
    const info = { page: 1, size: 100, total: 0 };

    await expect(
      readGroups({
        ...where(EVERY_ROW),
        grouping: { levels: ["columns"] },
        path,
      }),
    ).resolves.toStrictEqual({ groups: null, meanders: [], pageInfo: info });
    await expect(
      readGroups({
        ...where(EVERY_ROW),
        grouping: { levels: ["columns", "pattern"] },
        path,
      }),
    ).resolves.toStrictEqual({
      groups: { headings: [], pageInfo: info },
      meanders: null,
      pageInfo: info,
    });
  });

  it.each<[string, Record<string, unknown>, string]>([
    ["level", { grouping: { levels: ["no-level"] } }, "no-level"],
    [
      "deeper level",
      { grouping: { levels: ["rows", "no-level"] } },
      "no-level",
    ],
    [
      "chosen heading",
      { grouping: { filters: ["rows/rows-9"], levels: ["rows"] } },
      "rows-9",
    ],
    [
      "path step",
      { grouping: { levels: ["rows"] }, path: ["rows/rows-9"] },
      "rows-9",
    ],
    [
      "path group",
      { grouping: { levels: ["rows"] }, path: ["nope/rows-2"] },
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
      "a value as a level",
      { grouping: { levels: ["alef-a"] } },
      "alef-a cannot be grouped by.",
    ],
    [
      "a path deeper than the grouping",
      { grouping: { levels: ["rows"] }, path: ["rows/rows-2", "rows/rows-4"] },
      "A path cannot be deeper than the grouping levels.",
    ],
    [
      "a path step outside its level's field",
      { grouping: { levels: ["pattern"] }, path: ["pattern/alef-a"] },
      "alef-a is not a heading of pattern.",
    ],
    [
      "a path step of another level",
      { grouping: { levels: ["pattern"] }, path: ["rows/rows-2"] },
      "rows/rows-2 is not a heading of pattern.",
    ],
    [
      "a level's own field as its heading",
      { grouping: { levels: ["rows"] }, path: ["rows/rows"] },
      "rows is not a heading of rows.",
    ],
    [
      "a chosen heading outside its level's field",
      { grouping: { filters: ["rows/alef-a"], levels: ["rows"] } },
      "alef-a is not a heading of rows.",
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
    ["root headings", { grouping: { levels: ["pattern"] } }],
    [
      "headings beneath Other",
      {
        grouping: { levels: ["pattern", "dot-count"] },
        path: ["pattern/other"],
      },
    ],
    [
      "chosen headings",
      {
        grouping: {
          filters: ["letter/alef-b", "letter/other"],
          levels: ["letter"],
        },
      },
    ],
    [
      "the meanders of an opened Other",
      { grouping: { levels: ["dot-count"] }, path: ["dot-count/other"] },
    ],
  ])(
    "gives the same %s from Postgres and from the copies",
    async (_case, part) => {
      expect.hasAssertions();

      const service = application.database.module.get(MeandersQueryService, {
        strict: false,
      });
      const { statement } = await service.compile({
        filtering: {
          root: {
            condition: {
              field: "rows",
              operator: ConditionOperator.IS,
              values: ["rows"],
            },
          },
        },
        pagination,
        ...part,
      });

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
