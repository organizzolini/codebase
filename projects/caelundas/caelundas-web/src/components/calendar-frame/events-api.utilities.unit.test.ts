import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../testing/api/query-client";
import { AttributesDocument } from "../../graphql/generated/operations";

import { DEFAULT_CAELUNDAS_API_URL, queryApi } from "./events-api.constants";
import {
  findEventPage,
  findValuedAttributes,
  readCalendarEvents,
  toValuedAttributes,
} from "./events-api.utilities";

import type { CalendarEventsCall } from "./events-api.types";

/**
 * Stands in for `fetch`, answering with a JSON body.
 */
function answer(body: unknown): ReturnType<typeof stubFetch> {
  return stubFetch(Response.json(body));
}

/**
 * Stands in for `fetch` with one that answers only by being aborted.
 */
function stubHanging(): AbortSignal[] {
  const signals: AbortSignal[] = [];

  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>(async (_, init) => {
      const signal = init?.signal;

      return new Promise<Response>((_resolve, reject) => {
        if (signal) {
          signals.push(signal);
          signal.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        }
      });
    }),
  );

  return signals;
}

/** Stands in for the API, answering each operation of a request by its page. */
function stubPages(): unknown[] {
  const bodies: unknown[] = [];

  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>(async (_, init) => {
      await Promise.resolve();

      const body: unknown = JSON.parse(z.string().parse(init?.body));
      const answers = z
        .array(pageSchema)
        .parse([body].flat())
        .map(({ variables }) => variables.query.pagination.page)
        .map((page) => ({
          data: {
            calendarEvents: {
              eventPage: null,
              groupPage: null,
              timezone: `page ${String(page)}`,
            },
          },
        }));

      bodies.push(body);

      return Response.json(Array.isArray(body) ? answers : answers[0]);
    }),
  );

  return bodies;
}

/** One read of a page. */
function toPage(page: number): CalendarEventsCall {
  return { query: { pagination: { page, size: 10 } } };
}

/** The part of an operation the stub answers by. */
const pageSchema = z.object({
  variables: z.object({
    query: z.object({ pagination: z.object({ page: z.number() }) }),
  }),
});

const client = createTestQueryClient();

