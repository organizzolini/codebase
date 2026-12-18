import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { Tag } from "@codebase/caelundas-db";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  MARCH_FILTER,
  seedEvents,
  startEventsApplication,
} from "../../../../../testing/events-application";

import type { EventsApplication } from "../../../../../testing/events-application";

/** One event as the select tests read it. */
interface SelectedEvent {
  durationMinutes: null | number;
  end: string;
  name: null | string;
  tags: { path: string }[];
}

/**
 * Sends the events and eventGroupPages queries with a selection over HTTP to the
 * events module on a Postgres built by the real migration, reading what each
 * event keeps and that the groups do not change.
 */
describe("events selection end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let base: Record<string, Tag>;

  /** The first event, selected by the variable. */
  async function select(
    selection: null | Record<string, unknown>,
  ): Promise<SelectedEvent[]> {
    const body = await application.query(
      `query Events($filter: EventFilterGroupInput!, $select: EventSelectionInput) {
        events(filter: $filter, select: $select) {
          durationMinutes end name tags { path }
        }
      }`,
      { filter: MARCH_FILTER, select: selection },
    );

    expect(body.errors).toBeUndefined();

    return ((body.data ?? {}) as { events: SelectedEvent[] }).events;
  }

  /** The top two levels of groups, as JSON, with or without a selection. */
  async function groups(
    selection: null | Record<string, unknown>,
  ): Promise<unknown> {
    const body = await application.query(
      `query Groups(
        $filter: EventFilterGroupInput!
        $grouping: EventGroupingInput
        $select: EventSelectionInput
      ) {
        eventGroupPages(
          filter: $filter, grouping: $grouping, select: $select, depth: 2
        ) {
          nodes { id key label count childPage { nodes { id } } }
        }
      }`,
      {
        filter: MARCH_FILTER,
        grouping: { levels: [{ field: "year" }, { field: "month" }] },
        select: selection,
      },
    );

    expect(body.errors).toBeUndefined();

    return body.data ?? {};
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    base = await seedEvents(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("returns every column and tag without a selection", async () => {
    expect.hasAssertions();

    const [first] = await select(null);

    expect(first?.name).toBe("Mars Retrograde");
    expect(first?.durationMinutes).toBe(90);
    expect(first?.tags.length).toBeGreaterThan(0);
  });

  it("returns only the columns selected", async () => {
    expect.hasAssertions();

    const [first] = await select({ columns: ["start", "end"] });

    expect(first?.name).toBeNull();
    expect(first?.durationMinutes).toBeNull();
    expect(first?.end).toMatch(/^2026-/u);
  });

  it("returns only the tags beneath those selected, none for an empty list", async () => {
    expect.hasAssertions();

    const [kept] = await select({ tags: [`tag:${base["planet"]?.key ?? ""}`] });
    const [other] = await select({ tags: [base["aspect"]?.key ?? ""] });
    const [none] = await select({ tags: [] });

    expect(kept?.tags.map((tag) => tag.path)).toStrictEqual([
      "Planet / Mars / Retrograde",
    ]);
    expect(other?.tags).toStrictEqual([]);
    expect(none?.tags).toStrictEqual([]);
  });

  it("rejects a column an event lacks", async () => {
    expect.hasAssertions();

    const body = await application.query(
      `query Events($filter: EventFilterGroupInput!, $select: EventSelectionInput) {
        events(filter: $filter, select: $select) { name }
      }`,
      { filter: MARCH_FILTER, select: { columns: ["mood"] } },
    );

    expect(body.errors?.[0]?.message).toMatch(/column/u);
  });

  it("never changes the groups a selection is given beside", async () => {
    expect.hasAssertions();

    await expect(
      groups({ columns: ["name"], tags: [] }),
    ).resolves.toStrictEqual(await groups(null));
  });

  describe("a tag the isSelectable flag keeps out", () => {
    it("rejects a selection that names it, naming the tag key and the flag", async () => {
      expect.hasAssertions();

      const mars = base["mars"];

      if (mars === undefined) {
        throw new Error("The fixture seeds no tag mars");
      }

      const repository = application.database.repository(Tag);

      await repository.update({ id: mars.id }, { isSelectable: false });

      try {
        const body = await application.query(
          `query Events($filter: EventFilterGroupInput!, $select: EventSelectionInput) {
            events(filter: $filter, select: $select) { name }
            eventGroupPages(filter: $filter, select: $select) { totalCount }
          }`,
          {
            filter: MARCH_FILTER,
            select: { tags: [mars.key] },
          },
        );

        expect(body.errors?.at(0)?.message).toMatch(
          new RegExp(`${mars.key}.*isSelectable`, "u"),
        );
      } finally {
        await repository.update({ id: mars.id }, { isSelectable: true });
      }
    });
  });
});
