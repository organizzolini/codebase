import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import { Attribute } from "@codebase/caelundas-db";
import { ConditionOperator } from "@codebase/interface";

import { attributeRepository } from "../../../../../../../testing/attributes/attribute-repository";
import { on, toVariables } from "../../../../../../../testing/comparison/query";
import {
  attributeCalendarEvent,
  DATABASE_TIMEOUT_MILLISECONDS,
  insertCalendarEvent,
  refreshAttributeViews,
  seedEvents,
  seedFilterAttributes,
  startEventsApplication,
} from "../../../../../../../testing/events-application";

import type {
  Asked,
  Node,
} from "../../../../../../../testing/comparison/query";
import type { EventsApplication } from "../../../../../../../testing/events-application";

const EVENTS_QUERY = `
  query CalendarEvents($query: QueryInput!) {
    calendarEvents(query: $query) {
      eventPage { nodes { name } }
      groupPage { nodes { levels { key label } } }
    }
  }
`;

const ATTRIBUTES_QUERY = `
  query Attributes($filtering: FilteringInput) {
    attributes(filtering: $filtering) {
      attributes {
        count
        groupingSteps { slug }
        isFilterable
        isGroupable
        isMultivalued
        isSelectable
        isSortable
        operators
        parents { order slug }
        slug
        valueType
      }
    }
  }
`;

/** Every event's name, sorted. */
const EVERY_EVENT = [
  "Equinox Watch",
  "Lone Conjunct",
  "Mars Retrograde",
  "Moon Conjunct Mars",
  "Quiet Day",
  "Sun Enters Aries",
];

/** The attributes of the test root, in its order, which is by name. */
const TEST_ATTRIBUTES = [
  "aspect-rank",
  "aspect-stage",
  "body",
  "body-type",
  "direction",
  "harmonic",
  "lunar-apsis",
  "sign",
  "sign-portion",
  "simple-aspect",
  "solar-apsis",
];

const eventsSchema = z.object({
  calendarEvents: z.object({
    eventPage: z
      .object({ nodes: z.array(z.object({ name: z.string() })) })
      .nullable(),
    groupPage: z.object({ nodes: z.array(z.unknown()) }).nullable(),
  }),
});

const attributesSchema = z.object({
  attributes: z.object({
    attributes: z.array(
      z.object({
        count: z.number().nullable(),
        groupingSteps: z.array(z.object({ slug: z.string() })).nullable(),
        isFilterable: z.boolean(),
        isGroupable: z.boolean(),
        isMultivalued: z.boolean().nullable(),
        isSelectable: z.boolean(),
        isSortable: z.boolean(),
        operators: z.array(z.string()),
        parents: z
          .array(z.object({ order: z.number(), slug: z.string() }))
          .nullable(),
        slug: z.string(),
        valueType: z.string().nullable(),
      }),
    ),
  }),
});

/** Adds an Event root holding Temporality and Duration, as ingestion stores them. */
async function seedEventRoot(
  application: EventsApplication,
): Promise<Attribute[]> {
  return application.database.dataSource.transaction(async (manager) => {
    const attributes = manager.getRepository(Attribute);
    const link = async (
      source: Attribute,
      input: Partial<Attribute>,
    ): Promise<Attribute> => {
      const saved = await attributes.save(attributes.create(input));

      await manager
        .getRepository<{ sourceNode: string; targetNode: string }>(
          "AttributeEdge",
        )
        .insert({ sourceNode: source.id, targetNode: saved.id });

      return saved;
    };
    const root = await attributes.save(
      attributes.create({ key: "root_event", name: "Event", slug: "event" }),
    );
    const temporality = await link(root, {
      key: "temporality",
      name: "Temporality",
      rank: 1,
      slug: "temporality",
    });
    const progressive = await link(temporality, {
      key: "temporality_progressive",
      name: "Progressive",
      slug: "progressive",
    });
    const duration = await link(root, {
      key: "duration",
      name: "Duration",
      rank: 2,
      slug: "duration",
    });
    const hours = await link(duration, {
      key: "duration_hours",
      name: "Hours",
      slug: "hours",
    });

    return [progressive, hours];
  });
}

/** What a comparison is sent with, on a field whose first value this is. */
function valuesFor(operator: string, value: string): string[] {
  if (operator === "ANY") return [];

  if (operator === "BETWEEN") return ["1", "5"];

  return operator === "IS" || operator === "ALL_OF" ? [value] : ["1"];
}

/**
 * Whole headings in a filter, a grouping and a sorting, and the comparisons the
 * `attributes` answer lists, against a migrated Postgres.
 */
