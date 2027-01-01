import { generateKeyPairSync } from "node:crypto";

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { sendNotification, WebPushError } from "web-push";

import { PushSubscription } from "@codebase/caelundas-db";

import { on } from "../../../testing/comparison/query";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  insertCalendarEvent,
  refreshAttributeViews,
  seedEvents,
  startEventsApplication,
} from "../../../testing/events-application";

import { NotificationScheduleService } from "./modules/notification-schedule/notification-schedule.service";
import { PushSubscriptionsService } from "./modules/push-subscriptions/push-subscriptions.service";
import { NotificationsModule } from "./notifications.module";

import type { Node } from "../../../testing/comparison/query";
import type {
  EventsApplication,
  GraphqlResponse,
} from "../../../testing/events-application";
import type * as WebPush from "web-push";

vi.mock("web-push", async (importOriginal) => ({
  ...(await importOriginal<typeof WebPush>()),
  sendNotification: vi.fn<typeof sendNotification>(),
}));

const ENDPOINT = "https://fcm.googleapis.com/fcm/send/one";
const SUBSCRIBE = `mutation ($subscription: NotificationSubscriptionInput!) {
  subscribeToNotifications(subscription: $subscription) { firstDay lastDay link moments summaryTime summaryZone }
}`;
const FIND = `query ($endpoint: String) {
  notifications(endpoint: $endpoint) { publicKey subscription { firstDay lastDay link moments summaryTime summaryZone } }
}`;
const ESTIMATE = `query ($link: String!, $moments: [NotificationMoment!]!) {
  notificationEstimate(link: $link, moments: $moments)
}`;

/** Real clocks elsewhere: only the date is set, so the database still answers. */
const NOW = new Date("2026-03-01T12:00:10.000Z");

