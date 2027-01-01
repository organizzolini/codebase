import moment from "moment-timezone";
import { z } from "zod";

import { NotificationMoment } from "../../notifications.entities";

// 🔐 Private Constants

/** The hosts of the push services browsers use, so nothing else is ever sent to. */
const PUSH_SERVICES =
  /^https:\/\/(?:fcm\.googleapis\.com|jmt17\.google\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\//u;

/** The longest address, key or link stored. */
const MAXIMUM_LENGTH = 4096;

// 🔑 Public Constants

/** The days a subscription is kept past its last, for it to be extended. */
export const KEPT_DAYS = 30;

/** How long a replica has to send to what it claimed, before another may. */
export const CLAIM_MINUTES = 10;

/** The most subscriptions stored, as each can cost a read every minute. */
export const MAXIMUM_SUBSCRIPTIONS = 1000;

/** Takes each subscription not checked up to the minute nor held by a replica. */
export const CLAIM_SQL = `with claimed as (update caelundas_private.push_subscriptions set claimed_until = $2 where checked_until < $1 and (claimed_until is null or claimed_until <= $1) returning *) select id, endpoint, public_key as "publicKey", authentication_secret as "authenticationSecret", filtering, moments, link, cast(first_day as text) as "firstDay", cast(last_day as text) as "lastDay", summary_time as "summaryTime", summary_zone as "summaryZone", checked_until as since from claimed order by id`;

/** The moments a query is notified of, each once. */
export const MOMENTS_SCHEMA = z
  .array(z.enum(NotificationMoment))
  .transform((moments) => [...new Set(moments)].toSorted());

/** A browser's push subscription, its query's filter checked apart. */
export const SUBSCRIPTION_SCHEMA = z
  .object({
    authenticationSecret: z.base64url().max(MAXIMUM_LENGTH),
    endpoint: z
      .string()
      .max(MAXIMUM_LENGTH)
      .regex(PUSH_SERVICES, "The endpoint is not of a known push service."),
    link: z
      .string()
      .max(MAXIMUM_LENGTH, "The query is too long to be notified of.")
      .regex(/^(?:\?|$)/u, "The link is not a query string."),
    moments: MOMENTS_SCHEMA,
    publicKey: z.base64url().max(MAXIMUM_LENGTH),
    summaryTime: z
      .string()
      .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/u, "The time is not one of a day.")
      .nullable()
      .default(null),
    summaryZone: z
      .string()
      .refine(
        (name) => moment.tz.zone(name) !== null,
        "The time zone is unknown.",
      )
      .nullable()
      .default(null),
  })
  .refine(
    ({ summaryTime, summaryZone }) =>
      (summaryTime === null) === (summaryZone === null),
    "A daily summary needs both a time and its zone.",
  )
  .refine(
    ({ moments, summaryTime }) => moments.length > 0 || summaryTime !== null,
    "Choose at least one of happens, starts, ends and the daily summary.",
  );
