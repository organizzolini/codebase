import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NotificationMessageService } from "./notification-message.service";

import type {
  EventMoment,
  OngoingEvent,
} from "../notification-query/notification-query.types";

const SITE = "https://caelundas.organizzolini.net/";

const moment = (overrides: Partial<EventMoment> = {}): EventMoment => ({
  instant: new Date("2027-01-10T15:24:00.000Z"),
  moment: "start",
  name: "Mars in Virgo",
  ...overrides,
});

describe(NotificationMessageService, () => {
  let service: NotificationMessageService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      NotificationMessageService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NotificationMessageService);

    expect(instance).toBeInstanceOf(NotificationMessageService);
  });

  it.each([
    { kind: "start", title: "Mars in Virgo starts" },
    { kind: "end", title: "Mars in Virgo ends" },
    { kind: "happen", title: "Mars in Virgo" },
  ] as const)("tells that one $kind", ({ kind, title }) => {
    expect.hasAssertions();
    expect(
      service.announce([moment({ moment: kind })], "?filtering=one"),
    ).toStrictEqual({
      body: "10:24 AM New York time",
      navigate: `${SITE}?filtering=one`,
      tag: "events-1799594640000",
      title,
    });
  });

  it("tells several in one, naming the first five", () => {
    expect.hasAssertions();

    const { body, title } = service.announce(
      [
        moment({ name: "1" }),
        ...["2", "3", "4", "5", "6", "7"].map((name) => moment({ name })),
      ],
      "",
    );

    expect(title).toBe("7 events, New York time");
    expect(body.split("\n")).toStrictEqual([
      "10:24 AM 1 starts",
      "10:24 AM 2 starts",
      "10:24 AM 3 starts",
      "10:24 AM 4 starts",
      "10:24 AM 5 starts",
      "and 2 more",
    ]);
  });

  it("says no more than it holds", () => {
    expect.hasAssertions();
    expect(service.announce([moment(), moment()], "").body).not.toContain(
      "more",
    );
  });

  it("sums up how long each ongoing event has gone on and has left", () => {
    expect.hasAssertions();

    const now = new Date("2027-01-10T15:00:00.000Z");
    const ongoing = (
      name: string,
      since: string,
      until: string,
    ): OngoingEvent => ({
      name,
      since: new Date(since),
      until: new Date(until),
    });

    expect(
      service.summarize(
        [
          ongoing("1", "2027-01-10T14:20:00Z", "2027-01-10T18:00:00Z"),
          ongoing("2", "2027-01-08T20:00:00Z", "2027-01-22T15:00:00Z"),
          ongoing("3", "2026-10-10T15:00:00Z", "2044-01-19T15:00:00Z"),
        ],
        now,
        "?filtering=one",
      ),
    ).toStrictEqual({
      body: [
        "1: 40 minutes in, 3 hours left",
        "2: 43 hours in, 12 days left",
        "3: 3 months in, 17 years left",
      ].join("\n"),
      navigate: `${SITE}?filtering=one`,
      tag: "summary",
      title: "3 ongoing events",
    });
  });

  it.each([
    { body: "Era: 2 days left", since: -Infinity, until: 1_799_766_000_000 },
    { body: "Era: 2 days in", since: 1_799_420_400_000, until: Infinity },
    { body: "Era", since: -Infinity, until: Infinity },
  ])("says $body of an event with an open edge", ({ body, since, until }) => {
    expect.hasAssertions();

    const now = new Date("2027-01-10T15:00:00.000Z");

    expect(
      service.summarize([{ name: "Era", since, until }], now, "").body,
    ).toBe(body);
  });

  it("sums up the first ten ongoing events", () => {
    expect.hasAssertions();

    const now = new Date("2027-01-10T15:00:00.000Z");
    const event: OngoingEvent = {
      name: "Mars in Virgo",
      since: new Date("2027-01-05T15:00:00.000Z"),
      until: new Date("2027-01-13T15:00:00.000Z"),
    };
    const { body } = service.summarize(
      Array.from({ length: 12 }, () => event),
      now,
      "",
    );

    expect(body.split("\n")).toHaveLength(11);
    expect(body).toContain("and 2 more");
    expect(service.summarize([event], now, "").title).toBe("1 ongoing event");
  });

  it("opens the settings when a push cannot hold the link", () => {
    expect.hasAssertions();
    expect(service.announce([moment()], `?${"a".repeat(1536)}`).navigate).toBe(
      `${SITE}?notifications=open`,
    );
  });

  it.each([
    {
      body: "They start on March 1, 2027, and stop after March 31, 2027. Open to change the dates.",
      title: "Your notifications start tomorrow",
      warning: "starts-tomorrow",
    },
    {
      body: "The dates of your query run out on March 31, 2027. Open to extend them.",
      title: "Your notifications end in 3 days",
      warning: "ends-soon",
    },
    {
      body: "The dates of your query run out tonight. Open to extend them.",
      title: "Your notifications end today",
      warning: "ends-today",
    },
  ] as const)("warns of $warning", ({ body, title, warning }) => {
    expect.hasAssertions();
    expect(
      service.warn(warning, { firstDay: "2027-03-01", lastDay: "2027-03-31" }),
    ).toStrictEqual({
      actions: [
        {
          action: "extend",
          navigate: `${SITE}?notifications=open`,
          title: "Extend",
        },
      ],
      body,
      navigate: `${SITE}?notifications=open`,
      tag: "range",
      title,
    });
  });

  it("warns of a start with no end", () => {
    expect.hasAssertions();
    expect(
      service.warn("starts-tomorrow", { firstDay: "2027-03-01", lastDay: null })
        .body,
    ).toBe("They start on March 1, 2027. Open to change the dates.");
  });

  it.each([
    [null, null, "You will be told of this query's events."],
    [
      "2027-03-01",
      "2027-03-31",
      "You will be told of this query's events from March 1, 2027 until March 31, 2027.",
    ],
  ])("welcomes to the days %s to %s", (firstDay, lastDay, body) => {
    expect.hasAssertions();
    expect(service.welcome({ firstDay, lastDay, link: "" })).toStrictEqual({
      body,
      navigate: SITE,
      tag: "range",
      title: "Notifications are on",
    });
  });
});
