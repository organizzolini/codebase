import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  dateFilter,
  refreshTagViews,
  seedEvents,
  startEventsApplication,
} from "../../../testing/events-application";
import { tagRepository } from "../../../testing/tags/tag-repository";

import type { EventsApplication } from "../../../testing/events-application";

/**
 * Sends the dataset, events and tagRoots queries over HTTP to the events
 * module backed by a Postgres built by the real migration and a seeded
 * fixture.
 */
describe("events resolver end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;

  /** Executes an operation expected to succeed and returns its data. */
  async function query(
    document: string,
    variables?: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const body = await application.query(document, variables);

    expect(body.errors).toBeUndefined();

    return body.data ?? {};
  }

  beforeAll(async () => {
    application = await startEventsApplication();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  describe("dataset", () => {
    it("is null while the dataset is empty", async () => {
      expect.hasAssertions();

      await expect(
        query("{ dataset { count start end timezone } }"),
      ).resolves.toStrictEqual({ dataset: null });
    });

    it("answers the span, the count and the most common zone", async () => {
      expect.hasAssertions();

      await seedEvents(application.database);

      await expect(
        query("{ dataset { count start end timezone } }"),
      ).resolves.toStrictEqual({
        dataset: {
          count: 4,
          end: "2026-03-21T00:00:00.000Z",
          start: "2026-03-05T03:30:00.000Z",
          timezone: "America/New_York",
        },
      });
    });
  });

  describe("events", () => {
    const EVENTS = `
      query Events($filter: EventFilterGroupInput!) {
        events(filter: $filter) {
          name
          note
          start
          end
          durationMinutes
          timezone
          startLocalDay
          startLocalHour
          tags { depth id name path slug }
        }
      }
    `;

    it("answers each event that touches the days, earliest first, with its tags and local time", async () => {
      expect.hasAssertions();

      const { events } = await query(EVENTS, {
        filter: dateFilter("2026-03-01", "2026-03-10"),
      });

      expect(events).toStrictEqual([
        {
          durationMinutes: 90,
          end: "2026-03-05T05:00:00.000Z",
          name: "Mars Retrograde",
          note: "Mars Retrograde description",
          start: "2026-03-05T03:30:00.000Z",
          startLocalDay: "2026-03-04",
          startLocalHour: 22,
          tags: [
            {
              depth: 2,
              id: "planet_mars_retrograde",
              name: "Retrograde",
              path: "Planet / Mars / Retrograde",
              slug: "retrograde",
            },
          ],
          timezone: "America/New_York",
        },
        {
          durationMinutes: 0,
          end: "2026-03-10T12:00:00.000Z",
          name: "Moon Conjunct Mars",
          note: "Moon Conjunct Mars description",
          start: "2026-03-10T12:00:00.000Z",
          startLocalDay: "2026-03-10",
          startLocalHour: 8,
          tags: [
            {
              depth: 1,
              id: "aspect_conjunct",
              name: "Conjunct",
              path: "Aspect / Conjunct",
              slug: "conjunct",
            },
          ],
          timezone: "America/New_York",
        },
      ]);
    });

    it("keeps an event on the first day of the range and leaves out one after its last", async () => {
      expect.hasAssertions();

      const { events } = await query(EVENTS, {
        filter: dateFilter("2026-03-10", "2026-03-19"),
      });

      expect(
        (events as { name: string }[]).map(({ name }) => name),
      ).toStrictEqual(["Moon Conjunct Mars"]);
    });

    it("answers no events for days the data does not reach", async () => {
      expect.hasAssertions();

      await expect(
        query(EVENTS, {
          filter: dateFilter("2030-01-01", "2030-01-02"),
        }),
      ).resolves.toStrictEqual({ events: [] });
    });
  });

  describe("tag roots", () => {
    const TAG_ROOTS = `
      query TagRoots($filter: EventFilterGroupInput) {
        tagRoots(filter: $filter) {
          isDerived
          name
          values { name depth path count }
        }
      }
    `;

    /** The roots of the tags, without the fields derived from each event's times. */
    async function countRoots(
      variables?: Record<string, unknown>,
    ): Promise<{ name: string; values: unknown[] }[]> {
      const { tagRoots } = (await query(TAG_ROOTS, variables)) as {
        tagRoots: { isDerived: boolean; name: string; values: unknown[] }[];
      };

      return tagRoots
        .filter(({ isDerived }) => !isDerived)
        .map(({ name, values }) => ({ name, values }));
    }

    const WHOLE_DATASET = [
      {
        name: "Aspect",
        values: [
          { count: 1, depth: 1, name: "Conjunct", path: "Conjunct" },
          { count: 0, depth: 1, name: "Phase", path: "Phase" },
          { count: 0, depth: 2, name: "Forming", path: "Phase / Forming" },
        ],
      },
      {
        name: "Planet",
        values: [
          { count: 1, depth: 1, name: "Mars", path: "Mars" },
          { count: 1, depth: 2, name: "Retrograde", path: "Mars / Retrograde" },
        ],
      },
    ];

    it("counts every event under each tag, descendants included, without a date filter", async () => {
      expect.hasAssertions();

      await expect(countRoots()).resolves.toStrictEqual(WHOLE_DATASET);
    });

    it("counts only the events that touch the days", async () => {
      expect.hasAssertions();

      const roots = await countRoots({
        filter: dateFilter("2026-03-01", "2026-03-05"),
      });

      expect(roots).toStrictEqual([
        {
          name: "Aspect",
          values: [
            { count: 0, depth: 1, name: "Conjunct", path: "Conjunct" },
            { count: 0, depth: 1, name: "Phase", path: "Phase" },
            { count: 0, depth: 2, name: "Forming", path: "Phase / Forming" },
          ],
        },
        {
          name: "Planet",
          values: [
            { count: 1, depth: 1, name: "Mars", path: "Mars" },
            {
              count: 1,
              depth: 2,
              name: "Retrograde",
              path: "Mars / Retrograde",
            },
          ],
        },
      ]);
    });

    it("lists a tag under each of its parents with one id and one count", async () => {
      expect.hasAssertions();

      const repository = tagRepository(application.database.dataSource);
      const mars = await repository.findOneByOrFail({ name: "Mars" });
      const benefic = await repository.save({
        name: "Benefic",
        slug: "benefic",
      });

      await application.database.dataSource
        .getRepository("TagEdge")
        .insert({ sourceNode: benefic.id, targetNode: mars.id });
      await refreshTagViews(application.database);

      const { tagRoots } = (await query(`
        { tagRoots { name values { id name path depth count alsoUnder } } }
      `)) as {
        tagRoots: {
          name: string;
          values: {
            alsoUnder: string[];
            count: number;
            id: string;
            path: string;
          }[];
        }[];
      };
      const planet = tagRoots.find(({ name }) => name === "Planet");
      const under = tagRoots.find(({ name }) => name === "Benefic");

      expect(planet?.values.find(({ path }) => path === "Mars")).toMatchObject({
        alsoUnder: ["Benefic"],
        count: 1,
        id: mars.key,
      });
      expect(under?.values).toMatchObject([
        { alsoUnder: ["Planet"], count: 1, id: mars.key, path: "Mars" },
        { alsoUnder: [], path: "Mars / Retrograde" },
      ]);
    });

    it("exposes the menu flags of each tag, true unless the tag says otherwise", async () => {
      expect.hasAssertions();

      const repository = tagRepository(application.database.dataSource);
      const mars = await repository.findOneByOrFail({ name: "Mars" });

      await application.database.dataSource
        .getRepository("Tag")
        .update(mars.id, { isFilterable: false, isSortable: false });

      const { tagRoots } = (await query(`
        { tagRoots { name isFilterable values { path isFilterable isGroupable isSelectable isSortable } } }
      `)) as {
        tagRoots: {
          isFilterable: boolean;
          name: string;
          values: Record<string, boolean | string>[];
        }[];
      };
      const planet = tagRoots.find(({ name }) => name === "Planet");

      expect(planet?.isFilterable).toBe(true);
      expect(planet?.values).toStrictEqual([
        {
          isFilterable: false,
          isGroupable: true,
          isSelectable: true,
          isSortable: false,
          path: "Mars",
        },
        {
          isFilterable: true,
          isGroupable: true,
          isSelectable: true,
          isSortable: true,
          path: "Mars / Retrograde",
        },
      ]);
    });

    it("tells whether a root or a tag is one of the defaults events group by, true unless the tag says otherwise", async () => {
      expect.hasAssertions();

      const repository = tagRepository(application.database.dataSource);
      const planet = await repository.findOneByOrFail({ name: "Planet" });
      const mars = await repository.findOneByOrFail({ name: "Mars" });

      await application.database.dataSource
        .getRepository("Tag")
        .update(planet.id, { isDefaultGroup: false });

      const { tagRoots } = (await query(`
        { tagRoots { name isDefaultGroup values { path isDefaultGroup } } }
      `)) as {
        tagRoots: {
          isDefaultGroup: boolean;
          name: string;
          values: { isDefaultGroup: boolean; path: string }[];
        }[];
      };
      const root = tagRoots.find(({ name }) => name === "Planet");

      expect(mars.name).toBe("Mars");
      expect(root?.isDefaultGroup).toBe(false);
      expect(root?.values.map((value) => value.isDefaultGroup)).toStrictEqual([
        true,
        true,
      ]);
    });

    it("lists sign_zodiac_aries as a facet value id and emits no tag uuid", async () => {
      expect.hasAssertions();

      const repository = tagRepository(application.database.dataSource);
      const sign = await repository.save({ name: "Sign", slug: "sign" });
      const zodiac = await repository.save({
        name: "Zodiac",
        parent: sign,
        slug: "zodiac",
      });

      await repository.save({
        name: "Aries",
        parent: zodiac,
        slug: "aries",
      });
      await refreshTagViews(application.database);

      const { tagRoots } = (await query(`
        { tagRoots { id name values { id name path } } }
      `)) as {
        tagRoots: {
          id: string;
          name: string;
          values: { id: string; name: string; path: string }[];
        }[];
      };
      const signRoot = tagRoots.find(({ name }) => name === "Sign");
      const allIds = tagRoots.flatMap((facet) => [
        facet.id,
        ...facet.values.map((value) => value.id),
      ]);

      expect(signRoot?.id).toBe("sign");
      expect(signRoot?.values.map(({ id }) => id)).toContain(
        "sign_zodiac_aries",
      );
      expect(
        allIds.some((id) =>
          /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/iu.test(
            id,
          ),
        ),
      ).toBe(false);
    });

    it("labels same-named tags apart in tagRoots without counting a multi-parent tag twice", async () => {
      expect.hasAssertions();

      const repository = tagRepository(application.database.dataSource);
      const planetary = await repository.save({
        name: "Planetary",
        slug: "planetary",
      });
      const synodic = await repository.save({
        name: "Synodic",
        parent: planetary,
        slug: "synodic",
      });

      await repository.save({
        name: "Conjunction",
        parent: synodic,
        slug: "conjunction",
      });

      const aspect = await repository.findOneByOrFail({ key: "aspect" });
      const simple = await repository.save({
        name: "Simple",
        parent: aspect,
        slug: "simple",
      });
      const major = await repository.save({
        name: "Major",
        parent: simple,
        slug: "major",
      });

      await repository.save({
        name: "Conjunction",
        parent: major,
        slug: "conjunction",
      });
      await refreshTagViews(application.database);

      const { tagRoots } = (await query(`
        { tagRoots { name values { id name label path } } }
      `)) as {
        tagRoots: {
          name: string;
          values: { id: string; label: string; name: string; path: string }[];
        }[];
      };
      const planetaryRoot = tagRoots.find(({ name }) => name === "Planetary");
      const aspectRoot = tagRoots.find(({ name }) => name === "Aspect");
      const planetRoot = tagRoots.find(({ name }) => name === "Planet");
      const beneficRoot = tagRoots.find(({ name }) => name === "Benefic");

      expect(planetaryRoot?.values).toContainEqual({
        id: "planetary_synodic_conjunction",
        label: "Synodic Conjunction",
        name: "Conjunction",
        path: "Synodic / Conjunction",
      });
      expect(aspectRoot?.values).toContainEqual({
        id: "aspect_simple_major_conjunction",
        label: "Major Conjunction",
        name: "Conjunction",
        path: "Simple / Major / Conjunction",
      });
      expect(
        planetRoot?.values.find(({ name }) => name === "Mars")?.label,
      ).toBe("Mars");
      expect(
        beneficRoot?.values.find(({ name }) => name === "Mars")?.label,
      ).toBe("Mars");
    });
  });

  it("rejects the query for the whole group tree, which pages of groups replaced", async () => {
    expect.hasAssertions();

    const body = await application.query("{ eventGroups { id } }");

    expect(body.errors?.[0]?.message).toMatch(
      /Cannot query field "eventGroups"/u,
    );
  });
});
