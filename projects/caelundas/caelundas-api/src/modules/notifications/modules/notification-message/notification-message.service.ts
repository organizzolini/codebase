import { Injectable } from "@nestjs/common";
import moment from "moment-timezone";

import { NOTIFICATION_ZONE } from "../notification-query/notification-query.constants";

import {
  LENGTH_THRESHOLDS,
  MAXIMUM_LINES,
  MAXIMUM_LINK_LENGTH,
  MAXIMUM_ONGOING_LINES,
  MOMENT_ENDINGS,
  SETTINGS_LINK,
  SITE_URL,
} from "./notification-message.constants";

import type {
  EventMoment,
  NotificationRange,
  OngoingEvent,
} from "../notification-query/notification-query.types";
import type {
  PushNotification,
  RangeWarning,
} from "./notification-message.types";

/**
 * Writes what each notification says and opens.
 */
@Injectable()
export class NotificationMessageService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The page a link opens: the query, unless a push cannot hold its link. */
  private toUrl(link: string): string {
    return `${SITE_URL}${link.length > MAXIMUM_LINK_LENGTH ? SETTINGS_LINK : link}`;
  }

  /** A day as people write it. */
  private writeDay(day: string): string {
    return moment.utc(day).format("MMMM D, YYYY");
  }

  /** The time between two instants, in its largest fitting unit. */
  private writeLength(from: Date | number, to: Date | number): string {
    return moment.duration(moment(to).diff(from)).humanize(LENGTH_THRESHOLDS);
  }

  /** The first of the lines, and how many more there are. */
  private writeLines(lines: readonly string[], maximum: number): string {
    const more = lines.length - maximum;

    return [
      ...lines.slice(0, maximum),
      ...(more > 0 ? [`and ${String(more)} more`] : []),
    ].join("\n");
  }

  /** What a moment is, such as `Mars in Virgo starts`. */
  private writeMoment({ moment: kind, name }: EventMoment): string {
    return `${name}${MOMENT_ENDINGS[kind]}`;
  }

  /** How long an event has gone on and has left, without an edge not known. */
  private writeProgress(
    { name, since, until }: OngoingEvent,
    now: Date,
  ): string {
    const parts = [
      ...(since === -Infinity ? [] : [`${this.writeLength(since, now)} in`]),
      ...(until === Infinity ? [] : [`${this.writeLength(now, until)} left`]),
    ];

    return [name, ...(parts.length === 0 ? [] : [parts.join(", ")])].join(": ");
  }

  /** When a moment is, in the zone of every event. */
  private writeTime({ instant }: EventMoment): string {
    return moment.tz(instant, NOTIFICATION_ZONE).format("h:mm A");
  }

  // 🌎 Public Methods

  /** The one notification of a minute's moments, of which there is at least one. */
  public announce(
    moments: readonly [EventMoment, ...EventMoment[]],
    link: string,
  ): PushNotification {
    const [first] = moments;
    const shared = {
      navigate: this.toUrl(link),
      tag: `events-${String(first.instant.getTime())}`,
    };

    if (moments.length === 1) {
      return {
        ...shared,
        body: `${this.writeTime(first)} New York time`,
        title: this.writeMoment(first),
      };
    }

    return {
      ...shared,
      body: this.writeLines(
        moments.map(
          (each) => `${this.writeTime(each)} ${this.writeMoment(each)}`,
        ),
        MAXIMUM_LINES,
      ),
      title: `${String(moments.length)} events, New York time`,
    };
  }

  /** The daily notification of how far along each ongoing event is. */
  public summarize(
    events: readonly OngoingEvent[],
    now: Date,
    link: string,
  ): PushNotification {
    return {
      body: this.writeLines(
        events.map((event) => this.writeProgress(event, now)),
        MAXIMUM_ONGOING_LINES,
      ),
      navigate: this.toUrl(link),
      tag: "summary",
      title: `${String(events.length)} ongoing ${events.length === 1 ? "event" : "events"}`,
    };
  }

  /** The notification that a query's days start or run out, with a way to extend. */
  public warn(
    warning: RangeWarning,
    { firstDay, lastDay }: NotificationRange,
  ): PushNotification {
    const navigate = this.toUrl(SETTINGS_LINK);
    const until =
      lastDay === null ? "" : `, and stop after ${this.writeDay(lastDay)}`;
    const shared = {
      "ends-soon": {
        body: `The dates of your query run out on ${this.writeDay(lastDay ?? "")}. Open to extend them.`,
        title: "Your notifications end in 3 days",
      },
      "ends-today": {
        body: "The dates of your query run out tonight. Open to extend them.",
        title: "Your notifications end today",
      },
      "starts-tomorrow": {
        body: `They start on ${this.writeDay(firstDay ?? "")}${until}. Open to change the dates.`,
        title: "Your notifications start tomorrow",
      },
    }[warning];

    return {
      ...shared,
      actions: [{ action: "extend", navigate, title: "Extend" }],
      navigate,
      tag: "range",
    };
  }

  /** The first notification, sent as a browser subscribes. */
  public welcome({
    firstDay,
    lastDay,
    link,
  }: NotificationRange & { link: string }): PushNotification {
    const days = [
      ...(firstDay === null ? [] : [`from ${this.writeDay(firstDay)}`]),
      ...(lastDay === null ? [] : [`until ${this.writeDay(lastDay)}`]),
    ].join(" ");

    return {
      body: `You will be told of this query's events${days && ` ${days}`}.`,
      navigate: this.toUrl(link),
      tag: "range",
      title: "Notifications are on",
    };
  }
}
