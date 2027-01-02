import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NotificationDeliveryService } from "../notification-delivery/notification-delivery.service";
import { NotificationMessageService } from "../notification-message/notification-message.service";
import { NotificationQueryService } from "../notification-query/notification-query.service";
import { PushSubscriptionsService } from "../push-subscriptions/push-subscriptions.service";

import { NotificationScheduleService } from "./notification-schedule.service";

import type {
  EventMoment,
  OngoingEvent,
} from "../notification-query/notification-query.types";
import type { LinkedSubscription } from "./notification-schedule.types";

const NOW = new Date("2027-03-10T15:24:30.000Z");
const MINUTE = new Date("2027-03-10T15:24:00.000Z");
const SINCE = new Date("2027-03-10T15:23:00.000Z");

const claimed = (
  overrides: Partial<LinkedSubscription> = {},
): LinkedSubscription => ({
  authenticationSecret: "auth",
  endpoint: "one",
  filtering: { root: { and: [] } },
  firstDay: null,
  id: "1",
  lastDay: null,
  link: "?one",
  moments: ["start"],
  publicKey: "p256dh",
  since: SINCE,
  summaryTime: null,
  summaryZone: null,
  ...overrides,
});

const event: EventMoment = {
  instant: MINUTE,
  moment: "start",
  name: "Mars in Virgo",
};

const lasting: OngoingEvent = {
  name: "Venus in Leo",
  since: new Date("2027-03-05T15:24:00.000Z"),
  until: new Date("2027-03-20T15:24:00.000Z"),
};

/** Builds the service over the subscriptions and moments due. */
async function build({
  hasMoments = true,
  moments = [event],
  ongoing = [lasting],
  publicKey = "key",
  // A subscription here holds what its link reads as.
  readLink = (link) => {
    const found = subscriptions.find(
      (subscription) => subscription.link === link,
    );
    const { filtering, firstDay, lastDay } = found ?? claimed();

    return { filtering, firstDay, lastDay };
  },
  subscriptions = [claimed()],
}: {
  hasMoments?: boolean;
  moments?: EventMoment[];
  ongoing?: OngoingEvent[];
  publicKey?: null | string;
  readLink?: NotificationQueryService["readLink"];
  subscriptions?: LinkedSubscription[];
} = {}): Promise<{
  claim: ReturnType<typeof vi.fn<PushSubscriptionsService["claim"]>>;
  error: ReturnType<typeof vi.fn<LoggerService["error"]>>;
  findMoments: ReturnType<
    typeof vi.fn<NotificationQueryService["findMoments"]>
  >;
  findOngoing: ReturnType<
    typeof vi.fn<NotificationQueryService["findOngoing"]>
  >;
  finish: ReturnType<typeof vi.fn<PushSubscriptionsService["finish"]>>;
  hasMomentsAsked: ReturnType<
    typeof vi.fn<NotificationQueryService["hasMoments"]>
  >;
  release: ReturnType<typeof vi.fn<PushSubscriptionsService["release"]>>;
  remove: ReturnType<typeof vi.fn<PushSubscriptionsService["remove"]>>;
  removeClaimed: ReturnType<
    typeof vi.fn<PushSubscriptionsService["removeClaimed"]>
  >;
  send: ReturnType<typeof vi.fn<NotificationDeliveryService["send"]>>;
  service: NotificationScheduleService;
}> {
  const claim = vi
    .fn<PushSubscriptionsService["claim"]>()
    .mockResolvedValue(subscriptions);
  const error = vi.fn<LoggerService["error"]>();
  const findMoments = vi
    .fn<NotificationQueryService["findMoments"]>()
    .mockResolvedValue(moments);
  const findOngoing = vi
    .fn<NotificationQueryService["findOngoing"]>()
    .mockResolvedValue(ongoing);
  const finish = vi
    .fn<PushSubscriptionsService["finish"]>()
    .mockResolvedValue();
  const hasMomentsAsked = vi
    .fn<NotificationQueryService["hasMoments"]>()
    .mockResolvedValue(hasMoments);
  const release = vi
    .fn<PushSubscriptionsService["release"]>()
    .mockResolvedValue();
  const remove = vi
    .fn<PushSubscriptionsService["remove"]>()
    .mockResolvedValue(true);
  const removeClaimed = vi
    .fn<PushSubscriptionsService["removeClaimed"]>()
    .mockResolvedValue();
  const send = vi
    .fn<NotificationDeliveryService["send"]>()
    .mockResolvedValue("sent");
  const { instance: service } = await buildTestingModule(
    NotificationScheduleService,
    {
      providers: [
        NotificationMessageService,
        {
          provide: LoggerService,
          useValue: { error, setContext: vi.fn<() => void>() },
        },
        {
          provide: NotificationDeliveryService,
          useValue: { publicKey, send },
        },
        {
          provide: NotificationQueryService,
          useValue: {
            findMoments,
            findOngoing,
            hasMoments: hasMomentsAsked,
            readLink,
          },
        },
        {
          provide: PushSubscriptionsService,
          useValue: { claim, finish, release, remove, removeClaimed },
        },
      ],
    },
  );

  return {
    claim,
    error,
    findMoments,
    findOngoing,
    finish,
    hasMomentsAsked,
    release,
    remove,
    removeClaimed,
    send,
    service,
  };
}

