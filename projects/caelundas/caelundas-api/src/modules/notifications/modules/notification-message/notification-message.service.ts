import { Injectable } from "@nestjs/common";
import moment from "moment-timezone";

import { NOTIFICATION_ZONE } from "../notification-query/notification-query.constants";

import {
  MAXIMUM_LINES,
  MAXIMUM_LINK_LENGTH,
  MOMENT_ENDINGS,
  SETTINGS_LINK,
  SITE_URL,
} from "./notification-message.constants";

import type {
  EventMoment,
  NotificationRange,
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

  /** What a moment is, such as `Mars in Virgo starts`. */
  private writeMoment({ moment: kind, name }: EventMoment): string {
    return `${name}${MOMENT_ENDINGS[kind]}`;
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

    const lines = moments
      .slice(0, MAXIMUM_LINES)
      .map((each) => `${this.writeTime(each)} ${this.writeMoment(each)}`);
    const more = moments.length - lines.length;

    return {
      ...shared,
      body: [...lines, ...(more > 0 ? [`and ${String(more)} more`] : [])].join(
        "\n",
      ),
      title: `${String(moments.length)} events, New York time`,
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
