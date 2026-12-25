import { describe, expect, it } from "vitest";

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

import { FilteringSqlService } from "../numbers-query/modules/filtering-sql/filtering-sql.service";
import { GroupingSqlService } from "../numbers-query/modules/grouping-sql/grouping-sql.service";
import { NumberPageSqlService } from "../numbers-query/modules/number-page-sql/number-page-sql.service";
import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import { selectionOf } from "../numbers/numbers.utilities";
import { ViewsService } from "../requests/modules/views/views.service";

import { CatalogService } from "./catalog.service";

const build = async (): Promise<CatalogService> => {
  const { instance } = await buildTestingModule(CatalogService, {
    providers: [ViewsService],
  });

  return instance;
};

const filtering = new FilteringSqlService();
const grouping = new GroupingSqlService(filtering);
const numbersQuery = new NumbersQueryService(
  filtering,
  grouping,
  new NumberPageSqlService(),
);

/** Whether the query runs rather than refuses. */
const isAccepted = (work: () => unknown): boolean => {
  try {
    work();

    return true;
  } catch {
    return false;
  }
};

/** Every value some condition could pick, and a number. */
const PICKS = [...TAGS.map(({ slug }) => slug), "other", "1"];

/** The operators some condition on the attribute is answered for. */
const operatorsOf = (field: string): ConditionOperator[] =>
  Object.values(ConditionOperator).filter((operator) =>
    (operator === ConditionOperator.BETWEEN ? [["1", "2"]] : PICKS)
      .map((pick) => [pick].flat())
      .some((values) =>
        isAccepted(() =>
          filtering.compile({ condition: { field, operator, values } }, []),
        ),
      ),
  );

/** The strips the statements answer, SELECT aside. */
const stripsOf = (
  slug: string,
  operators: readonly ConditionOperator[],
): QueryStrip[] => [
  ...(operators.length > 0 ? [QueryStrip.FILTER] : []),
  ...(isAccepted(() => {
    grouping.check([slug], []);
  })
    ? [QueryStrip.GROUP]
    : []),
  ...(isAccepted(() =>
    numbersQuery.compileNumbers({
      page: { limit: 1, offset: 0 },
      sorting: [{ field: slug, order: "ascending" }],
    }),
  )
    ? [QueryStrip.SORT]
    : []),
];

describe(CatalogService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CatalogService, {
      providers: [ViewsService],
    });

    expect(instance).toBeInstanceOf(CatalogService);
  });

  it("lists every catalog entry by slug, from the core constants", async () => {
    const service = await build();
    const catalog = service.catalog();

    expect(catalog.fields.map(({ slug }) => slug)).toStrictEqual(
      FIELDS.map(({ slug }) => slug),
    );
    expect(catalog.tags.map(({ slug }) => slug)).toStrictEqual(
      TAGS.map(({ slug }) => slug),
    );
    expect(catalog.measures).toHaveLength(MEASURES.length);
    expect(catalog.metrics).toHaveLength(METRICS.length);
    expect(catalog.oeis.map(({ id }) => id)).toStrictEqual(
      OEIS_SEQUENCES.map(({ id }) => id),
    );
    expect(catalog.views.map(({ slug }) => slug)).toStrictEqual([
      "perfect-family",
      "aliquot-fates",
    ]);
  });

  it("carries each entry's note and OEIS ids, a bucket set's from its field", async () => {
    const service = await build();
    const catalog = service.catalog();
    const oeisOf = (slug: string): string[] | undefined =>
      catalog.groups.find((group) => group.slug === slug)?.oeis;

    expect(catalog.attributes.every(({ note }) => note.length > 0)).toBe(true);
    expect(oeisOf("divisor-sum-by-magnitude")).toStrictEqual(
      FIELDS.find(({ slug }) => slug === "divisor-sum")?.oeis,
    );
    expect(oeisOf("aliquot-fate")).toStrictEqual(
      TAGS.find(({ slug }) => slug === "aliquot-fate")?.oeis,
    );
  });

  it("lists one attribute per tag, bucket set and field, sharing no slug", async () => {
    const service = await build();
    const slugs = service.catalog().attributes.map(({ slug }) => slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).toStrictEqual(
      [...TAGS, ...BUCKETS, ...FIELDS].map(({ slug }) => slug),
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
      const attribute = service
        .catalog()
        .attributes.find((candidate) => candidate.slug === slug);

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

    expect(
      service.catalog().attributes.find(({ slug }) => slug === "divisor-sum"),
    ).toMatchObject({
      isDiscrete: false,
      isNumeric: true,
      operators: ["between"],
      strips: ["filter", "select", "sort"],
    });
  });

  // One test each, since trying every pick on every attribute is slow.
  it.each([...TAGS, ...BUCKETS, ...FIELDS].map(({ slug }) => slug))(
    "lists exactly the operators and strips the statements answer for %s",
    async (slug) => {
      const service = await build();
      const attribute = service
        .catalog()
        .attributes.find((candidate) => candidate.slug === slug);
      const operators = operatorsOf(slug);

      expect(attribute?.operators).toStrictEqual(operators);
      expect(
        attribute?.strips.filter((strip) => strip !== QueryStrip.SELECT),
      ).toStrictEqual(stripsOf(slug, operators));
    },
  );

  it("offers SELECT only for an attribute a query can select", async () => {
    const service = await build();

    for (const { slug, strips } of service.catalog().attributes) {
      if (!strips.includes(QueryStrip.SELECT)) continue;

      expect(isAccepted(() => selectionOf({ attributes: [slug] }))).toBe(true);
    }
  });

  it("tells each tag's parents and flags", async () => {
    const service = await build();
    const tag = service
      .catalog()
      .tags.find(({ slug }) => slug === "quasi-perfect");

    expect(tag).toMatchObject({
      isDisabled: true,
      isFilterable: true,
      isGroupable: false,
      isSelectable: false,
      isSortable: false,
      parents: ["in-a-quasi-loop", "near-misses", "quasi-abundance"],
    });
  });

  it("tells the caps a query is held to, from the shared schema", async () => {
    const service = await build();

    expect(service.catalog().limits).toStrictEqual({
      filterNodes: FILTER_MAXIMUM_NODES,
      groupingFilters: GROUPING_MAXIMUM_FILTERS,
      groupingLevels: GROUPING_MAXIMUM_LEVELS,
      selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
      sortingLevels: SORTING_MAXIMUM_LEVELS,
    });
  });
});
