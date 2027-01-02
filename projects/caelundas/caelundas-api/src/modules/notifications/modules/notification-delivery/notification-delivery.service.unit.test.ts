import { generateKeyPairSync } from "node:crypto";

import { ConfigService } from "@nestjs/config";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sendNotification, WebPushError } from "web-push";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NotificationDeliveryService } from "./notification-delivery.service";

import type * as WebPush from "web-push";

vi.mock("web-push", async (importOriginal) => ({
  ...(await importOriginal<typeof WebPush>()),
  sendNotification: vi.fn<typeof sendNotification>(),
}));

const ENDPOINT = "https://fcm.googleapis.com/fcm/send/a-secret";
const BROWSER = {
  authenticationSecret: "auth",
  endpoint: ENDPOINT,
  publicKey: "p256dh",
};
const NOTIFICATION = { body: "b", navigate: "n", tag: "t", title: "c" };

/** Builds the service with or without a key, and what it logs. */
async function build(key?: string): Promise<{
  service: NotificationDeliveryService;
  warn: ReturnType<typeof vi.fn>;
}> {
  const warn = vi.fn<LoggerService["warn"]>();
  const { instance } = await buildTestingModule(NotificationDeliveryService, {
    providers: [
      {
        provide: ConfigService,
        useValue: new ConfigService({
          CAELUNDAS_API_VAPID_PRIVATE_KEY: key,
        }),
      },
      {
        provide: LoggerService,
        useValue: { setContext: vi.fn<() => void>(), warn },
      },
    ],
  });

  return { service: instance, warn };
}

/** A key as Terraform writes it. */
const KEY = generateKeyPairSync("ec", {
  namedCurve: "prime256v1",
  privateKeyEncoding: { format: "pem", type: "pkcs8" },
  publicKeyEncoding: { format: "pem", type: "spki" },
}).privateKey;

describe(NotificationDeliveryService, () => {
  beforeEach(() => {
    vi.mocked(sendNotification).mockReset();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NotificationDeliveryService, {
      providers: [
        { provide: ConfigService, useValue: { get: () => "" } },
        LoggerService,
      ],
    });

    expect(instance).toBeInstanceOf(NotificationDeliveryService);
  });

  it("has no key and sends nothing without one", async () => {
    expect.hasAssertions();

    const { service } = await build();

    expect(service.publicKey).toBeNull();
    await expect(service.send(BROWSER, NOTIFICATION)).resolves.toBe("refused");
    expect(sendNotification).not.toHaveBeenCalled();
  });

  it("signs with the pair of its key, which a browser can read alone", async () => {
    expect.hasAssertions();

    const { service } = await build(KEY);

    expect(Buffer.from(service.publicKey ?? "", "base64url")).toHaveLength(65);
    await expect(service.send(BROWSER, NOTIFICATION)).resolves.toBe("sent");

    const [subscription, payload, options] =
      vi.mocked(sendNotification).mock.calls[0] ?? [];

    expect(subscription).toStrictEqual({
      endpoint: ENDPOINT,
      keys: { auth: "auth", p256dh: "p256dh" },
    });
    expect(JSON.parse(String(payload))).toStrictEqual({
      notification: NOTIFICATION,
      web_push: 8030,
    });
    expect(options).toMatchObject({
      TTL: 43_200,
      urgency: "high",
      vapidDetails: { publicKey: service.publicKey },
    });
  });

  it.each([
    [404, "gone"],
    [410, "gone"],
    [429, "later"],
    [503, "later"],
    [403, "refused"],
  ])(
    "reads a %i as %s, never logging the browser",
    async (status, expected) => {
      expect.hasAssertions();

      vi.mocked(sendNotification).mockRejectedValue(
        new WebPushError("refused", status, {}, "", ENDPOINT),
      );
      const { service, warn } = await build(KEY);

      await expect(service.send(BROWSER, NOTIFICATION)).resolves.toBe(expected);
      expect(warn).toHaveBeenCalledTimes(expected === "gone" ? 0 : 1);
      expect(JSON.stringify(warn.mock.calls)).not.toContain("a-secret");
    },
  );

  it.each([new Error(`no route to ${ENDPOINT}`), "no route"])(
    "tries later when it gets no answer",
    async (failure) => {
      expect.hasAssertions();

      vi.mocked(sendNotification).mockRejectedValue(failure);
      const { service, warn } = await build(KEY);

      await expect(service.send(BROWSER, NOTIFICATION)).resolves.toBe("later");
      expect(JSON.stringify(warn.mock.calls)).not.toContain("a-secret");
    },
  );
});
