import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NotificationDeliveryService } from "./modules/notification-delivery/notification-delivery.service";
import { NotificationMessageService } from "./modules/notification-message/notification-message.service";
import { NotificationQueryService } from "./modules/notification-query/notification-query.service";
import { PushSubscriptionsService } from "./modules/push-subscriptions/push-subscriptions.service";
import { NotificationsService } from "./notifications.service";

import type { NotificationRange } from "./modules/notification-query/notification-query.types";

const FILTERING = { root: { and: [] } };
const INPUT = {
  authenticationSecret: "YXV0aA",
  endpoint: "https://fcm.googleapis.com/fcm/send/one",
  link: "?filtering=one",
  moments: ["start", "end", "start"] as ("end" | "start")[],
  publicKey: "cDI1NmRo",
};
const OPEN: NotificationRange = { firstDay: null, lastDay: null };

/** Builds the service over the given answers. */
async function build({
  canStore = true,
  delivered = "sent",
  expected = 1,
  publicKey = "key",
  range = OPEN,
  readLink = () => ({ filtering: FILTERING, ...range }),
}: {
  canStore?: boolean;
  delivered?: Awaited<ReturnType<NotificationDeliveryService["send"]>>;
  expected?: number;
  publicKey?: null | string;
  range?: NotificationRange;
  readLink?: NotificationQueryService["readLink"];
} = {}): Promise<{
  count: ReturnType<typeof vi.fn<NotificationQueryService["count"]>>;
  find: ReturnType<typeof vi.fn<PushSubscriptionsService["find"]>>;
  remove: ReturnType<typeof vi.fn<PushSubscriptionsService["remove"]>>;
  save: ReturnType<typeof vi.fn<PushSubscriptionsService["save"]>>;
  service: NotificationsService;
}> {
  const count = vi
    .fn<NotificationQueryService["count"]>()
    .mockResolvedValue(expected);
  const find = vi
    .fn<PushSubscriptionsService["find"]>()
    .mockResolvedValue(null);
  const remove = vi
    .fn<PushSubscriptionsService["remove"]>()
    .mockResolvedValue(true);
  const save = vi
    .fn<PushSubscriptionsService["save"]>()
    .mockImplementation(async (subscription) => {
      await Promise.resolve();
      return subscription;
    });
  const { instance } = await buildTestingModule(NotificationsService, {
    providers: [
      NotificationMessageService,
      {
        provide: NotificationDeliveryService,
        useValue: {
          publicKey,
          send: vi
            .fn<NotificationDeliveryService["send"]>()
            .mockResolvedValue(delivered),
        },
      },
      {
        provide: NotificationQueryService,
        useValue: {
          count,
          readLink,
        },
      },
      {
        provide: PushSubscriptionsService,
        useValue: {
          canStore: vi
            .fn<PushSubscriptionsService["canStore"]>()
            .mockResolvedValue(canStore),
          find,
          remove,
          save,
        },
      },
    ],
  });

  return { count, find, remove, save, service: instance };
}

