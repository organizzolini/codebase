import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import moment from "moment-timezone";
import { In, LessThan, Repository } from "typeorm";

import { PushSubscription } from "@codebase/caelundas-db";

import { NOTIFICATION_ZONE } from "../notification-query/notification-query.constants";

import {
  CLAIM_MINUTES,
  CLAIM_SQL,
  KEPT_DAYS,
  MAXIMUM_SUBSCRIPTIONS,
  MOMENTS_SCHEMA,
} from "./push-subscriptions.constants";

import type {
  ClaimedSubscription,
  StoredSubscription,
} from "./push-subscriptions.types";

/**
 * Stores which browser is notified of what, and up to when it was.
 */
@Injectable()
export class PushSubscriptionsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(PushSubscription)
    private readonly pushSubscriptionRepository: Repository<PushSubscription>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** When what is claimed at a minute is anyone's again, which marks the claim. */
  private toClaim(now: Date): Date {
    return moment(now).add(CLAIM_MINUTES, "minutes").toDate();
  }

  // 🌎 Public Methods

  /** Whether a browser can be stored: one is already, or few enough are. */
  public async canStore(endpoint: string): Promise<boolean> {
    return (
      (await this.pushSubscriptionRepository.count()) < MAXIMUM_SUBSCRIPTIONS ||
      (await this.pushSubscriptionRepository.existsBy({ endpoint }))
    );
  }

  /**
   * Takes every subscription not yet checked up to `now`, so no other replica
   * sends to them too. One never finished nor released is claimed again later.
   */
  public async claim(now: Date): Promise<ClaimedSubscription[]> {
    return this.pushSubscriptionRepository.query<ClaimedSubscription[]>(
      CLAIM_SQL,
      [now, this.toClaim(now)],
    );
  }

  /** The query a browser is notified of, if any. */
  public async find(
    endpoint: string,
  ): Promise<null | Pick<
    StoredSubscription,
    "firstDay" | "lastDay" | "link" | "moments" | "summaryTime" | "summaryZone"
  >> {
    const row = await this.pushSubscriptionRepository.findOneBy({ endpoint });

    return (
      row && {
        firstDay: row.firstDay,
        lastDay: row.lastDay,
        link: row.link,
        moments: MOMENTS_SCHEMA.parse(row.moments),
        summaryTime: row.summaryTime,
        summaryZone: row.summaryZone,
      }
    );
  }

  /** Marks what was claimed at `now` as sent all up to it. */
  public async finish(ids: readonly string[], now: Date): Promise<void> {
    await this.pushSubscriptionRepository.update(
      { claimedUntil: this.toClaim(now), id: In(ids) },
      { checkedUntil: now, claimedUntil: null },
    );
  }

  /** Gives back what was claimed at `now`, to be sent the same later. */
  public async release(ids: readonly string[], now: Date): Promise<void> {
    if (ids.length === 0) return;

    await this.pushSubscriptionRepository.update(
      { claimedUntil: this.toClaim(now), id: In(ids) },
      { claimedUntil: null },
    );
  }

  /** Forgets a browser; whether it was known. */
  public async remove(endpoint: string): Promise<boolean> {
    const { affected } = await this.pushSubscriptionRepository.delete({
      endpoint,
    });

    return affected === 1;
  }

  /** Forgets the subscriptions whose last day is too long past to extend. */
  public async removeExpired(now: Date): Promise<void> {
    await this.pushSubscriptionRepository.delete({
      lastDay: LessThan(
        moment
          .tz(now, NOTIFICATION_ZONE)
          .subtract(KEPT_DAYS, "days")
          .format("YYYY-MM-DD"),
      ),
    });
  }

  /** Stores a browser's query from now on, in place of any other. */
  public async save(
    subscription: StoredSubscription,
  ): Promise<StoredSubscription> {
    await this.pushSubscriptionRepository.upsert(
      {
        ...subscription,
        checkedUntil: moment().startOf("minute").toDate(),
        // A replica sending the earlier query cannot finish this one.
        claimedUntil: null,
      },
      ["endpoint"],
    );

    return subscription;
  }
}
