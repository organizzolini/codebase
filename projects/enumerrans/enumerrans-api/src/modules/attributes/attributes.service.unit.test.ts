import { getDataSourceToken } from "@nestjs/typeorm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  ATTRIBUTES,
  BUCKETS,
  BucketsService,
  FIELDS,
  MEASURES,
  METRICS,
  OEIS_SEQUENCES,
  ROOTS,
  TAGS,
} from "@codebase/enumerrans-core";
import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_LEVELS,
  QueryPathsService,
  QueryRootsService,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_LEVELS,
} from "@codebase/interface";
import {
  AnalyticalIngestService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LevelsService } from "../levels/levels.service";
import { NumbersCheckService } from "../numbers-query/modules/numbers-check/numbers-check.service";
import { FractionService } from "../numbers-query/modules/numbers-map/modules/fraction/fraction.service";
import { NumbersMapService } from "../numbers-query/modules/numbers-map/numbers-map.service";
import { NumbersPagingService } from "../numbers-query/modules/numbers-paging/numbers-paging.service";
import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import { NumbersService } from "../numbers/numbers.service";
import { RequestsService } from "../requests/requests.service";

import { AttributesService } from "./attributes.service";

import type { AttributeDefinition } from "./attributes.types";

/** The query bar's strips a row's flags offer it to. */
const stripsFor = ({
  isFilterable,
  isGroupable,
  isSelectable,
  isSortable,
}: AttributeDefinition): string[] =>
  Object.entries({
    filter: isFilterable,
    group: isGroupable,
    select: isSelectable,
    sort: isSortable,
  }).flatMap(([strip, isOffered]) => (isOffered ? [strip] : []));

const PROVIDERS = [
  BucketsService,
  FractionService,
  NumbersCheckService,
  NumbersMapService,
  NumbersPagingService,
  NumbersQueryService,
  RequestsService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
  QueryPathsService,
  QueryRootsService,
];

const statement = vi.fn<(sql: string) => unknown>();

/** The analytical session `AnalyticalIngestService.query` opens, its statement answered. */
const runner = {
  commitTransaction: vi.fn<() => void>(),
  query: (sql: string): unknown => {
    if (sql.startsWith("select (count(*)")) return statement(sql);

    return sql.startsWith("select * from") ? buckets(sql) : [];
  },
  release: vi.fn<() => void>(),
  rollbackTransaction: vi.fn<() => void>(),
  startTransaction: vi.fn<() => void>(),
};

/** Reads the snapshot the copies are at. */
const snapshot = vi.fn<() => Promise<unknown>>();

/** Each bucket set's rows, its second the numbers without a value. */
const buckets = vi.fn<(sql: string) => unknown>();

const build = async (): Promise<AttributesService> => {
  const { instance } = await buildTestingModule(AttributesService, {
    providers: [
      {
        provide: getDataSourceToken(),
        useValue: {
          createQueryRunner: (): typeof runner => runner,
          options: { schema: "enumerrans", type: "postgres" },
          query: snapshot,
        },
      },
      LevelsService,
      ...PROVIDERS,
      AnalyticalIngestService,
    ],
  });

  return instance;
};

/** Every tag held by two numbers, `sociable` by none. */
const counts = {
  ...Object.fromEntries(TAGS.map(({ slug }) => [slug, 2])),
  sociable: 0,
  total: 300,
};

const PAGE = { limit: 1, offset: 0 };

/** Whether the query runs rather than refuses. */
const isAccepted = async (work: () => unknown): Promise<boolean> => {
  try {
    await work();

    return true;
  } catch {
    return false;
  }
};

/** One row as a whole answer holds it, every field asked. */
const answered = async (
  service: AttributesService,
  slug: string,
): Promise<Record<string, unknown>> => ({
  ...service.findAll().attributes.find((candidate) => candidate.slug === slug),
  count: await service.countOf(slug),
  isDisabled: await service.isDisabled(slug),
});

/** The row of a slug, from the constants alone. */
const rowOf = async (slug: string): Promise<unknown> => {
  const service = await build();

  return service.findAll().attributes.find((row) => row.slug === slug);
};

/** Each value some attribute lists, once, in tag rank order. */
const VALUES: readonly string[] = TAGS.map(({ slug }) => slug).filter((slug) =>
  ATTRIBUTES.some(
    (attribute) =>
      "values" in attribute &&
      (attribute.values as readonly string[]).includes(slug),
  ),
);

/** The rows the API answers, in order. */
const ROWS = [
  ...ROOTS.map(({ slug }) => slug),
  ...ATTRIBUTES.map(({ slug }) => slug),
  ...VALUES,
];

/** Every value some condition could pick, and a number. */
const PICKS = [...TAGS.map(({ slug }) => slug), "other", "1", "10"];

