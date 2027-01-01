import { Check, Column, Entity, Index } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

// 🧬 Entities

/**
 * One row of the `push_subscriptions` table: the one query a browser is notified of.
 *
 * It lives in a schema of its own, which the read-only login is not granted and no sync copies, and says nothing of who the browser belongs to.
 */
@Check(
  "push_subscriptions_days",
  `"first_day" is null or "last_day" is null or "first_day" <= "last_day"`,
)
@Check(
  "push_subscriptions_moments",
  `"moments" <@ array['end', 'happen', 'start'] and ("moments" <> '{}' or "summary_time" is not null)`,
)
@Check(
  "push_subscriptions_summary",
  `("summary_time" is null) = ("summary_zone" is null) and "summary_time" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'`,
)
@Entity({ schema: "caelundas_private" })
@Index("push_subscriptions_checked_until", ["checkedUntil"])
@Index("push_subscriptions_natural_key", ["endpoint"], { unique: true })
export class PushSubscription extends PostgresqlUpdatableEntity {
  /** The secret the browser made to authenticate what it is sent. */
  @Column("text")
  authenticationSecret!: string;

  /** The minute up to which its events were sent. */
  @Column("timestamptz")
  checkedUntil!: Date;

  /** Until when one replica alone sends to it, if any does. */
  @Column("timestamptz", { nullable: true })
  claimedUntil!: Date | null;

  /** The browser's own address at its push service. */
  @Column("text")
  endpoint!: string;

  /** The query's filter, its days included, as the API takes it. */
  @Column("jsonb")
  filtering!: object;

  /** The query's first day, as `YYYY-MM-DD`; null when open. */
  @Column("date", { nullable: true })
  firstDay!: null | string;

  /** The query's last day, as `YYYY-MM-DD`; null when open. */
  @Column("date", { nullable: true })
  lastDay!: null | string;

  /** The query string that opens the query on the site. */
  @Column("text")
  link!: string;

  /** What of an event to send: `happen`, `start` or `end`. */
  @Column("text", { array: true })
  moments!: string[];

  /** The public key the browser made to encrypt what it is sent. */
  @Column("text")
  publicKey!: string;

  /** When to sum up the ongoing events daily, as `HH:mm`. */
  @Column("text", { nullable: true })
  summaryTime!: null | string;

  /** The zone of that time, such as `America/New_York`. */
  @Column("text", { nullable: true })
  summaryZone!: null | string;
}
