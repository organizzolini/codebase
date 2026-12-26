import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { QueryRootsService } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { attributeRepository } from "../../../../../../../testing/attributes/attribute-repository";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  insertCalendarEvent,
  refreshAttributeViews,
  seedEvents,
  seedFilterAttributes,
  startEventsApplication,
} from "../../../../../../../testing/events-application";

import type { EventsApplication } from "../../../../../../../testing/events-application";
import type { Attribute } from "@codebase/caelundas-db";

/** The whole answer. */
interface CatalogAnswer {
  attributes: RowAnswer[];
  limits: Record<string, number>;
  metrics: { name: string; slug: string }[];
}

/** One row of the answer, as far as the tests read it. */
interface RowAnswer {
  count: null | number;
  name: string;
  parent: null | string;
  parents: null | { order: number; slug: string }[];
  slug: string;
}

const CATALOG_FIELDS = `
  attributes {
    count
    defaultFilter { operator values }
    groupingSteps { name slug }
    icon
    implies
    isDisabled
    isDiscrete
    isFilterable
    isFilteringRequired
    isGroupable
    isGroupingDefault
    isGroupingRequired
    isMultivalued
    isNumeric
    isSelectable
    isSelectingDefault
    isSortable
    isSortingDefault
    link
    name
    note
    operators
    parent
    parents { order slug }
    section
    slug
    strips
    value
    valueType
  }
  limits {
    filterNodes
    groupingFilters
    groupingLevels
    selectingAttributes
    sortingLevels
  }
  metrics { icon name note slug }
`;

const ATTRIBUTES_QUERY = `
  query Attributes(
    $filtering: [FilterItemInput!]
    $grouping: [[String!]!]
    $sorting: [SortLevelInput!]
    $selection: [String!]
    $pagination: PaginationInput
  ) {
    attributes(
      filtering: $filtering
      grouping: $grouping
      sorting: $sorting
      selection: $selection
      pagination: $pagination
    ) {
      ${CATALOG_FIELDS}
    }
  }
`;

/**
 * End-to-end GraphQL HTTP tests for attributes against a migrated Postgres.
 */
