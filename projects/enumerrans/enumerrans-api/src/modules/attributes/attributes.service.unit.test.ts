import { getDataSourceToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  BUCKETS,
  FIELDS,
  MEASURES,
  METRICS,
  OEIS_SEQUENCES,
  TAGS,
} from "@codebase/enumerrans-core";
import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
  GROUPING_MAXIMUM_LEVELS,
  QueryStrip,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_LEVELS,
} from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersCheckService } from "../numbers-query/modules/numbers-check/numbers-check.service";
import { NumbersMapService } from "../numbers-query/modules/numbers-map/numbers-map.service";
import { NumbersPagingService } from "../numbers-query/modules/numbers-paging/numbers-paging.service";
import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import { selectionOf } from "../numbers/numbers.utilities";

import { AttributesService } from "./attributes.service";

const statement = vi.fn<(sql: string) => unknown>();

/** The analytical session `queryAnalytical` opens, its statement answered. */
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

const check = new NumbersCheckService();
const numbersQuery = new NumbersQueryService(
  check,
  new NumbersMapService(new NumbersPagingService()),
);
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

/** One attribute as a whole answer holds it, every field asked. */
const answered = async (
  service: AttributesService,
  slug: string,
): Promise<Record<string, unknown>> => ({
  ...service.findAll().attributes.find((candidate) => candidate.slug === slug),
  buckets: await service.bucketsOf(slug),
  count: await service.countOf(slug),
  isDisabled: await service.isDisabled(slug),
});

/** Every value some condition could pick, and a number. */
const PICKS = [...TAGS.map(({ slug }) => slug), "other", "1"];

/** The operators some condition on the attribute is answered for. */
const operatorsOf = async (field: string): Promise<ConditionOperator[]> => {
  const answered: ConditionOperator[] = [];
  for (const operator of Object.values(ConditionOperator)) {
    const picks = operator === ConditionOperator.BETWEEN ? [["1", "2"]] : PICKS;
    for (const values of picks.map((pick) => [pick].flat())) {
      const filter = { condition: { field, operator, values } };
      if (await isAccepted(() => check.check({ filter, page: PAGE }))) {
        answered.push(operator);
        break;
      }
    }
  }

  return answered;
};

/** The strips the statements answer, SELECT aside. */
const stripsOf = async (
  slug: string,
  operators: readonly ConditionOperator[],
): Promise<QueryStrip[]> => {
  const isGroupable = await isAccepted(() =>
    check.check({ levels: [slug], page: PAGE }),
  );
  const isSortable = await isAccepted(async () =>
    numbersQuery.compileNumbers({
      page: PAGE,
      sorting: [{ field: slug, order: "ascending" }],
    }),
  );

  return [
    ...(operators.length > 0 ? [QueryStrip.FILTER] : []),
    ...(isGroupable ? [QueryStrip.GROUP] : []),
    ...(isSortable ? [QueryStrip.SORT] : []),
  ];
};

