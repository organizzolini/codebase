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
  `"moments" <> '{}' and "moments" <@ array['end', 'happen', 'start']`,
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

  /** The browser's own address at its push service, which alone can be sent to. */
  @Column("text")
  endpoint!: string;

  /** The query's filter, its days included, as the API takes it. */
  @Column("jsonb")
  filtering!: object;

  /** The first day of the query, as `YYYY-MM-DD`; null when it has none. */
  @Column("date", { nullable: true })
  firstDay!: null | string;

  /** The last day of the query, as `YYYY-MM-DD`; null when it has none. */
  @Column("date", { nullable: true })
  lastDay!: null | string;

  /** The query string that opens the query on the site. */
  @Column("text")
  link!: string;

  /** What of an event to send: that it `happen`s, its `start`, or its `end`. */
  @Column("text", { array: true })
  moments!: string[];

  /** The public key the browser made to encrypt what it is sent. */
  @Column("text")
  publicKey!: string;
}
