import { createPrivateKey } from "node:crypto";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { sendNotification, WebPushError } from "web-push";

import { LoggerService } from "@codebase/observability";

import { SITE_URL } from "../notification-message/notification-message.constants";

import {
  BUSY_STATUS,
  DECLARATIVE_PUSH,
  FAILING_STATUS,
  GONE_STATUSES,
  PRIVATE_KEY_VARIABLE,
  PUSH_OPTIONS,
} from "./notification-delivery.constants";

import type { PushNotification } from "../notification-message/notification-message.types";
import type { Browser, Delivery } from "./notification-delivery.types";
import type { VapidKeys } from "web-push";

/**
 * Sends a notification to a browser through its push service, encrypted so
 * that only the browser can read it.
 */
@Injectable()
export class NotificationDeliveryService {
  // 🏗 Dependency Injection

  constructor(
    configService: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(NotificationDeliveryService.name);
    const pem = configService.get<string>(PRIVATE_KEY_VARIABLE);

    this.keys = pem ? this.readKeys(pem) : null;
  }

  // 🔐 Private Fields

  private readonly keys: null | VapidKeys;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What a push service's answer, or the lack of one, means. */
  private readFailure(error: unknown): Delivery {
    if (!(error instanceof WebPushError)) return "later";

    const { statusCode } = error;

    if (GONE_STATUSES.has(statusCode)) return "gone";

    return statusCode === BUSY_STATUS || statusCode >= FAILING_STATUS
      ? "later"
      : "refused";
  }

  /** The pair of a PEM key, as a push is signed with: raw and base64url. */
  private readKeys(pem: string): VapidKeys {
    const {
      d = "",
      x = "",
      y = "",
    } = createPrivateKey(pem).export({
      format: "jwk",
    });
    const point = [x, y].map((part) => Buffer.from(part, "base64url"));

    return {
      privateKey: d,
      publicKey: Buffer.concat([Buffer.from([4]), ...point]).toString(
        "base64url",
      ),
    };
  }

  // 🌎 Public Methods

  /** The key a browser subscribes with; null while there is none to sign with. */
  public get publicKey(): null | string {
    return this.keys?.publicKey ?? null;
  }

  /** Sends a notification, and says what became of it. */
  public async send(
    { authenticationSecret, endpoint, publicKey }: Browser,
    notification: PushNotification,
  ): Promise<Delivery> {
    if (this.keys === null) return "refused";

    try {
      await sendNotification(
        { endpoint, keys: { auth: authenticationSecret, p256dh: publicKey } },
        JSON.stringify({ notification, web_push: DECLARATIVE_PUSH }),
        { ...PUSH_OPTIONS, vapidDetails: { ...this.keys, subject: SITE_URL } },
      );

      return "sent";
    } catch (error) {
      const delivery = this.readFailure(error);

      // Its endpoint is the browser's address, so the error is never logged whole.
      if (delivery !== "gone") {
        this.logger.warn("📪 Failed sending a notification", undefined, {
          delivery,
          reason:
            error instanceof WebPushError
              ? error.statusCode
              : error instanceof Error
                ? error.name
                : "unknown",
          service: new URL(endpoint).host,
        });
      }

      return delivery;
    }
  }
}