describe(AttributesService, () => {
  let requestsService: RequestsService;
  let numbersService: NumbersService;
  let numbersCheckService: NumbersCheckService;
  let numbersQueryService: NumbersQueryService;

  beforeAll(async () => {
    ({ instance: requestsService } = await buildTestingModule(RequestsService, {
      providers: [QueryPathsService, QueryRootsService],
    }));
    ({ instance: numbersService } = await buildTestingModule(NumbersService, {
      providers: [
        { provide: getDataSourceToken(), useValue: {} },
        LevelsService,
        ...PROVIDERS,
        AnalyticalIngestService,
      ],
    }));
    ({ instance: numbersCheckService } = await buildTestingModule(
      NumbersCheckService,
      {
        providers: PROVIDERS,
      },
    ));
    ({ instance: numbersQueryService } = await buildTestingModule(
      NumbersQueryService,
      {
        providers: PROVIDERS,
      },
    ));
  });

  /** Whether a query can filter by the condition. */
  const isFilterable = async (condition: {
    field: string;
    operator: ConditionOperator;
    values: string[];
  }): Promise<boolean> =>
    isAccepted(() =>
      numbersCheckService.check({ filter: { condition }, page: PAGE }),
    );

  /** The operators some condition on the attribute is answered for. */
  const operatorsOf = async (field: string): Promise<ConditionOperator[]> => {
    const answered: ConditionOperator[] = [];
    for (const operator of Object.values(ConditionOperator)) {
      const picks =
        operator === ConditionOperator.BETWEEN ? [["1", "2"]] : PICKS;
      for (const values of picks.map((pick) => [pick].flat())) {
        if (await isFilterable({ field, operator, values })) {
          answered.push(operator);
          break;
        }
      }
    }

    return answered;
  };

  /** Whether a query can select the attribute. */
  const isSelectable = async (slug: string): Promise<boolean> =>
    isAccepted(() => numbersService.selectionOf({ attributes: [slug] }));

  /** The strips the statements answer, SELECT aside. */
  const stripsOf = async (
    slug: string,
    operators: readonly ConditionOperator[],
  ): Promise<string[]> => {
    const isGroupable = await isAccepted(() => {
      const { request } = requestsService.toQueryRequest([
        {
          grouping: { levels: [slug] },
          pagination: { page: 1, size: 1 },
        },
      ]);

      return numbersCheckService.check(request);
    });
    const isSortable = await isAccepted(async () =>
      numbersQueryService.compileNumbers({
        page: PAGE,
        sorting: [{ field: slug, order: "ascending" }],
      }),
    );

    return [
      // A value is picked through its attribute's condition.
      ...(operators.length > 0 || VALUES.includes(slug) ? ["filter"] : []),
      // A root groups by its attributes, so it is no level of its own.
      ...(isGroupable && !ROOTS.some((root) => root.slug === slug)
        ? ["group"]
        : []),
      ...(isSortable ? ["sort"] : []),
    ];
  };

  beforeEach(() => {
    statement.mockReset().mockReturnValue([counts]);
    snapshot.mockReset().mockResolvedValue([{ snapshot: "1" }]);
    buckets.mockReset().mockReturnValue(
      BUCKETS.flatMap(({ slug: set }) => [
        { count: 1, set, slug: "10" },
        { count: 1, set, slug: "other" },
      ]),
    );
  });

  it("answers every root, then every attribute, then each value once", async () => {
    const service = await build();
    const slugs = service.findAll().attributes.map(({ slug }) => slug);

    expect(slugs).toStrictEqual(ROWS);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("lists each attribute's values in the order the attribute has them", async () => {
    const service = await build();
    const slugs = service.findAll().attributes.map(({ slug }) => slug);

    for (const attribute of ATTRIBUTES) {
      // Hemi-perfect ranks after the multi-perfect values the spec puts it before.
      if (!("values" in attribute) || attribute.slug === "exact-ratio-type") {
        continue;
      }
      const listed: readonly string[] = attribute.values;

      expect(slugs.filter((slug) => listed.includes(slug))).toStrictEqual(
        listed,
      );
    }
  });

  it.each([
    [
      "a root",
      "perfection",
      {
        implies: [],
        isFilterable: false,
        isGroupable: false,
        isMultivalued: false,
        isSelectable: false,
        isSortable: false,
        operators: [],
        parents: [],
        valueType: null,
      },
    ],
    [
      "an attribute with listed values",
      "loop-type",
      {
        implies: [],
        isFilterable: true,
        isGroupable: true,
        isMultivalued: true,
        isSelectable: false,
        isSortable: false,
        operators: ["is", "all-of", "any"],
        parents: [{ order: 24, slug: "aliquot" }],
        valueType: "category",
      },
    ],
    [
      "a clean split on a scale",
      "abundance",
      {
        isFilterable: true,
        isGroupable: true,
        isMultivalued: false,
        isSelectable: false,
        isSortable: true,
      },
    ],
    [
      "a number attribute with steps",
      "divisor-count",
      {
        implies: [],
        isFilterable: true,
        isGroupable: true,
        isMultivalued: false,
        isSelectable: true,
        isSortable: true,
        operators: [
          "is",
          "between",
          "at-least",
          "at-most",
          "greater-than",
          "less-than",
          "any",
        ],
        valueType: "number",
      },
    ],
    [
      "a number attribute with none",
      "abundancy-numerator",
      {
        groupingSteps: [],
        isFilterable: true,
        isGroupable: false,
        isSelectable: true,
        isSortable: true,
      },
    ],
    [
      "a value under three attributes",
      "perfect",
      {
        implies: ["multi-perfect", "in-a-loop"],
        isFilterable: true,
        isGroupable: false,
        isMultivalued: false,
        isSelectable: true,
        isSortable: false,
        operators: [],
        parents: [
          { order: 2, slug: "exact-ratio-type" },
          { order: 2, slug: "abundance" },
          { order: 1, slug: "loop-type" },
        ],
        valueType: null,
      },
    ],
  ])("describes %s", async (_what, slug, facts) => {
    await expect(rowOf(slug)).resolves.toMatchObject(facts);
  });

  it("gives a number attribute its bucket sets as steps, read when asked", async () => {
    const service = await build();
    const steps =
      service.findAll().attributes.find(({ slug }) => slug === "divisor-count")
        ?.groupingSteps ?? [];

    expect(steps.map(({ slug }) => slug)).toStrictEqual([
      "divisor-count-by-10",
    ]);
    expect(buckets).not.toHaveBeenCalled();
    await expect(service.bucketed(steps)).resolves.toStrictEqual([
      {
        buckets: [
          { name: "10–19", slug: "10" },
          { name: "Other", slug: "other" },
        ],
        name: "Count of divisors by 10",
        note: "Count of divisors in steps of 10.",
        slug: "divisor-count-by-10",
      },
    ]);
    await expect(service.bucketed([])).resolves.toStrictEqual([]);
    expect(buckets).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/\norder by "set", "rank" is null, "rank"$/),
    );
    expect(statement).not.toHaveBeenCalled();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributesService, {
      providers: [
        { provide: getDataSourceToken(), useValue: {} },
        LevelsService,
        BucketsService,
        RequestsService,
        NumbersMapService,
        FractionService,
        NumbersQueryService,
        NumbersCheckService,
        NumbersPagingService,
        AnalyticalIngestService,
        QuerySqlFilteringService,
        QuerySqlGroupingService,
        QuerySqlPaginationService,
        QuerySqlSelectingService,
        QuerySqlSortingService,
        QueryPathsService,
        QueryRootsService,
      ],
    });

    expect(instance).toBeInstanceOf(AttributesService);
  });

  it("counts every value with one statement that ends in an order", async () => {
    const service = await build();

    await service.countOf("prime");
    await service.countOf("perfect");

    expect(statement).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/\norder by "total"$/),
    );
    expect(statement.mock.calls[0]?.[0]).toContain(
      `count(*) filter (where n."perfect")`,
    );
    expect(statement.mock.calls[0]?.[0]).not.toContain(`n."primality"`);
    expect(buckets).not.toHaveBeenCalled();
  });

  it("disables a value no number holds, and counts no root or attribute", async () => {
    const service = await build();

    await expect(answered(service, "sociable")).resolves.toMatchObject({
      count: 0,
      isDisabled: true,
    });
    await expect(answered(service, "prime")).resolves.toMatchObject({
      count: 2,
      isDisabled: false,
    });
    for (const slug of ["perfection", "abundance", "divisor-sum"]) {
      await expect(answered(service, slug)).resolves.toMatchObject({
        count: null,
        isDisabled: false,
      });
    }
  });

  it("answers what the constants settle without reading the database", async () => {
    const service = await build();

    service.findAll();
    await service.countOf("divisor-sum");
    await service.isDisabled("divisor-sum");
    await service.isDisabled("quasi-perfect");

    expect(snapshot).not.toHaveBeenCalled();
    expect(statement).not.toHaveBeenCalled();
    expect(buckets).not.toHaveBeenCalled();
  });

  it("reads the snapshot once for every count and bucket asked together", async () => {
    const service = await build();
    const { attributes } = service.findAll();

    await Promise.all(
      attributes.flatMap(({ groupingSteps, slug }) => [
        service.countOf(slug),
        service.isDisabled(slug),
        service.bucketed(groupingSteps),
      ]),
    );

    expect(snapshot).toHaveBeenCalledTimes(1);
    expect(statement).toHaveBeenCalledTimes(1);
    expect(buckets).toHaveBeenCalledTimes(1);
  });

  it.each([
    [
      "counts",
      statement,
      async (service: AttributesService) => service.countOf("prime"),
    ],
    [
      "buckets",
      buckets,
      async (service: AttributesService) =>
        service.bucketed([{ name: "", note: "", slug: "divisor-count-by-10" }]),
    ],
  ])(
    "builds the %s once per snapshot, and again after a failed build",
    async (_what, rows, ask) => {
      const service = await build();

      await Promise.all([ask(service), ask(service)]);
      await ask(service);

      expect(rows).toHaveBeenCalledTimes(1);

      snapshot.mockResolvedValue([{ snapshot: "2" }]);
      rows.mockImplementationOnce(() => {
        throw new Error("gone");
      });

      await expect(ask(service)).rejects.toThrow("gone");
      await expect(ask(service)).resolves.toBeDefined();
    },
  );

  it("tells everyone waiting on a failed build why it failed", async () => {
    snapshot.mockResolvedValue([{ snapshot: "7" }]);
    statement.mockImplementation(() => {
      throw new Error("gone");
    });
    const service = await build();
    const asked = await Promise.allSettled([
      service.countOf("sociable"),
      service.countOf("sociable"),
    ]);

    expect(asked).toMatchObject([
      { reason: { message: "gone" } },
      { reason: { message: "gone" } },
    ]);
  });

  it("carries the measures, metrics and sequences of the core constants", async () => {
    const service = await build();
    const { measures, metrics, oeis } = service.findAll();

    expect(measures).toHaveLength(MEASURES.length);
    expect(metrics).toHaveLength(METRICS.length);
    expect(oeis.map(({ id }) => id)).toStrictEqual(
      OEIS_SEQUENCES.map(({ id }) => id),
    );
  });

  // enumerrans-web may not import the core constants, so it checks its views against this file.
  it("publishes each level's strips for the web app's views", async () => {
    const service = await build();
    const lines = service
      .findAll()
      .attributes.flatMap((row) => [
        [row.slug, ...stripsFor(row)].join(" "),
        ...row.groupingSteps.map((step) => `${step.slug} filter group`),
      ]);

    await expect(`${lines.join("\n")}\n`).toMatchFileSnapshot(
      "../../../testing/attribute-strips.txt",
    );
  });

  it("carries each row's note and OEIS ids, a number's from its field", async () => {
    const service = await build();
    const { attributes } = service.findAll();
    const oeisOf = (slug: string): string[] | undefined =>
      attributes.find((attribute) => attribute.slug === slug)?.oeis;

    expect(attributes.every(({ note }) => note.length > 0)).toBe(true);
    expect(oeisOf("divisor-sum")).toStrictEqual(
      FIELDS.find(({ slug }) => slug === "divisor-sum")?.oeis,
    );
    expect(oeisOf("aliquot-fate")).toStrictEqual(
      TAGS.find(({ slug }) => slug === "aliquot-fate")?.oeis,
    );
    expect(oeisOf("perfect")).toStrictEqual(["A000396"]);
  });

  // One test each, since trying every pick on every attribute is slow.
  it.each(ROWS)(
    "lists exactly the operators and strips the statements answer for %s",
    async (slug) => {
      const service = await build();
      const { attributes } = service.findAll();
      const attribute = attributes.find((candidate) => candidate.slug === slug);
      const operators = await operatorsOf(slug);

      expect(attribute?.operators.toSorted()).toStrictEqual(operators);
      expect(
        attribute && stripsFor(attribute).filter((strip) => strip !== "select"),
      ).toStrictEqual(await stripsOf(slug, operators));
    },
  );

  it("offers SELECT only for an attribute a query can select", async () => {
    const service = await build();

    const { attributes } = service.findAll();

    for (const row of attributes) {
      if (!row.isSelectable) continue;

      await expect(isSelectable(row.slug)).resolves.toBe(true);
    }
  });

  it("tells the caps a query is held to, from the shared schema", async () => {
    const service = await build();
    const { limits } = service.findAll();

    expect(limits).toStrictEqual({
      filterNodes: FILTER_MAXIMUM_NODES,
      groupingLevels: GROUPING_MAXIMUM_LEVELS,
      selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
      sortingLevels: SORTING_MAXIMUM_LEVELS,
    });
  });

  it("marks the numbers a query selects when it names none", async () => {
    const service = await build();
    const selected = service
      .findAll()
      .attributes.filter(({ isSelectingDefault }) => isSelectingDefault);

    expect(selected.map(({ slug }) => slug)).toStrictEqual([
      "divisor-count",
      "divisor-sum",
      "aliquot-sum",
    ]);
  });
});