describe("attributes resolver end-to-end suite", { timeout: 60_000 }, () => {
  let queryRootsService: QueryRootsService;

  let application: EventsApplication;
  let blockedAttribute: Attribute;
  let unselectableAttribute: Attribute;
  let unsortableAttribute: Attribute;

  /** Executes attributes and fails if any GraphQL error occurs. */
  async function readCatalog(
    variables: Record<string, unknown> = {},
  ): Promise<CatalogAnswer> {
    const body = await application.query(ATTRIBUTES_QUERY, variables);

    expect(body.errors).toBeUndefined();

    return (body.data as { attributes: CatalogAnswer }).attributes;
  }

  /** Each row's count, by its slug. */
  async function readCounts(
    filtering: readonly unknown[],
  ): Promise<Map<string, null | number>> {
    const { attributes } = await readCatalog({ filtering });

    return new Map(attributes.map(({ count, slug }) => [slug, count]));
  }

  beforeAll(async () => {
    ({ instance: queryRootsService } =
      await buildTestingModule(QueryRootsService));

    application = await startEventsApplication();
    await seedEvents(application.database);
    await seedFilterAttributes(application.database);
    const attributes = attributeRepository(application.database.dataSource);
    const body = await attributes.findOneByOrFail({ key: "body" });

    const venus = await attributes.save(
      attributes.create({ name: "Venus", parent: body, slug: "venus" }),
    );

    blockedAttribute = await attributes.save(
      attributes.create({ name: "Secret", slug: "secret" }),
    );
    unselectableAttribute = await attributes.save(
      attributes.create({ name: "HiddenSelect", slug: "hidden-select" }),
    );
    unsortableAttribute = await attributes.save(
      attributes.create({ name: "HiddenSort", slug: "hidden-sort" }),
    );

    const rawAttributes =
      application.database.dataSource.getRepository("Attribute");

    await rawAttributes.update(blockedAttribute.id, {
      isFilterable: false,
      isGroupable: false,
    });
    await rawAttributes.update(unselectableAttribute.id, {
      isSelectable: false,
    });
    await rawAttributes.update(unsortableAttribute.id, { isSortable: false });

    await insertCalendarEvent(application.database, {
      attributes: [venus],
      end: "2026-04-02T10:00:00.000Z",
      name: "April Crossing",
      start: "2026-04-01T12:00:00.000Z",
      timezone: "America/New_York",
    });

    await refreshAttributeViews(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("answers one row a slug, with the limits and metrics", async () => {
    expect.hasAssertions();

    const { attributes, limits, metrics } = await readCatalog();
    const slugs = attributes.map(({ slug }) => slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).toStrictEqual(
      expect.arrayContaining(["start", "end", "body", "body_mars"]),
    );
    expect(queryRootsService.expandRoots(["root_test"], attributes)).toContain(
      "body",
    );
    expect(limits).toStrictEqual({
      filterNodes: 256,
      groupingFilters: 256,
      groupingLevels: 16,
      selectingAttributes: 128,
      sortingLevels: 8,
    });
    expect(metrics.map(({ slug }) => slug)).toContain("events");
    expect(attributes.find(({ slug }) => slug === "body_mars")).toMatchObject({
      count: 2,
      name: "Mars",
      parent: "body",
    });
  });

  it("counts matching events for date and date-plus-attribute filters", async () => {
    expect.hasAssertions();

    const [dated, combined] = await Promise.all([
      readCounts([
        {
          field: "date",
          operator: "BETWEEN",
          values: ["2026-03-01", "2026-03-10"],
        },
      ]),
      readCounts([
        {
          field: "date",
          operator: "BETWEEN",
          values: ["2026-03-01", "2026-03-31"],
        },
        { field: "body", operator: "IS_ANY_OF", values: ["body_mars"] },
      ]),
    ]);

    expect([dated.get("body_mars"), dated.get("body_venus")]).toStrictEqual([
      2, 0,
    ]);
    expect([
      combined.get("body_mars"),
      combined.get("body_venus"),
    ]).toStrictEqual([2, 0]);
  });

  it("counts matching events for attribute and time-key filters without any date rule", async () => {
    expect.hasAssertions();

    const [mars, march] = await Promise.all([
      readCounts([{ operator: "IS_ANY_OF", values: ["body_mars"] }]),
      readCounts([{ operator: "IS_ANY_OF", values: ["month_2026_03"] }]),
    ]);

    expect([mars.get("body_mars"), mars.get("body_venus")]).toStrictEqual([
      2, 0,
    ]);
    expect([march.get("body_mars"), march.get("body_venus")]).toStrictEqual([
      2, 0,
    ]);
  });

  it("rejects flag-blocked attributes, unknown attributes, attribute:-prefixed keys, and invalid pagination across all inputs", async () => {
    expect.hasAssertions();

    const [
      unofferedFilter,
      prefixedFilterField,
      prefixedFilterValue,
      unknownFilterField,
      blockedGroup,
      prefixedGroup,
      unknownGroup,
      unsortableSort,
      prefixedSort,
      unknownSort,
      unselectableSelect,
      prefixedSelect,
      unknownSelect,
      invalidPage,
    ] = await Promise.all([
      application.query(ATTRIBUTES_QUERY, {
        filtering: [{ operator: "IS_ANY_OF", values: [blockedAttribute.slug] }],
      }),
      application.query(ATTRIBUTES_QUERY, {
        filtering: [
          {
            field: "attribute:body",
            operator: "IS_ANY_OF",
            values: ["body_mars"],
          },
        ],
      }),
      application.query(ATTRIBUTES_QUERY, {
        filtering: [{ operator: "IS_ANY_OF", values: ["attribute:body_mars"] }],
      }),
      application.query(ATTRIBUTES_QUERY, {
        filtering: [
          {
            field: "unknown_field",
            operator: "IS_ANY_OF",
            values: ["body_mars"],
          },
        ],
      }),
      application.query(ATTRIBUTES_QUERY, {
        grouping: [[blockedAttribute.slug]],
      }),
      application.query(ATTRIBUTES_QUERY, {
        grouping: [["attribute:body"]],
      }),
      application.query(ATTRIBUTES_QUERY, {
        grouping: [["unknown_attribute"]],
      }),
      application.query(ATTRIBUTES_QUERY, {
        sorting: [{ field: unsortableAttribute.slug, order: "ASCENDING" }],
      }),
      application.query(ATTRIBUTES_QUERY, {
        sorting: [{ field: "attribute:body", order: "ASCENDING" }],
      }),
      application.query(ATTRIBUTES_QUERY, {
        sorting: [{ field: "unknown_attribute", order: "ASCENDING" }],
      }),
      application.query(ATTRIBUTES_QUERY, {
        selection: [unselectableAttribute.slug],
      }),
      application.query(ATTRIBUTES_QUERY, {
        selection: ["attribute:body"],
      }),
      application.query(ATTRIBUTES_QUERY, {
        selection: ["unknown_attribute"],
      }),
      application.query(ATTRIBUTES_QUERY, {
        pagination: { page: 0 },
      }),
    ]);

    expect(unofferedFilter.errors).toBeUndefined();
    expect(prefixedFilterField.errors?.[0]?.message).toMatch(/attribute:/u);
    expect(prefixedFilterValue.errors?.[0]?.message).toMatch(/attribute:/u);
    expect(unknownFilterField.errors?.[0]?.message).toMatch(
      /Unknown attribute/u,
    );
    expect(blockedGroup.errors?.[0]?.message).toMatch(/isGroupable/u);
    expect(prefixedGroup.errors?.[0]?.message).toMatch(/attribute:/u);
    expect(unknownGroup.errors?.[0]?.message).toMatch(/Unknown grouping/u);
    expect(unsortableSort.errors?.[0]?.message).toMatch(/isSortable/u);
    expect(prefixedSort.errors?.[0]?.message).toMatch(/attribute:/u);
    expect(unknownSort.errors?.[0]?.message).toMatch(/Unknown attribute/u);
    expect(unselectableSelect.errors?.[0]?.message).toMatch(/isSelectable/u);
    expect(prefixedSelect.errors?.[0]?.message).toMatch(/attribute:/u);
    expect(unknownSelect.errors?.[0]?.message).toMatch(/Unknown selection/u);
    expect(invalidPage.errors?.[0]?.message).toMatch(/page starts at 1/u);
  });
});