describe(NotificationScheduleService, () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NotificationScheduleService, {
      providers: [
        { provide: NotificationDeliveryService, useValue: {} },
        { provide: NotificationMessageService, useValue: {} },
        { provide: NotificationQueryService, useValue: {} },
        { provide: PushSubscriptionsService, useValue: {} },
        LoggerService,
      ],
    });

    expect(instance).toBeInstanceOf(NotificationScheduleService);
  });

  it("sends each subscription what its query had since the last minute", async () => {
    expect.hasAssertions();

    const other = claimed({ endpoint: "two", id: "2", link: "?two" });
    const { claim, findMoments, finish, send, service } = await build({
      subscriptions: [claimed(), other],
    });

    await service.tick();

    expect(claim).toHaveBeenCalledWith(MINUTE);
    // One query, so one read.
    expect(findMoments).toHaveBeenCalledExactlyOnceWith(claimed(), {
      from: SINCE,
      to: MINUTE,
    });
    expect(
      send.mock.calls.map(([{ endpoint }, { title }]) => [endpoint, title]),
    ).toStrictEqual([
      ["one", "Mars in Virgo starts"],
      ["two", "Mars in Virgo starts"],
    ]);
    expect(finish).toHaveBeenCalledExactlyOnceWith(["1", "2"], MINUTE);
  });

  it("reads each query, and no moment older than an hour", async () => {
    expect.hasAssertions();

    const { findMoments, service } = await build({
      subscriptions: [
        claimed(),
        claimed({
          id: "2",
          moments: ["end"],
          since: new Date("2027-03-01T00:00:00.000Z"),
        }),
      ],
    });

    await service.tick();

    expect(findMoments.mock.calls.map(([, { from }]) => from)).toStrictEqual([
      SINCE,
      new Date("2027-03-10T14:24:00.000Z"),
    ]);
  });

  it("asks no query when no event at all is due", async () => {
    expect.hasAssertions();

    const { findMoments, finish, hasMomentsAsked, send, service } = await build(
      {
        hasMoments: false,
        subscriptions: [claimed(), claimed({ id: "2", moments: ["end"] })],
      },
    );

    await service.tick();

    // Asked once for both queries.
    expect(hasMomentsAsked).toHaveBeenCalledTimes(1);
    expect(finish).toHaveBeenCalledExactlyOnceWith(["1", "2"], MINUTE);
    expect(findMoments).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("forgets a browser that unsubscribed and returns one to try later", async () => {
    expect.hasAssertions();

    const gone = claimed();
    const busy = claimed({ endpoint: "two", id: "2" });
    const { finish, release, remove, send, service } = await build({
      subscriptions: [gone, busy, claimed({ endpoint: "three", id: "3" })],
    });

    send.mockResolvedValueOnce("gone").mockResolvedValueOnce("later");
    await service.tick();

    expect(remove).toHaveBeenCalledExactlyOnceWith("one");
    expect(release).toHaveBeenCalledExactlyOnceWith(["2"], MINUTE);
    expect(finish).toHaveBeenCalledExactlyOnceWith(["3"], MINUTE);
  });

  it("returns the subscriptions of a query that fails, and sends the others", async () => {
    expect.hasAssertions();

    const broken = claimed();
    const { error, findMoments, release, send, service } = await build({
      subscriptions: [
        broken,
        claimed({ endpoint: "two", id: "2", moments: ["end"] }),
      ],
    });

    findMoments.mockRejectedValueOnce(new Error("no database"));
    findMoments.mockRejectedValueOnce("no database");
    await service.tick();

    expect(error).toHaveBeenCalledTimes(2);
    expect(release.mock.calls).toStrictEqual([
      [["1"], MINUTE],
      [["2"], MINUTE],
    ]);

    await service.tick();

    expect(send).toHaveBeenCalledTimes(2);
  });

  // Noon in New York is 17:00 UTC in winter and 16:00 in summer.
  it.each([
    {
      now: "2027-02-28T17:00:00.000Z",
      title: "Your notifications start tomorrow",
    },
    {
      now: "2027-03-28T16:00:00.000Z",
      title: "Your notifications end in 3 days",
    },
    { now: "2027-03-31T16:00:00.000Z", title: "Your notifications end today" },
    { now: "2027-03-31T16:01:00.000Z", title: undefined },
  ])("warns $title at $now", async ({ now, title }) => {
    expect.hasAssertions();

    const at = new Date(now);
    const { send, service } = await build({
      moments: [],
      subscriptions: [
        claimed({
          firstDay: "2027-03-01",
          lastDay: "2027-03-31",
          since: new Date(at.getTime() - 60_000),
        }),
      ],
    });

    vi.setSystemTime(at);
    await service.tick();

    expect(send.mock.calls.map(([, sent]) => sent.title)).toStrictEqual(
      title === undefined ? [] : [title],
    );
  });

  it("does not warn that a short range ends before it starts", async () => {
    expect.hasAssertions();

    const at = new Date("2027-03-28T16:00:00.000Z");
    const { send, service } = await build({
      moments: [],
      subscriptions: [
        claimed({
          firstDay: "2027-03-30",
          lastDay: "2027-03-31",
          since: new Date(at.getTime() - 60_000),
        }),
      ],
    });

    vi.setSystemTime(at);
    await service.tick();

    expect(send).not.toHaveBeenCalled();
  });

  it.each([
    { now: "2027-03-10T14:00:00.000Z", title: "a winter morning in Chicago" },
    { now: "2027-03-20T13:00:00.000Z", title: "a summer morning there" },
  ])("sums up at the time of day asked for, $title", async ({ now }) => {
    expect.hasAssertions();

    const at = new Date(now);
    const summary = { summaryTime: "08:00", summaryZone: "America/Chicago" };
    const since = new Date(at.getTime() - 60_000);
    const { findMoments, findOngoing, send, service } = await build({
      hasMoments: false,
      subscriptions: [
        claimed({ ...summary, since }),
        claimed({ endpoint: "two", id: "2", since }),
        claimed({ ...summary, endpoint: "three", id: "3", since }),
        claimed({
          ...summary,
          endpoint: "four",
          id: "4",
          since,
          summaryTime: "08:01",
        }),
      ],
    });

    vi.setSystemTime(at);
    await service.tick();

    expect(
      send.mock.calls.map(([{ endpoint }, { title }]) => [endpoint, title]),
    ).toStrictEqual([
      ["one", "1 ongoing event"],
      ["three", "1 ongoing event"],
    ]);
    // One query, so one read.
    expect(findOngoing).toHaveBeenCalledTimes(1);
    expect(findMoments).not.toHaveBeenCalled();
  });

  it("sums up a time before midnight that a minute after it makes up for", async () => {
    expect.hasAssertions();

    const { send, service } = await build({
      hasMoments: false,
      subscriptions: [
        claimed({
          since: new Date("2027-03-10T14:55:00.000Z"),
          summaryTime: "23:58",
          summaryZone: "Asia/Tokyo",
        }),
      ],
    });

    vi.setSystemTime(new Date("2027-03-10T15:02:00.000Z"));
    await service.tick();

    expect(send).toHaveBeenCalledTimes(1);
  });

  it("sends no summary when nothing is ongoing", async () => {
    expect.hasAssertions();

    const { finish, send, service } = await build({
      hasMoments: false,
      ongoing: [],
      subscriptions: [
        claimed({ summaryTime: "15:24", summaryZone: "Europe/London" }),
      ],
    });

    await service.tick();

    expect(send).not.toHaveBeenCalled();
    expect(finish).toHaveBeenCalledExactlyOnceWith(["1"], MINUTE);
  });

  it.each([
    { kept: true, lastDay: "2027-02-08" },
    { kept: false, lastDay: "2027-02-07" },
  ])(
    "keeps a browser 30 days past $lastDay: $kept",
    async ({ kept, lastDay }) => {
      expect.hasAssertions();

      const { finish, removeClaimed, service } = await build({
        hasMoments: false,
        subscriptions: [claimed({ lastDay })],
      });

      await service.tick();

      expect(removeClaimed.mock.calls).toStrictEqual(
        kept ? [] : [["1", MINUTE]],
      );
      expect(finish.mock.calls).toStrictEqual(kept ? [[["1"], MINUTE]] : []);
    },
  );

  it("keeps a subscription whose link it cannot read, and sends the others", async () => {
    expect.hasAssertions();

    const { error, release, removeClaimed, send, service } = await build({
      readLink: (link) => {
        if (link === "?old") throw new Error("unreadable");

        return {
          filtering: claimed().filtering,
          firstDay: null,
          lastDay: null,
        };
      },
      subscriptions: [
        claimed({ link: "?old" }),
        claimed({ endpoint: "two", id: "2" }),
      ],
    });

    await service.tick();

    expect(error).toHaveBeenCalledTimes(1);
    expect(release).toHaveBeenNthCalledWith(1, ["1"], MINUTE);
    expect(removeClaimed).not.toHaveBeenCalled();
    expect(send.mock.calls.map(([{ endpoint }]) => endpoint)).toStrictEqual([
      "two",
    ]);
  });

  it("sends nothing without a key", async () => {
    expect.hasAssertions();

    const { claim, service } = await build({ publicKey: null });

    await service.tick();

    expect(claim).not.toHaveBeenCalled();
  });
});
