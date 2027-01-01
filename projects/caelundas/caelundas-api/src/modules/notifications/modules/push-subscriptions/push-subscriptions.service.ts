import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import moment from "moment-timezone";
import { LessThan, Repository } from "typeorm";

import { PushSubscription } from "@codebase/caelundas-db";

import { NOTIFICATION_ZONE } from "../notification-query/notification-query.constants";

import { CLAIM_SQL, KEPT_DAYS } from "./push-subscriptions.constants";

import type { NotificationMoment } from "../../notifications.entities";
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

  // 🌎 Public Methods

  /**
   * Takes every subscription not yet sent its moments up to `now`, so no other
   * replica sends them too.
   */
  public async claim(now: Date): Promise<ClaimedSubscription[]> {
    return this.pushSubscriptionRepository.query<ClaimedSubscription[]>(
      CLAIM_SQL,
      [now],
    );
  }

  /** The query a browser is notified of, if any. */
  public async find(
    endpoint: string,
  ): Promise<null | Pick<
    StoredSubscription,
    "firstDay" | "lastDay" | "link" | "moments"
  >> {
    const row = await this.pushSubscriptionRepository.findOneBy({ endpoint });

    return (
      row && {
        firstDay: row.firstDay,
        lastDay: row.lastDay,
        link: row.link,
        moments: row.moments as NotificationMoment[],
      }
    );
  }

  /** Gives a claimed subscription back, to be sent its moments later. */
  public async release(
    { id, since }: ClaimedSubscription,
    now: Date,
  ): Promise<void> {
    await this.pushSubscriptionRepository.update(
      { checkedUntil: now, id },
      { checkedUntil: since },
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
      },
      ["endpoint"],
    );

    return subscription;
  }
}
