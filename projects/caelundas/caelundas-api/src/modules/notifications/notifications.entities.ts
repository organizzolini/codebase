import {
  Field,
  InputType,
  ObjectType,
  registerEnumType,
} from "@nestjs/graphql";

import { FilteringInput } from "@codebase/interface";

// 🧬 Entities

/** What of an event to be notified of. */
export const NotificationMoment = {
  END: "end",
  HAPPEN: "happen",
  START: "start",
} as const;

/** One moment of {@link NotificationMoment}. */
export type NotificationMoment =
  (typeof NotificationMoment)[keyof typeof NotificationMoment];

registerEnumType(NotificationMoment, {
  description:
    "What of an event to be notified of: that an instant one happens, or that a lasting one starts or ends.",
  name: "NotificationMoment",
});

/**
 * The one query a browser is notified of.
 */
@ObjectType("NotificationSubscription")
export class NotificationSubscriptionEntity {
  @Field(() => String, {
    description: "The query's first day, as YYYY-MM-DD; null when it is open.",
    nullable: true,
  })
  firstDay!: null | string;

  @Field(() => String, {
    description: "The query's last day, as YYYY-MM-DD; null when it is open.",
    nullable: true,
  })
  lastDay!: null | string;

  @Field(() => String, {
    description: "The query string that opens the query on the site.",
  })
  link!: string;

  @Field(() => [NotificationMoment])
  moments!: NotificationMoment[];

  @Field(() => String, {
    description:
      "When to sum up the query's ongoing events each day, as HH:mm; null for never.",
    nullable: true,
  })
  summaryTime!: null | string;

  @Field(() => String, {
    description: "The IANA zone of that time, such as America/New_York.",
    nullable: true,
  })
  summaryZone!: null | string;
}

/**
 * What a browser needs to know to be notified.
 */
@ObjectType("Notifications")
export class NotificationsEntity {
  @Field(() => String, {
    description:
      "The key a browser subscribes with; null while notifications are off.",
    nullable: true,
  })
  publicKey!: null | string;

  @Field(() => NotificationSubscriptionEntity, {
    description: "The query the browser is notified of, if any.",
    nullable: true,
  })
  subscription!: NotificationSubscriptionEntity | null;
}

// 📥 Inputs

/**
 * A browser's push subscription, and the query to notify it of.
 */
@InputType("NotificationSubscriptionInput")
export class NotificationSubscriptionInput {
  @Field(() => String, { description: "The browser's auth key." })
  authenticationSecret!: string;

  @Field(() => String, {
    description:
      "The address of the browser at its push service. It holds one query, so a new one replaces it.",
  })
  endpoint!: string;

  @Field(() => FilteringInput, {
    description: "The events to notify of, and the days to do so on.",
  })
  filtering!: FilteringInput;

  @Field(() => String, {
    description: "The query string that opens the query on the site.",
  })
  link!: string;

  @Field(() => [NotificationMoment])
  moments!: NotificationMoment[];

  @Field(() => String, { description: "The browser's p256dh key." })
  publicKey!: string;

  @Field(() => String, {
    description:
      "When to sum up the query's ongoing events each day, as HH:mm; null for never.",
    nullable: true,
  })
  summaryTime?: null | string;

  @Field(() => String, {
    description: "The IANA zone of that time, such as America/New_York.",
    nullable: true,
  })
  summaryZone?: null | string;
}