describe("notifications suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;

  /** The link of these conditions, as the site writes it. */
  const toLink = (...nodes: Node[]): string => {
    const rules = nodes.map((node) => "condition" in node && node.condition);

    return `?${new URLSearchParams({ filtering: JSON.stringify({ rules }) }).toString()}`;
  };

  const subscribe = async (
    overrides: Record<string, unknown> = {},
  ): Promise<GraphqlResponse> =>
    application.query(SUBSCRIBE, {
      subscription: {
        authenticationSecret: "YXV0aA",
        endpoint: ENDPOINT,
        link: toLink(on("body", "IS", "body-mars")),
        moments: ["START", "END"],
        publicKey: "cDI1NmRo",
        ...overrides,
      },
    });

  /** What each tick at the instants sends, by title. */
  const tickAt = async (...instants: string[]): Promise<string[]> => {
    vi.mocked(sendNotification).mockClear();

    for (const instant of instants) {
      vi.setSystemTime(new Date(instant));
      await application.database.module.get(NotificationScheduleService).tick();
    }

    return vi.mocked(sendNotification).mock.calls.map(([, payload]) => {
      const { notification } = JSON.parse(String(payload)) as {
        notification: { title: string };
      };

      return notification.title;
    });
  };

  beforeAll(async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    vi.stubEnv(
      "CAELUNDAS_API_VAPID_PRIVATE_KEY",
      generateKeyPairSync("ec", {
        namedCurve: "prime256v1",
        privateKeyEncoding: { format: "pem", type: "pkcs8" },
        publicKeyEncoding: { format: "pem", type: "spki" },
      }).privateKey,
    );
    application = await startEventsApplication({
      imports: [NotificationsModule],
    });
    const { mars } = await seedEvents(application.database);

    await insertCalendarEvent(application.database, {
      attributes: mars === undefined ? [] : [mars],
      end: "2026-03-05T03:30:00.000Z",
      name: "Mars Station",
      start: "2026-03-05T03:30:00.000Z",
    });
    // Its end is past the ephemeris data.
    await insertCalendarEvent(application.database, {
      attributes: mars === undefined ? [] : [mars],
      end: "infinity",
      name: "Mars Era",
      start: "2026-05-10T04:00:00.000Z",
    });
    await refreshAttributeViews(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    vi.setSystemTime(NOW);
    vi.mocked(sendNotification).mockReset();
    await application.database.repository(PushSubscription).clear();
  });

  afterAll(async () => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("keeps one query for a browser, the last it subscribed to", async () => {
    expect.hasAssertions();

    await subscribe();
    const link = toLink(
      on("body", "IS", "body-mars"),
      on("date", "BETWEEN", "2026-03-04", "2026-03-31"),
    );

    await subscribe({
      link,
      moments: ["HAPPEN"],
    });
    const { data } = await application.query(FIND, { endpoint: ENDPOINT });

    expect(data).toStrictEqual({
      notifications: {
        publicKey: expect.any(String) as string,
        subscription: {
          firstDay: "2026-03-04",
          lastDay: "2026-03-31",
          link,
          moments: ["HAPPEN"],
          summaryTime: null,
          summaryZone: null,
        },
      },
    });
    await expect(
      application.database.repository(PushSubscription).count(),
    ).resolves.toBe(1);
  });

  it("forgets a browser that asks", async () => {
    expect.hasAssertions();

    await subscribe();
    const unsubscribe = async (): Promise<GraphqlResponse> =>
      application.query(
        `mutation ($endpoint: String!) { unsubscribeFromNotifications(endpoint: $endpoint) }`,
        { endpoint: ENDPOINT },
      );

    await expect(unsubscribe()).resolves.toMatchObject({
      data: { unsubscribeFromNotifications: true },
    });
    await expect(unsubscribe()).resolves.toMatchObject({
      data: { unsubscribeFromNotifications: false },
    });
  });

  it("estimates the minutes of the next 30 days with a moment", async () => {
    expect.hasAssertions();

    const estimate = async (
      moments: string[],
      ...nodes: Node[]
    ): Promise<unknown> => {
      const { data } = await application.query(ESTIMATE, {
        link: toLink(...nodes),
        moments,
      });

      return data?.["notificationEstimate"];
    };
    const mars = on("body", "IS", "body-mars");

    // The station is in the minute the retrograde starts.
    await expect(estimate(["HAPPEN", "START"], mars)).resolves.toBe(1);
    await expect(estimate(["END", "HAPPEN", "START"], mars)).resolves.toBe(2);
    await expect(
      estimate(["START"], mars, on("date", "BETWEEN", "2026-03-06", "")),
    ).resolves.toBe(0);
  });

  it("sends each moment once, however many replicas ask", async () => {
    expect.hasAssertions();

    await subscribe();

    await expect(
      tickAt("2026-03-05T03:29:02.000Z", "2026-03-05T03:30:02.000Z"),
    ).resolves.toStrictEqual(["Mars Retrograde starts"]);
    await expect(tickAt("2026-03-05T03:30:40.000Z")).resolves.toStrictEqual([]);
    await expect(
      tickAt("2026-03-05T04:59:00.000Z", "2026-03-05T05:00:00.000Z"),
    ).resolves.toStrictEqual(["Mars Retrograde ends"]);
  });

  it("sends nothing of a day outside the query's", async () => {
    expect.hasAssertions();

    // It starts at 10:30 PM on the 4th in New York and ends at midnight.
    await subscribe({
      link: toLink(
        on("body", "IS", "body-mars"),
        on("date", "BETWEEN", "2026-03-04", "2026-03-04"),
      ),
    });

    await expect(
      tickAt("2026-03-05T03:30:00.000Z", "2026-03-05T05:00:00.000Z"),
    ).resolves.toStrictEqual(["Mars Retrograde starts"]);

    await subscribe({
      link: toLink(
        on("body", "IS", "body-mars"),
        on("date", "BETWEEN", "2026-03-05", ""),
      ),
    });
    await application.database
      .repository(PushSubscription)
      .update(
        { endpoint: ENDPOINT },
        { checkedUntil: new Date("2026-03-05T03:00:00.000Z") },
      );

    await expect(
      tickAt("2026-03-05T03:30:00.000Z", "2026-03-05T05:00:00.000Z"),
    ).resolves.toStrictEqual(["Mars Retrograde ends"]);
  });

  it("sums up what is ongoing once a day, at the time asked for, on the query's days", async () => {
    expect.hasAssertions();

    // The retrograde goes on from 10:30 PM on the 4th in New York to midnight.
    const summary = {
      link: toLink(
        on("body", "IS", "body-mars"),
        on("date", "BETWEEN", "2026-03-04", "2026-03-04"),
      ),
      moments: [],
      summaryTime: "20:00",
      summaryZone: "America/Los_Angeles",
    };
    const { errors } = await subscribe(summary);

    expect(errors).toBeUndefined();
    await expect(
      tickAt(
        "2026-03-04T04:00:00.000Z",
        "2026-03-05T03:59:00.000Z",
        "2026-03-05T04:00:00.000Z",
        "2026-03-05T04:01:00.000Z",
        "2026-03-06T04:00:00.000Z",
      ),
    ).resolves.toStrictEqual(["1 ongoing event"]);

    const [, payload] = vi.mocked(sendNotification).mock.calls[0] ?? [];

    expect(payload).toContain(
      "Mars Retrograde: 30 minutes in, 60 minutes left",
    );
  });

  it("sums up at midnight on the query's days, and not as they are over", async () => {
    expect.hasAssertions();

    await subscribe({
      link: toLink(
        on("body", "IS", "body-mars"),
        on("date", "BETWEEN", "2026-05-13", "2026-05-14"),
      ),
      moments: [],
      summaryTime: "00:00",
      summaryZone: "America/New_York",
    });
    const midnights = ["12", "13", "14", "15"].map(
      (day) => `2026-05-${day}T04:00:00.000Z`,
    );

    await expect(tickAt(...midnights)).resolves.toHaveLength(2);
    expect(vi.mocked(sendNotification).mock.calls[0]?.[1]).toContain(
      '"Mars Era: 3 days in"',
    );
  });

  it("sends again what a busy push service did not take", async () => {
    expect.hasAssertions();

    await subscribe();
    await tickAt("2026-03-05T03:29:00.000Z");
    vi.mocked(sendNotification).mockRejectedValueOnce(
      new WebPushError("busy", 503, {}, "", ENDPOINT),
    );

    await expect(
      tickAt("2026-03-05T03:30:00.000Z", "2026-03-05T03:31:00.000Z"),
    ).resolves.toStrictEqual([
      "Mars Retrograde starts",
      "Mars Retrograde starts",
    ]);
  });

  it("sends again what a replica claimed and never finished, once its claim ends", async () => {
    expect.hasAssertions();

    await subscribe();
    await tickAt("2026-03-05T03:29:00.000Z");
    // A replica took the minute the event starts, then stopped.
    vi.setSystemTime(new Date("2026-03-05T03:30:00.000Z"));
    await application.database.module
      .get(PushSubscriptionsService)
      .claim(new Date());

    await expect(
      tickAt(
        "2026-03-05T03:31:00.000Z",
        "2026-03-05T03:39:00.000Z",
        "2026-03-05T03:40:00.000Z",
        "2026-03-05T03:41:00.000Z",
      ),
    ).resolves.toStrictEqual(["Mars Retrograde starts"]);
  });

  it("sends again what a busy push service gives back after the minute", async () => {
    expect.hasAssertions();

    await subscribe();
    await tickAt("2026-03-05T03:29:00.000Z");
    const ids = await application.database
      .repository(PushSubscription)
      .find({ select: { id: true } });
    const subscriptions = application.database.module.get(
      PushSubscriptionsService,
    );
    const minute = new Date("2026-03-05T03:30:00.000Z");
    await subscriptions.claim(minute);

    // Another replica ticks before the first gives it back.
    await expect(tickAt("2026-03-05T03:31:00.000Z")).resolves.toStrictEqual([]);

    await subscriptions.release(
      ids.map(({ id }) => id),
      minute,
    );

    await expect(tickAt("2026-03-05T03:32:00.000Z")).resolves.toStrictEqual([
      "Mars Retrograde starts",
    ]);
  });

  it("forgets a browser that is gone, and one whose days are long past", async () => {
    expect.hasAssertions();

    const rows = application.database.repository(PushSubscription);

    await subscribe();
    await tickAt("2026-03-05T03:29:00.000Z");
    vi.mocked(sendNotification).mockRejectedValueOnce(
      new WebPushError("gone", 410, {}, "", ENDPOINT),
    );
    await tickAt("2026-03-05T03:30:00.000Z");

    await expect(rows.count()).resolves.toBe(0);

    await subscribe({
      link: toLink(
        on("body", "IS", "body-mars"),
        on("date", "BETWEEN", "2026-03-01", "2026-03-04"),
      ),
    });
    await tickAt("2026-04-03T12:00:00.000Z");

    await expect(rows.count()).resolves.toBe(1);

    await tickAt("2026-04-04T12:00:00.000Z");

    await expect(rows.count()).resolves.toBe(0);
  });

  it.each([
    ["days alone", on("date", "BETWEEN", "2026-03-04", "2026-03-31")],
    ["a name it does not know", on("nowhere", "IS", "nowhere-one")],
  ])("stores nothing for a link of %s", async (_title, node) => {
    expect.hasAssertions();

    const { errors } = await subscribe({
      link: toLink(node),
      moments: [],
      summaryTime: "08:30",
      summaryZone: "America/New_York",
    });

    expect(errors).toHaveLength(1);
    expect(sendNotification).not.toHaveBeenCalled();
  });

  it("stores nothing of a browser its push service refuses", async () => {
    expect.hasAssertions();

    vi.mocked(sendNotification).mockRejectedValue(
      new WebPushError("gone", 410, {}, "", ENDPOINT),
    );
    const { errors } = await subscribe();

    expect(errors?.[0]?.message).toContain("did not take the notification");
    await expect(
      application.database.repository(PushSubscription).count(),
    ).resolves.toBe(0);
  });
});