describe("events api", () => {
  beforeEach(() => {
    client.clear();
  });

  describe("graphql client", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("calls the local default address when the build variable is unset", async () => {
      expect.hasAssertions();

      const stub = answer({ data: {} });

      await queryApi(AttributesDocument, {});

      expect(stub).toHaveBeenCalledWith(
        DEFAULT_CAELUNDAS_API_URL,
        expect.objectContaining({ method: "POST" }),
      );
    });

    it("calls the address the build variable gives", async () => {
      expect.hasAssertions();

      const stub = answer({ data: {} });
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "https://api.example.test/graphql");
      vi.resetModules();
      const configured = await import("./events-api.constants");

      await configured.queryApi(AttributesDocument, {});

      expect(stub).toHaveBeenCalledWith(
        "https://api.example.test/graphql",
        expect.anything(),
      );
    });

    it("names the calendar service when it is unavailable", async () => {
      expect.hasAssertions();

      stubFetch(new Response("<!DOCTYPE html>", { status: 503 }));

      await expect(queryApi(AttributesDocument, {})).rejects.toThrow(
        "The calendar service is unavailable (503). It may be restarting — try again in a moment.",
      );
    });

    describe("reads through the client", () => {
      it("throws when calendarEvents returns no eventPage for a page read", async () => {
        expect.hasAssertions();

        answer({
          data: {
            calendarEvents: {
              eventPage: null,
              groupPage: null,
              timezone: "UTC",
              values: [],
            },
          },
        });

        await expect(
          findEventPage(client, {
            days: ["2026-01-01", "2026-01-31"],
            page: { page: 1, size: 10 },
          }),
        ).rejects.toThrow("Missing eventPage in calendarEvents response.");
      });
    });
  });

  describe(toValuedAttributes, () => {
    const row = {
      count: null,
      defaultFilter: null,
      groupingSteps: [],
      icon: null,
      isDisabled: false,
      isFilterable: false,
      isFilteringRequired: false,
      isGroupable: true,
      isGroupingDefault: false,
      isMultivalued: false,
      isSelectable: true,
      isSelectingDefault: false,
      isSortable: true,
      note: "",
      operators: [],
      parents: [],
      section: null,
      valueType: null,
    };
    const step = (slug: string, name: string): { name: string; slug: string } =>
      ({ name, slug }) as const;
    const under = (
      slug: string,
    ): { parents: { order: number; slug: string }[] } => ({
      parents: [{ order: 1, slug }],
    });
    const rows = [
      { ...row, name: "Event", slug: "root-event" },
      {
        ...row,
        ...under("root-event"),
        groupingSteps: [],
        isFilterable: true,
        isGroupingDefault: true,
        name: "Event Type",
        note: "What it is.",
        section: "Event",
        slug: "event-type",
      },
      {
        ...row,
        ...under("root-event"),
        groupingSteps: [
          step("decade", "Decade"),
          step("year", "Year"),
          step("day", "Day"),
        ],
        name: "Start",
        slug: "start",
        valueType: "DATE" as const,
      },
      {
        ...row,
        ...under("root-event"),
        groupingSteps: [
          step("end-century", "Century"),
          step("end-weekday", "Weekday"),
        ],
        name: "End",
        slug: "end",
        valueType: "DATE" as const,
      },
      {
        ...row,
        ...under("event-type"),
        count: 3,
        icon: "moon",
        name: "Retrograde",
        slug: "event-type_retrograde",
      },
    ];

    it("lists each attribute with its values, under its own names and counts", () => {
      expect.hasAssertions();

      const [eventType] = toValuedAttributes(rows);

      expect(eventType).toStrictEqual({
        icon: null,
        id: "event-type",
        isDefaultGroup: true,
        isDerived: false,
        isFilterable: true,
        isGroupable: true,
        isSelectable: true,
        isSortable: true,
        name: "Event Type",
        note: "What it is.",
        section: "Event",
        values: [
          {
            count: 3,
            icon: "moon",
            id: "event-type_retrograde",
            isDefaultGroup: false,
            isFilterable: false,
            isGroupable: true,
            isSelectable: true,
            isSortable: true,
            name: "Retrograde",
            note: null,
            section: null,
          },
        ],
      });
    });

    it("lists start's and end's steps as date groups, in the answer's order, and no root", () => {
      expect.hasAssertions();

      const valuedAttributes = toValuedAttributes(rows);

      expect(valuedAttributes.map(({ id, name }) => [id, name])).toStrictEqual([
        ["event-type", "Event Type"],
        ["decade", "Start / Decade"],
        ["year", "Start / Year"],
        ["day", "Start / Day"],
        ["end-century", "End / Century"],
        ["end-weekday", "End / Weekday"],
      ]);
      expect(valuedAttributes[1]).toStrictEqual({
        eventField: {
          icon: null,
          isSelectable: true,
          isSortable: true,
          name: "Start",
          note: null,
          slug: "start",
        },
        icon: "calendar-range",
        id: "decade",
        isDefaultGroup: false,
        isDerived: true,
        isFilterable: false,
        isGroupable: true,
        isSelectable: false,
        isSortable: false,
        name: "Start / Decade",
        note: "The decade an event starts in",
        period: "decade",
        periodName: "Decade",
        section: null,
        values: [],
      });
    });

    it("names a date group as the answer does, leaving out a period it cannot key", () => {
      expect.hasAssertions();

      const valuedAttributes = toValuedAttributes([
        { ...row, name: "Event", slug: "root-event" },
        {
          ...row,
          ...under("root-event"),
          groupingSteps: [
            step("weekday", "Day of Week"),
            step("quarter", "Quarter"),
          ],
          name: "Beginning",
          note: "When it begins.",
          slug: "start",
          valueType: "DATE" as const,
        },
      ]);

      expect(
        valuedAttributes.map(({ icon, isFilterable, name, note }) => [
          name,
          icon,
          note,
          isFilterable,
        ]),
      ).toStrictEqual([
        [
          "Beginning / Day of Week",
          "calendar-check",
          "The day of the week an event starts on",
          false,
        ],
      ]);
    });

    it("leaves out a row only a filter takes", () => {
      expect.hasAssertions();

      const valuedAttributes = toValuedAttributes([
        { ...row, name: "Event", slug: "root-event" },
        {
          ...row,
          ...under("root-event"),
          isFilterable: true,
          isGroupable: false,
          isSelectable: false,
          isSortable: false,
          name: "Text",
          slug: "text",
          valueType: "TEXT" as const,
        },
      ]);

      expect(valuedAttributes).toStrictEqual([]);
    });

    it("keeps a stepped attribute out of the menus its column is in", () => {
      expect.hasAssertions();

      const [duration] = toValuedAttributes([
        { ...row, name: "Event", slug: "root-event" },
        {
          ...row,
          ...under("root-event"),
          groupingSteps: [step("duration_day", "Day")],
          name: "Length",
          slug: "duration",
          valueType: "CATEGORY" as const,
        },
      ]);

      expect(duration).toMatchObject({
        eventField: {
          isSelectable: true,
          isSortable: true,
          name: "Length",
          slug: "duration",
        },
        isDerived: false,
        isSelectable: false,
        isSortable: false,
      });
    });
  });

  describe("reads made at about the same time", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("go out as one request, whoever makes them, and each gets its own answer", async () => {
      const bodies = stubPages();
      const [[first, second], [third]] = await Promise.all([
        readCalendarEvents(client, [toPage(1), toPage(2)]),
        readCalendarEvents(client, [toPage(3)]),
      ]);

      expect(bodies).toHaveLength(1);
      expect(bodies[0]).toHaveLength(3);
      expect(
        [first, second, third].map((read) => read?.timezone),
      ).toStrictEqual(["page 1", "page 2", "page 3"]);
    });

    it("leave out a read no longer wanted when the request goes", async () => {
      const bodies = stubPages();
      const controller = new AbortController();
      const dropped = readCalendarEvents(
        client,
        [toPage(1)],
        controller.signal,
      );
      const kept = readCalendarEvents(client, [toPage(2)]);

      controller.abort(new Error("closed"));

      await expect(dropped).rejects.toThrow("closed");
      await expect(kept).resolves.toHaveLength(1);
      expect(bodies).toStrictEqual([
        expect.objectContaining({ variables: toPage(2) }),
      ]);
    });

    it("keep their request until none of them is wanted", async () => {
      const signals = stubHanging();
      const controllers = [new AbortController(), new AbortController()];
      const reads = Promise.allSettled(
        controllers.map(async ({ signal }, at) =>
          readCalendarEvents(client, [toPage(at + 1)], signal),
        ),
      );

      await vi.waitFor(() => {
        expect(signals).toHaveLength(1);
      });
      controllers[0]?.abort();

      expect(signals[0]?.aborted).toBe(false);

      controllers[1]?.abort();
      await reads;

      expect(signals[0]?.aborted).toBe(true);
    });
  });

  describe("aborting", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("aborts the fetch of a read nothing else waits on", async () => {
      const signals = stubHanging();
      const controller = new AbortController();
      const read = findValuedAttributes(client, undefined, controller.signal);

      controller.abort(new Error("superseded"));

      await expect(read).rejects.toThrow("superseded");
      expect(signals.map((signal) => signal.aborted)).toStrictEqual([true]);
    });

    it("keeps the fetch another read waits on", async () => {
      const signals = stubHanging();
      const controller = new AbortController();
      const read = findValuedAttributes(client, undefined, controller.signal);

      void findValuedAttributes(client).catch(() => {});
      controller.abort(new Error("superseded"));

      expect(signals.map((signal) => signal.aborted)).toStrictEqual([false]);

      await client.cancelQueries();

      expect(signals).toHaveLength(1);
      await expect(read).rejects.toThrow("superseded");
    });

    it("sends nothing once already aborted", async () => {
      const signals = stubHanging();

      await expect(
        findValuedAttributes(client, undefined, AbortSignal.abort()),
      ).rejects.toThrow("aborted");
      expect(signals).toStrictEqual([]);
    });
  });
});