describe(AttributesService, () => {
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

  it("carries each bucket set's buckets from one statement over every set", async () => {
    const service = await build();

    await expect(
      answered(service, "divisor-count-by-10"),
    ).resolves.toMatchObject({
      buckets: [
        { name: "10–19", slug: "10" },
        { name: "Other", slug: "other" },
      ],
    });
    await expect(service.bucketsOf("prime")).resolves.toBeNull();
    await expect(service.bucketsOf("divisor-sum")).resolves.toBeNull();
    expect(buckets).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/\norder by "set", "rank" is null, "rank"$/),
    );
    expect(statement).not.toHaveBeenCalled();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributesService, {
      providers: [{ provide: getDataSourceToken(), useValue: {} }],
    });

    expect(instance).toBeInstanceOf(AttributesService);
  });

  it("counts every tag with one statement that ends in an order", async () => {
    const service = await build();

    await service.countOf("prime");
    await service.countOf("perfect");

    expect(statement).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/\norder by "total"$/),
    );
    expect(statement.mock.calls[0]?.[0]).toContain(
      `count(*) filter (where n."perfect")`,
    );
    expect(buckets).not.toHaveBeenCalled();
  });

  it("disables a tag no number holds, and leaves what is not counted null", async () => {
    const service = await build();

    await expect(answered(service, "sociable")).resolves.toMatchObject({
      count: 0,
      isDisabled: true,
    });
    await expect(answered(service, "prime")).resolves.toMatchObject({
      count: 2,
      isDisabled: false,
      isTag: true,
    });
    await expect(answered(service, "divisor-sum")).resolves.toMatchObject({
      count: null,
      isDisabled: false,
      isTag: false,
    });
  });

  it("answers what the constants settle without reading the database", async () => {
    const service = await build();

    service.findAll();
    await service.countOf("divisor-sum");
    await service.isDisabled("divisor-sum");
    await service.isDisabled("quasi-perfect");
    await service.bucketsOf("prime");

    expect(snapshot).not.toHaveBeenCalled();
    expect(statement).not.toHaveBeenCalled();
    expect(buckets).not.toHaveBeenCalled();
  });

  it("reads the snapshot once for every attribute asked together", async () => {
    const service = await build();
    const slugs = service.findAll().attributes.map(({ slug }) => slug);

    await Promise.all(
      slugs.flatMap((slug) => [
        service.countOf(slug),
        service.isDisabled(slug),
        service.bucketsOf(slug),
      ]),
    );

    expect(snapshot).toHaveBeenCalledTimes(1);
    expect(statement).toHaveBeenCalledTimes(1);
    expect(buckets).toHaveBeenCalledTimes(1);
  });

  it("keeps a tag's first parent as its parent and the rest beside it", async () => {
    const service = await build();
    const { attributes } = service.findAll();

    expect(attributes.find(({ slug }) => slug === "perfect")).toMatchObject({
      furtherParents: ["in-a-loop", "multi-perfect"],
      oeis: ["A000396"],
      parent: "abundance",
    });
    expect(
      attributes.find(({ slug }) => slug === "divisor-rich"),
    ).toMatchObject({
      furtherParents: [],
      parent: null,
    });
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
        service.bucketsOf("divisor-count-by-10"),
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

  it("lists every entry by slug, from the core constants", async () => {
    const service = await build();
    const { attributes, measures, metrics, oeis } = service.findAll();
    const slugs = attributes.map(({ slug }) => slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).toStrictEqual(
      [...TAGS, ...BUCKETS, ...FIELDS].map(({ slug }) => slug),
    );
    expect(measures).toHaveLength(MEASURES.length);
    expect(metrics).toHaveLength(METRICS.length);
    expect(oeis.map(({ id }) => id)).toStrictEqual(
      OEIS_SEQUENCES.map(({ id }) => id),
    );
  });

  // enumerrans-web may not import the core constants, so it checks its views against this file.
  it("publishes each attribute's strips for the web app's views", async () => {
    const service = await build();
    const lines = service
      .findAll()
      .attributes.map(({ slug, strips }) => [slug, ...strips].join(" "));

    await expect(`${lines.join("\n")}\n`).toMatchFileSnapshot(
      "../../../testing/attribute-strips.txt",
    );
  });

  it("carries each entry's note and OEIS ids, a bucket set's from its field", async () => {
    const service = await build();
    const { attributes } = service.findAll();
    const oeisOf = (slug: string): string[] | undefined =>
      attributes.find((attribute) => attribute.slug === slug)?.oeis;

    expect(attributes.every(({ note }) => note.length > 0)).toBe(true);
    expect(oeisOf("divisor-sum-by-magnitude")).toStrictEqual(
      FIELDS.find(({ slug }) => slug === "divisor-sum")?.oeis,
    );
    expect(oeisOf("aliquot-fate")).toStrictEqual(
      TAGS.find(({ slug }) => slug === "aliquot-fate")?.oeis,
    );
  });

  it.each([
    [
      "a branch of ordered children",
      "abundance",
      true,
      ["is"],
      ["filter", "group", "select", "sort"],
    ],
    [
      "a branch holding every number",
      "primality",
      true,
      ["is"],
      ["filter", "group", "select"],
    ],
    ["a tag with one child", "prime", true, ["is"], ["filter"]],
    [
      "a branch filterable only further down",
      "aliquot",
      true,
      ["is"],
      ["filter"],
    ],
    ["a tag with no child", "deficient", false, [], []],
    ["a bucket set", "divisor-count-by-10", true, ["is"], ["filter", "group"]],
  ])(
    "says what %s may do",
    async (_what, slug, isDiscrete, operators, strips) => {
      const service = await build();
      const { attributes } = service.findAll();
      const attribute = attributes.find((candidate) => candidate.slug === slug);

      expect(attribute).toMatchObject({
        isDiscrete,
        isNumeric: false,
        operators,
        strips,
      });
    },
  );

  it("offers a field BETWEEN, to filter, select and sort", async () => {
    const service = await build();

    const { attributes } = service.findAll();

    expect(attributes.find(({ slug }) => slug === "divisor-sum")).toMatchObject(
      {
        isDiscrete: false,
        isNumeric: true,
        operators: ["between"],
        strips: ["filter", "select", "sort"],
      },
    );
  });

  // One test each, since trying every pick on every attribute is slow.
  it.each([...TAGS, ...BUCKETS, ...FIELDS].map(({ slug }) => slug))(
    "lists exactly the operators and strips the statements answer for %s",
    async (slug) => {
      const service = await build();
      const { attributes } = service.findAll();
      const attribute = attributes.find((candidate) => candidate.slug === slug);
      const operators = await operatorsOf(slug);

      expect(attribute?.operators).toStrictEqual(operators);
      expect(
        attribute?.strips.filter((strip) => strip !== QueryStrip.SELECT),
      ).toStrictEqual(await stripsOf(slug, operators));
    },
  );

  it("offers SELECT only for an attribute a query can select", async () => {
    const service = await build();

    const { attributes } = service.findAll();

    for (const { slug, strips } of attributes) {
      if (!strips.includes(QueryStrip.SELECT)) continue;

      await expect(
        isAccepted(() => selectionOf({ attributes: [slug] })),
      ).resolves.toBe(true);
    }
  });

  it("tells each tag's parents and flags", async () => {
    const service = await build();
    const { attributes } = service.findAll();

    await expect(service.isDisabled("quasi-perfect")).resolves.toBe(true);
    expect(
      attributes.find(({ slug }) => slug === "quasi-perfect"),
    ).toMatchObject({
      furtherParents: ["near-misses", "quasi-abundance"],
      isFilterable: true,
      parent: "in-a-quasi-loop",
      strips: [],
    });
  });

  it("tells the caps a query is held to, from the shared schema", async () => {
    const service = await build();
    const { limits } = service.findAll();

    expect(limits).toStrictEqual({
      filterNodes: FILTER_MAXIMUM_NODES,
      groupingFilters: GROUPING_MAXIMUM_FILTERS,
      groupingLevels: GROUPING_MAXIMUM_LEVELS,
      selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
      sortingLevels: SORTING_MAXIMUM_LEVELS,
    });
  });
});