describe("calendar events input", { timeout: 120_000 }, () => {
  let application: EventsApplication;

  async function ask(asked: Asked): Promise<unknown> {
    const body = await application.query(EVENTS_QUERY, toVariables(asked));

    if (body.errors) return body.errors.map(({ message }) => message).join(" ");

    return eventsSchema.parse(body.data).calendarEvents;
  }

  /** The events kept by a filter, by name. */
  async function keep(...filtering: Node[]): Promise<unknown> {
    const answer = await ask({ attributes: ["name"], filtering });

    if (typeof answer === "string") return answer;

    return eventsSchema.shape.calendarEvents
      .parse(answer)
      .eventPage?.nodes.map(({ name }) => name)
      .toSorted();
  }

  async function readRows(
    root?: Node,
  ): Promise<z.infer<typeof attributesSchema>["attributes"]["attributes"]> {
    const body = await application.query(
      ATTRIBUTES_QUERY,
      root === undefined ? {} : { filtering: { root } },
    );

    expect(body.errors).toBeUndefined();

    return attributesSchema.parse(body.data).attributes.attributes;
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    const { database } = application;
    await seedEvents(database);
    await seedFilterAttributes(database);
    const conjunct = await attributeRepository(
      database.dataSource,
    ).findOneByOrFail({
      key: "simple-aspect_conjunct",
    });
    const eventValues = await seedEventRoot(application);
    await attributeCalendarEvent(database, "Mars Retrograde", eventValues);

    for (const [name, attributes, day] of [
      ["Lone Conjunct", [conjunct], "2026-04-02"],
      ["Quiet Day", [], "2026-04-03"],
    ] as const) {
      await insertCalendarEvent(database, {
        attributes,
        end: `${day}T12:00:00.000Z`,
        name,
        start: `${day}T12:00:00.000Z`,
      });
    }

    await refreshAttributeViews(database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("keeps and counts the events of a root, with an exception and reversed", async () => {
    expect.hasAssertions();

    const any = on("root-test", "ANY");
    const except = on("root-test", "ANY", "body-mars", "sign-aries");

    await expect(keep(any)).resolves.toStrictEqual(
      EVERY_EVENT.filter((name) => name !== "Quiet Day"),
    );
    await expect(keep({ not: any })).resolves.toStrictEqual(["Quiet Day"]);
    await expect(keep(except)).resolves.toStrictEqual(["Lone Conjunct"]);
    await expect(keep({ not: except })).resolves.toStrictEqual(
      EVERY_EVENT.filter((name) => name !== "Lone Conjunct"),
    );

    // The date rule beside a root still bounds the read.
    await expect(
      keep(on("date", "BETWEEN", "2026-04-02", "2026-04-02"), any),
    ).resolves.toStrictEqual(["Lone Conjunct"]);

    const rows = await readRows(except);
    const counts = new Map(rows.map(({ count, slug }) => [slug, count]));

    expect([
      counts.get("simple-aspect-conjunct"),
      counts.get("body-mars"),
    ]).toStrictEqual([1, 0]);
  });

  it("keeps an attribute as a value of itself, in a root's exceptions too", async () => {
    expect.hasAssertions();

    await expect(keep(on("body", "IS", "body"))).resolves.toStrictEqual([
      "Mars Retrograde",
      "Moon Conjunct Mars",
    ]);
    await expect(keep(on("root-test", "ANY", "body"))).resolves.toStrictEqual([
      "Equinox Watch",
      "Lone Conjunct",
      "Sun Enters Aries",
    ]);
  });

  it("takes any value of a root holding durations and weekdays", async () => {
    expect.hasAssertions();

    await expect(keep(on("root-event", "ANY"))).resolves.toStrictEqual(
      EVERY_EVENT,
    );
    // It starts on Wednesday, 4 March 2026, in New York, and lasts hours.
    await expect(
      keep(on("root-event", "ANY", "weekday-3")),
    ).resolves.not.toContain("Mars Retrograde");
    await expect(keep(on("weekday", "ANY"))).resolves.toStrictEqual(
      EVERY_EVENT,
    );
    await expect(keep(on("duration", "ANY"))).resolves.toStrictEqual([
      "Mars Retrograde",
    ]);
  });

  it("refuses an exception no attribute of the root lists", async () => {
    expect.hasAssertions();

    await expect(keep(on("root-test", "ANY", "weekday-3"))).resolves.toMatch(
      /exceptions/u,
    );
    await expect(keep(on("root-event", "ANY", "body-mars"))).resolves.toMatch(
      /exceptions/u,
    );
    await expect(keep(on("root-test", "IS", "body-mars"))).resolves.toMatch(
      /Unknown attribute "root-test"/u,
    );
  });

  it("groups a root as its attributes, each a level", async () => {
    expect.hasAssertions();

    const grouped = await ask({ levels: ["root-test"] });
    const events = await ask({ levels: ["root-event"] });

    expect(grouped).toStrictEqual(await ask({ levels: TEST_ATTRIBUTES }));
    expect(events).toStrictEqual(
      await ask({
        levels: ["temporality", "century", "end-century", "duration"],
      }),
    );
    expect(events).toMatchObject({ groupPage: {} });
    await expect(
      ask({ levels: ["root-event"], path: ["temporality/other"] }),
    ).resolves.toStrictEqual(
      await ask({
        levels: ["temporality", "century", "end-century", "duration"],
        path: ["temporality/other"],
      }),
    );
  });

  it("refuses roots standing for more levels than a grouping holds, and headings on a root", async () => {
    expect.hasAssertions();

    await expect(
      ask({ levels: ["root-test", "root-event", "day", "month"] }),
    ).resolves.toMatch(/at most 16 levels/u);
    await expect(
      ask({ filters: ["root-test/body-mars"], levels: ["root-test"] }),
    ).resolves.toMatch(/not a root/u);
  });

  it("sorts by a root as by its attributes, each once", async () => {
    expect.hasAssertions();

    const sorted = async (...fields: string[]): Promise<unknown> =>
      ask({
        attributes: ["name"],
        sorting: fields.map((field) => ({ field, order: "DESCENDING" })),
      });

    // Eleven attributes, more than the eight levels a sorting sends.
    await expect(sorted("root-test")).resolves.toMatchObject({
      eventPage: {},
    });
    await expect(sorted("sign", "root-test")).resolves.toMatchObject({
      eventPage: {},
    });
    await expect(sorted("root-event", "temporality")).resolves.toStrictEqual(
      await sorted("temporality", "start", "end", "duration"),
    );
  });

  it("answers roots that are not grouped, sorted or filtered by themselves", async () => {
    expect.hasAssertions();

    const rows = await readRows();
    const roots = rows.filter(({ parents }) => parents === null);

    expect(roots.map(({ slug }) => slug)).toContain("root-test");
    expect(
      roots.flatMap((row) => [
        row.isFilterable,
        row.isGroupable,
        row.isSelectable,
        row.isSortable,
        ...row.operators,
      ]),
    ).not.toContain(true);
    const values = rows.filter(
      ({ parents }) => parents && !parents[0]?.slug.startsWith("root-"),
    );

    expect(
      values.flatMap((row) => [row.isGroupable, row.isSortable]),
    ).not.toContain(true);
    expect(
      rows.find(({ slug }) => slug === "duration")?.groupingSteps,
    ).toBeNull();
  });

  it("takes every comparison it lists for each kind of attribute, and no other", async () => {
    expect.hasAssertions();

    const rows = await readRows();
    const kinds = new Map(
      rows
        .filter(({ isFilterable }) => isFilterable)
        .filter(({ parents }) => parents?.[0]?.slug.startsWith("root-"))
        .map((row) => [
          `${String(row.valueType)} ${row.operators.join(",")}`,
          row,
        ]),
    );
    const listed: string[] = [];
    const accepted: string[] = [];

    for (const [kind, { operators, slug }] of kinds) {
      const value =
        rows.find(({ parents }) => parents?.[0]?.slug === slug)?.slug ?? "1";

      for (const operator of Object.keys(ConditionOperator)) {
        const condition = on(slug, operator, ...valuesFor(operator, value));
        const body = await application.query(ATTRIBUTES_QUERY, {
          filtering: { root: condition },
        });

        if (operators.includes(operator)) listed.push(`${kind}: ${operator}`);
        if (!body.errors) accepted.push(`${kind}: ${operator}`);
      }
    }

    expect(accepted).toStrictEqual(listed);
    expect([...kinds.keys()].toSorted()).toMatchInlineSnapshot(`
      [
        "CATEGORY IS,ALL_OF,ANY",
        "CATEGORY IS,ALL_OF,ANY,BETWEEN,AT_LEAST,AT_MOST,GREATER_THAN,LESS_THAN",
        "CATEGORY IS,ANY",
        "DURATION IS,ALL_OF,ANY,BETWEEN,AT_LEAST,AT_MOST,GREATER_THAN,LESS_THAN",
        "NUMBER IS,BETWEEN,AT_LEAST,AT_MOST,GREATER_THAN,LESS_THAN",
        "TEXT CONTAINS",
      ]
    `);
  });
});
