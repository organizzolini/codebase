import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  dateFilter,
  insertCalendarEvent,
  refreshTagViews,
  seedEvents,
  seedFilterTags,
  startEventsApplication,
  tagCalendarEvent,
} from "../../../testing/events-application";
import { tagRepository } from "../../../testing/tags/tag-repository";

import type {
  DateFilter,
  EventsApplication,
} from "../../../testing/events-application";
import type { Tag } from "@codebase/caelundas-db";

/** Full GraphQL shape of one EventTagRoot. */
interface TagRootAnswer {
  icon: null | string;
  id: string;
  isDefaultGroup: boolean;
  isDerived: boolean;
  isFilterable: boolean;
  isGroupable: boolean;
  isSelectable: boolean;
  isSortable: boolean;
  name: string;
  note: null | string;
  slug: string;
  values: {
    alsoUnder: string[];
    count: number;
    depth: number;
    icon: null | string;
    id: string;
    isDefaultGroup: boolean;
    isFilterable: boolean;
    isGroupable: boolean;
    isSelectable: boolean;
    isSortable: boolean;
    label: string;
    name: string;
    note: null | string;
    path: string;
    slug: string;
  }[];
}

const EVENT_TAG_ROOT_FIELDS = `
  icon
  id
  isDefaultGroup
  isDerived
  isFilterable
  isGroupable
  isSelectable
  isSortable
  name
  note
  slug
  values {
    alsoUnder
    count
    depth
    icon
    id
    isDefaultGroup
    isFilterable
    isGroupable
    isSelectable
    isSortable
    label
    name
    note
    path
    slug
  }
`;

const TAGS_QUERY = `
  query Tags(
    $filtering: [FilterItemInput!]
    $grouping: [[String!]!]
    $sorting: [SortLevelInput!]
    $selection: [SelectionItemInput!]
    $pagination: PaginationInput
  ) {
    tags(
      filtering: $filtering
      grouping: $grouping
      sorting: $sorting
      selection: $selection
      pagination: $pagination
    ) {
      ${EVENT_TAG_ROOT_FIELDS}
    }
  }
`;

const TAG_ROOTS_QUERY = `
  query TagRoots($filter: EventFilterGroupInput) {
    tagRoots(filter: $filter) {
      ${EVENT_TAG_ROOT_FIELDS}
    }
  }
`;

/**
 * End-to-end GraphQL HTTP tests for tags against a migrated Postgres.
 */