describe(NotificationsService, () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2027-03-31T23:00:00.000Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NotificationsService, {
      providers: [
        { provide: NotificationDeliveryService, useValue: {} },
        { provide: NotificationMessageService, useValue: {} },
        { provide: NotificationQueryService, useValue: {} },
        { provide: PushSubscriptionsService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(NotificationsService);
  });

  it("estimates the next 30 days", async () => {
    expect.hasAssertions();

    const { count, service } = await build({ expected: 12 });

    await expect(
      service.estimate({ link: "?one", moments: ["start", "end"] }),
    ).resolves.toBe(12);
    expect(count).toHaveBeenCalledWith(
      { filtering: FILTERING, moments: ["end", "start"] },
      {
        from: new Date("2027-03-31T23:00:00.000Z"),
        to: new Date("2027-04-30T23:00:00.000Z"),
      },
    );
  });

  it("estimates the first 30 days of a query that starts later", async () => {
    expect.hasAssertions();

    const { count, service } = await build({
      range: { firstDay: "2027-06-01", lastDay: null },
    });

    await service.estimate({ link: "?one", moments: ["start"] });

    // From midnight on the first in New York, which is counted.
    expect(count.mock.calls[0]?.[1]).toStrictEqual({
      from: new Date("2027-06-01T03:59:59.999Z"),
      to: new Date("2027-07-01T03:59:59.999Z"),
    });
  });

  it("finds the key alone for a browser that gave no address", async () => {
    expect.hasAssertions();

    const { find, service } = await build();

    await expect(service.read(null)).resolves.toStrictEqual({
      publicKey: "key",
      subscription: null,
    });
    expect(find).not.toHaveBeenCalled();

    await service.read("endpoint");

    expect(find).toHaveBeenCalledWith("endpoint");
  });

  it.each([
    {
      days: { firstDay: "2027-03-01", lastDay: null },
      readLink: () => ({
        filtering: FILTERING,
        firstDay: "2027-03-01",
        lastDay: null,
      }),
      title: "its days",
    },
    {
      days: OPEN,
      readLink: () => {
        throw new Error("unreadable");
      },
      title: "no days of a link it cannot read",
    },
  ])("finds a browser's query and $title", async ({ days, readLink }) => {
    expect.hasAssertions();

    const stored = {
      link: "?one",
      moments: ["start" as const],
      summaryTime: null,
      summaryZone: null,
    };
    const { find, service } = await build({ readLink });

    find.mockResolvedValue(stored);

    await expect(service.read("endpoint")).resolves.toStrictEqual({
      publicKey: "key",
      subscription: { ...stored, ...days },
    });
  });

  it("finds nothing while notifications are off", async () => {
    expect.hasAssertions();

    const { find, service } = await build({ publicKey: null });

    await expect(service.read("endpoint")).resolves.toStrictEqual({
      publicKey: null,
      subscription: null,
    });
    expect(find).not.toHaveBeenCalled();
  });

  it("stores a browser once it took a first notification", async () => {
    expect.hasAssertions();

    const range = { firstDay: "2027-03-01", lastDay: "2027-03-31" };
    const { save, service } = await build({ range });

    await expect(service.subscribe(INPUT)).resolves.toMatchObject(range);
    expect(save).toHaveBeenCalledExactlyOnceWith({
      ...INPUT,
      moments: ["end", "start"],
      summaryTime: null,
      summaryZone: null,
    });
  });

  it("stores a daily summary alone", async () => {
    expect.hasAssertions();

    const summary = {
      moments: [],
      summaryTime: "08:30",
      summaryZone: "Asia/Tokyo",
    };
    const { save, service } = await build();

    await service.subscribe({ ...INPUT, ...summary });

    expect(save).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining(summary),
    );
  });

  it("tells a browser of a new query alone, not of each change to its own", async () => {
    expect.hasAssertions();

    // Nothing sent would be taken, so storing it shows that nothing was.
    const { find, save, service } = await build({ delivered: "gone" });

    find.mockResolvedValue({
      link: INPUT.link,
      moments: ["start"],
      summaryTime: null,
      summaryZone: null,
    });
    await service.subscribe(INPUT);

    expect(save).toHaveBeenCalledTimes(1);

    await expect(
      service.subscribe({ ...INPUT, link: "?filtering=two" }),
    ).rejects.toThrow("did not take the notification");
  });

  it.each([
    {
      answers: { range: { firstDay: null, lastDay: "2027-03-30" } },
      message: "already over",
      title: "past dates",
    },
    {
      answers: { range: { firstDay: "2027-05-02", lastDay: "2027-05-01" } },
      message: "end before they start",
      title: "reversed dates",
    },
    {
      answers: { canStore: false },
      message: "No more browsers",
      title: "a browser over the limit",
    },
    {
      answers: { expected: 601 },
      message: "about 601 notifications in 30 days, over the limit of 600",
      title: "too many events",
    },
    {
      answers: { delivered: "gone" as const },
      message: "did not take the notification",
      title: "a browser no push reaches",
    },
  ])("stores nothing for $title", async ({ answers, message }) => {
    expect.hasAssertions();

    const { save, service } = await build(answers);

    await expect(service.subscribe(INPUT)).rejects.toThrow(message);
    expect(save).not.toHaveBeenCalled();
  });

  it.each([
    { endpoint: "https://example.com/fcm.googleapis.com/" },
    { endpoint: "https://fcm.googleapis.com.example.com/" },
    { endpoint: "https://user@fcm.googleapis.com@example.com/" },
    { endpoint: "http://fcm.googleapis.com/one" },
    { link: "https://example.com" },
    { link: `?${"a".repeat(4096)}` },
    { moments: [] },
    { publicKey: "not base64!" },
    { summaryTime: "08:30" },
    { summaryTime: "24:00", summaryZone: "Asia/Tokyo" },
    { summaryTime: "08:30", summaryZone: "Asia/Nowhere" },
  ])("refuses %j", async (overrides) => {
    expect.hasAssertions();

    const { save, service } = await build();

    await expect(service.subscribe({ ...INPUT, ...overrides })).rejects.toThrow(
      /./u,
    );
    expect(save).not.toHaveBeenCalled();
  });

  it("forgets a browser", async () => {
    expect.hasAssertions();

    const { remove, service } = await build();

    await expect(service.unsubscribe("endpoint")).resolves.toBe(true);
    expect(remove).toHaveBeenCalledWith("endpoint");
  });
});
