import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  seedEvents,
  startEventsApplication,
} from "../../../testing/events-application";

import type { EventsApplication } from "../../../testing/events-application";
import type { Tag } from "@codebase/caelundas-db";

/** One event as the select tests read it. */
interface SelectedEvent {
  durationMinutes: null | number;
  end: string;
  name: null | string;
  tags: { path: string }[];
}

const PERIOD = {
  end: "2026-04-01T00:00:00.000Z",
  start: "2026-03-01T00:00:00.000Z",
};

/**
 * Sends the events and eventGroups queries with a selection over HTTP to the
 * events module on a Postgres built by the real migration, reading what each
 * event keeps and that the groups do not change.
 */
describe("events selecting end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let base: Record<string, Tag>;

  /** The first event, selected by the variable. */
  async function select(
    selection: null | Record<string, unknown>,
  ): Promise<SelectedEvent[]> {
    const body = await application.query(
      `query Events($period: PeriodInput!, $select: EventSelectionInput) {
        events(period: $period, select: $select) {
          durationMinutes end name tags { path }
        }
      }`,
      { period: PERIOD, select: selection },
    );

    expect(body.errors).toBeUndefined();

    return ((body.data ?? {}) as { events: SelectedEvent[] }).events;
  }

  /** The group tree, as JSON, with or without a selection. */
  async function groups(
    selection: null | Record<string, unknown>,
  ): Promise<unknown> {
    const body = await application.query(
      `query Groups(
        $period: PeriodInput!
        $grouping: EventGroupingInput
        $select: EventSelectionInput
      ) {
        eventGroups(period: $period, grouping: $grouping, select: $select) {
          id key label count children { id }
        }
      }`,
      {
        grouping: { levels: [{ field: "year" }, { field: "month" }] },
        period: PERIOD,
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

    const [kept] = await select({ tags: [`tag:${base["planet"]?.id ?? ""}`] });
    const [other] = await select({ tags: [base["aspect"]?.id ?? ""] });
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
      `query Events($period: PeriodInput!, $select: EventSelectionInput) {
        events(period: $period, select: $select) { name }
      }`,
      { period: PERIOD, select: { columns: ["mood"] } },
    );

    expect(body.errors?.[0]?.message).toMatch(/column/u);
  });

  it("never changes the groups a selection is given beside", async () => {
    expect.hasAssertions();

    await expect(
      groups({ columns: ["name"], tags: [] }),
    ).resolves.toStrictEqual(await groups(null));
  });
});