describe("tags resolver end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let blockedTag: Tag;
  let unselectableTag: Tag;
  let unsortableTag: Tag;

  /** Executes tags and fails if any GraphQL error occurs. */
  async function readTags(
    variables: Record<string, unknown> = {},
  ): Promise<TagRootAnswer[]> {
    const body = await application.query(TAGS_QUERY, variables);

    expect(body.errors).toBeUndefined();

    return (body.data as { tags: TagRootAnswer[] }).tags;
  }

  /** Executes tagRoots and fails if any GraphQL error occurs. */
  async function readTagRoots(
    filter?: DateFilter | Record<string, unknown>,
  ): Promise<TagRootAnswer[]> {
    const body = await application.query(TAG_ROOTS_QUERY, { filter });

    expect(body.errors).toBeUndefined();

    return (body.data as { tagRoots: TagRootAnswer[] }).tagRoots;
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    await seedEvents(application.database);
    const filterTags = await seedFilterTags(application.database);
    const tags = tagRepository(application.database.dataSource);

    const bodyPlanet = await tags.save(
      tags.create({
        name: "Planet",
        parent: filterTags.body,
        slug: "planet",
      }),
    );
    const bodyPlanetMars = await tags.save(
      tags.create({ name: "Mars", parent: bodyPlanet, slug: "mars" }),
    );
    const bodyPlanetVenus = await tags.save(
      tags.create({ name: "Venus", parent: bodyPlanet, slug: "venus" }),
    );

    blockedTag = await tags.save(
      tags.create({ name: "Secret", slug: "secret" }),
    );
    unselectableTag = await tags.save(
      tags.create({ name: "HiddenSelect", slug: "hidden-select" }),
    );
    unsortableTag = await tags.save(
      tags.create({ name: "HiddenSort", slug: "hidden-sort" }),
    );

    const rawTags = application.database.dataSource.getRepository("Tag");

    await rawTags.update(blockedTag.id, {
      isFilterable: false,
      isGroupable: false,
    });
    await rawTags.update(unselectableTag.id, { isSelectable: false });
    await rawTags.update(unsortableTag.id, { isSortable: false });

    await tagCalendarEvent(application.database, "Mars Retrograde", [
      bodyPlanetMars,
    ]);
    await tagCalendarEvent(application.database, "Moon Conjunct Mars", [
      bodyPlanetMars,
    ]);
    await insertCalendarEvent(application.database, {
      end: "2026-04-02T10:00:00.000Z",
      name: "April Crossing",
      start: "2026-04-01T12:00:00.000Z",
      tags: [bodyPlanetVenus],
      timezone: "America/New_York",
    });

    await refreshTagViews(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("counts every event in the dataset when no filter is given, matching tagRoots", async () => {
    expect.hasAssertions();

    const [fromTags, fromTagRoots] = await Promise.all([
      readTags(),
      readTagRoots(),
    ]);

    expect(fromTags).toStrictEqual(fromTagRoots);

    const bodyRoot = fromTags.find((root) => root.id === "body");
    const planetValue = bodyRoot?.values.find(
      (value) => value.id === "body_planet",
    );

    expect(planetValue?.count).toBe(3);
  });

  it("matches tagRoots for equivalent date and date-plus-tag filters", async () => {
    expect.hasAssertions();

    const [dateTags, dateRoots, combinedTags, combinedRoots] =
      await Promise.all([
        readTags({
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2026-03-01", "2026-03-10"],
            },
          ],
        }),
        readTagRoots(dateFilter("2026-03-01", "2026-03-10")),
        readTags({
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2026-03-01", "2026-03-31"],
            },
            {
              field: "body",
              operator: "IS_ANY_OF",
              values: ["body_planet_mars"],
            },
          ],
        }),
        readTagRoots({
          combinator: "AND",
          groups: [],
          rules: [
            {
              filterOperator: "BETWEEN",
              path: ["date"],
              values: ["2026-03-01", "2026-03-31"],
            },
            {
              filterOperator: "IS_ANY_OF",
              path: ["tag:body"],
              values: ["body_planet_mars"],
            },
          ],
        }),
      ]);

    expect(dateTags).toStrictEqual(dateRoots);
    expect(combinedTags).toStrictEqual(combinedRoots);
  });

  it("counts matching events for tag and time-key filters without any date rule", async () => {
    expect.hasAssertions();

    const [marsTags, marsTagRoots, marchTags, marchTagRoots] =
      await Promise.all([
        readTags({
          filtering: [{ operator: "HAS_ANY_OF", values: ["body_planet_mars"] }],
        }),
        readTagRoots({
          combinator: "AND",
          groups: [],
          rules: [
            {
              filterOperator: "HAS_ANY_OF",
              path: [],
              values: ["body_planet_mars"],
            },
          ],
        }),
        readTags({
          filtering: [{ operator: "HAS_ANY_OF", values: ["month_2026_03"] }],
        }),
        readTagRoots({
          combinator: "AND",
          groups: [],
          rules: [
            {
              filterOperator: "HAS_ANY_OF",
              path: [],
              values: ["month_2026_03"],
            },
          ],
        }),
      ]);

    expect(marsTags).toStrictEqual(marsTagRoots);
    expect(marchTags).toStrictEqual(marchTagRoots);

    const marsBodyRoot = marsTags.find((root) => root.id === "body");

    expect(
      marsBodyRoot?.values.find((value) => value.id === "body_planet_mars")
        ?.count,
    ).toBe(2);
    expect(
      marsBodyRoot?.values.find((value) => value.id === "body_planet_venus")
        ?.count,
    ).toBe(0);

    const marchBodyRoot = marchTags.find((root) => root.id === "body");

    expect(
      marchBodyRoot?.values.find((value) => value.id === "body_planet_venus")
        ?.count,
    ).toBe(0);
  });

  it("rejects flag-blocked tags, unknown tags, tag:-prefixed keys, and invalid pagination across all inputs", async () => {
    expect.hasAssertions();

    const [
      blockedFilter,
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
      application.query(TAGS_QUERY, {
        filtering: [{ operator: "HAS_ANY_OF", values: [blockedTag.slug] }],
      }),
      application.query(TAGS_QUERY, {
        filtering: [
          {
            field: "tag:body",
            operator: "HAS_ANY_OF",
            values: ["body_planet_mars"],
          },
        ],
      }),
      application.query(TAGS_QUERY, {
        filtering: [
          { operator: "HAS_ANY_OF", values: ["tag:body_planet_mars"] },
        ],
      }),
      application.query(TAGS_QUERY, {
        filtering: [
          {
            field: "unknown_field",
            operator: "HAS_ANY_OF",
            values: ["body_planet_mars"],
          },
        ],
      }),
      application.query(TAGS_QUERY, {
        grouping: [[blockedTag.slug]],
      }),
      application.query(TAGS_QUERY, {
        grouping: [["tag:body_planet"]],
      }),
      application.query(TAGS_QUERY, {
        grouping: [["unknown_tag"]],
      }),
      application.query(TAGS_QUERY, {
        sorting: [{ sortKey: "TAG", tag: unsortableTag.slug }],
      }),
      application.query(TAGS_QUERY, {
        sorting: [{ sortKey: "TAG", tag: "tag:body_planet" }],
      }),
      application.query(TAGS_QUERY, {
        sorting: [{ sortKey: "TAG", tag: "unknown_tag" }],
      }),
      application.query(TAGS_QUERY, {
        selection: [{ tag: unselectableTag.slug }],
      }),
      application.query(TAGS_QUERY, {
        selection: [{ tag: "tag:body_planet" }],
      }),
      application.query(TAGS_QUERY, {
        selection: [{ tag: "unknown_tag" }],
      }),
      application.query(TAGS_QUERY, {
        pagination: { page: 0 },
      }),
    ]);

    expect(blockedFilter.errors?.[0]?.message).toMatch(/isFilterable/u);
    expect(prefixedFilterField.errors?.[0]?.message).toMatch(/tag:/u);
    expect(prefixedFilterValue.errors?.[0]?.message).toMatch(/tag:/u);
    expect(unknownFilterField.errors?.[0]?.message).toMatch(/Unknown tag/u);
    expect(blockedGroup.errors?.[0]?.message).toMatch(/isGroupable/u);
    expect(prefixedGroup.errors?.[0]?.message).toMatch(/tag:/u);
    expect(unknownGroup.errors?.[0]?.message).toMatch(/Unknown grouping/u);
    expect(unsortableSort.errors?.[0]?.message).toMatch(/isSortable/u);
    expect(prefixedSort.errors?.[0]?.message).toMatch(/tag:/u);
    expect(unknownSort.errors?.[0]?.message).toMatch(/Unknown tag/u);
    expect(unselectableSelect.errors?.[0]?.message).toMatch(/isSelectable/u);
    expect(prefixedSelect.errors?.[0]?.message).toMatch(/tag:/u);
    expect(unknownSelect.errors?.[0]?.message).toMatch(/Unknown tag/u);
    expect(invalidPage.errors?.[0]?.message).toMatch(/page starts at 1/u);
  });
});
