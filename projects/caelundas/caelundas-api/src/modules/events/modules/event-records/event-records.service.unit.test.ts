import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { CalendarEvent } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createCalendarEventRow,
  createFakeQueryBuilder,
} from "../../../../../testing/calendar-event-rows";
import { createTags } from "../../../../../testing/tags/tag-index";
import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../tags/tags.service";

import {
  BATCH_TIMEOUT_MILLISECONDS,
  EVENT_BATCH_SIZE,
  MAXIMUM_EVENTS,
} from "./event-records.constants";
import { EventRecordsService } from "./event-records.service";

import type { TagIndex } from "../../../tags/tags.types";
import type { EventRow } from "./event-records.types";

const MARS = "0199b1a0-0000-7000-8000-000000000001";
const PLANET = "0199b1a0-0000-7000-8000-000000000002";

/** Builds the service over batches the database answers in turn. */
async function build(batches: readonly (readonly EventRow[])[]): Promise<{
  builders: ReturnType<typeof createFakeQueryBuilder>[];
  index: TagIndex;
  service: EventRecordsService;
}> {
  const { index, service: tags } = await createTags([
    {
      children: [{ id: MARS, key: "planet_mars", name: "Mars" }],
      id: PLANET,
      key: "planet",
      name: "Planet",
    },
  ]);
  const builders = batches.map((rows) => createFakeQueryBuilder(rows));
  const createQueryBuilder = vi.fn<() => unknown>();

  for (const builder of builders) {
    createQueryBuilder.mockReturnValueOnce(builder);
  }

  const { instance } = await buildTestingModule(EventRecordsService, {
    providers: [
      NaturalOrderService,
      { provide: TagsService, useValue: tags },
      {
        provide: getRepositoryToken(CalendarEvent),
        useValue: { createQueryBuilder },
      },
    ],
  });

  return { builders, index, service: instance };
}

/** A full batch of rows, so the service asks for another. */
function fillBatch(): EventRow[] {
  return Array.from({ length: EVENT_BATCH_SIZE }, (_, step) => row(`e${step}`));
}

/** A row at one instant. */
function row(id: string, tagIds?: string[]): EventRow {
  const instant = "2026-03-01T00:00:00.000Z";

  return createCalendarEventRow({
    end: instant,
    id,
    start: instant,
    ...(tagIds === undefined ? {} : { tagIds }),
  });
}

/** The where clauses a query was given. */
function wheres({
  calls,
}: ReturnType<typeof createFakeQueryBuilder>): unknown[][] {
  return calls
    .filter(([method]) => method === "andWhere")
    .map(([, ...parameters]) => parameters);
}

describe(EventRecordsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventRecordsService, {
      providers: [
        { provide: getRepositoryToken(CalendarEvent), useValue: {} },
        { provide: NaturalOrderService, useValue: {} },
        { provide: TagsService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(EventRecordsService);
  });

  it("reads until a batch comes back short, each after the last row of the one before", async () => {
    expect.hasAssertions();

    const { builders, index, service } = await build([
      fillBatch(),
      [row("last")],
    ]);
    const events = await service.read({}, null, index);

    expect(events).toHaveLength(EVENT_BATCH_SIZE + 1);
    expect(events.at(-1)?.id).toBe("last");
    expect(builders.map((builder) => wheres(builder))).toStrictEqual([
      [],
      [
        [
          "(event.start, event.id) > (:lastStart, :lastId)",
          {
            lastId: `e${EVENT_BATCH_SIZE - 1}`,
            lastStart: "2026-03-01T00:00:00.000Z",
          },
        ],
      ],
    ]);
  });

  it("bounds what it reads by the local days of the range", async () => {
    expect.hasAssertions();

    const { builders, index, service } = await build([[]]);

    await expect(
      service.read({ dates: ["2026-03-01", "2026-03-09"] }, null, index),
    ).resolves.toStrictEqual([]);
    expect(builders.flatMap((builder) => wheres(builder))).toStrictEqual([
      [
        "event.endLocalDay >= :firstDay AND event.startLocalDay <= :lastDay",
        { firstDay: "2026-03-01", lastDay: "2026-03-09" },
      ],
    ]);
  });

  it("shares one tag set between the events carrying the same tags", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      [row("a", [MARS]), row("b", [MARS]), row("c")],
    ]);
    const [first, second, untagged] = await service.read({}, null, index);

    expect(first?.allTagIds).toStrictEqual(new Set([MARS, PLANET]));
    expect(second?.allTagIds).toBe(first?.allTagIds);
    expect(second?.tags).toBe(first?.tags);
    expect(untagged?.directTagIds).toStrictEqual([]);
  });

  it("refuses to hold more events than the maximum", async () => {
    expect.hasAssertions();

    const batch = fillBatch();
    const { index, service } = await build(
      Array.from(
        { length: MAXIMUM_EVENTS / EVENT_BATCH_SIZE + 1 },
        () => batch,
      ),
    );

    await expect(service.read({}, null, index)).rejects.toThrow(
      "More than 110,000 events match. Choose fewer days or add a filter.",
    );
  });

  it("reads past the maximum while the filter keeps fewer", async () => {
    expect.hasAssertions();

    const batch = fillBatch();
    const { index, service } = await build([
      ...Array.from(
        { length: MAXIMUM_EVENTS / EVENT_BATCH_SIZE + 1 },
        () => batch,
      ),
      [],
    ]);

    await expect(
      service.read({}, ({ id }) => id === "none", index),
    ).resolves.toStrictEqual([]);
  });

  it("runs one read at a time, the next even after one fails", async () => {
    expect.hasAssertions();

    const { builders, index, service } = await build([[], [row("waited")]]);
    let fail: (error: Error) => void = vi.fn<(error: Error) => void>();
    const held = new Promise<EventRow[]>((_resolve, reject) => {
      fail = reject;
    });
    const getRawMany = vi.fn<() => Promise<EventRow[]>>().mockReturnValue(held);

    Object.assign(builders[0] ?? {}, { getRawMany });

    const running = service.read({}, null, index);
    const waiting = service.read({}, null, index);

    await vi.waitFor(() => {
      expect(getRawMany).toHaveBeenCalledTimes(1);
    });

    expect(builders[1]?.calls).toStrictEqual([]);

    fail(new Error("connection lost"));

    await expect(running).rejects.toThrow("connection lost");
    await expect(waiting).resolves.toHaveLength(1);
  });

  it("gives up on a batch the database never answers, so later reads run", async () => {
    expect.hasAssertions();

    const { builders, index, service } = await build([[], [row("waited")]]);

    Object.assign(builders[0] ?? {}, {
      getRawMany: async () => new Promise<EventRow[]>(() => {}),
    });
    vi.useFakeTimers();

    try {
      const outcomes = Promise.allSettled([
        service.read({}, null, index),
        service.read({}, null, index),
      ]);

      await vi.advanceTimersByTimeAsync(BATCH_TIMEOUT_MILLISECONDS);

      await expect(outcomes).resolves.toMatchObject([
        {
          reason: {
            message: "The database took too long to answer. Try again.",
          },
          status: "rejected",
        },
        { status: "fulfilled", value: [{ id: "waited" }] },
      ]);
    } finally {
      vi.useRealTimers();
    }
  });
});
