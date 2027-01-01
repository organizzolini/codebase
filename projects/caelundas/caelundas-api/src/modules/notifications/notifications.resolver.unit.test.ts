import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NotificationsResolver } from "./notifications.resolver";
import { NotificationsService } from "./notifications.service";

describe(NotificationsResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NotificationsResolver, {
      providers: [{ provide: NotificationsService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(NotificationsResolver);
  });

  it("delegates to NotificationsService", async () => {
    expect.hasAssertions();

    const subscription = {
      firstDay: null,
      lastDay: null,
      link: "",
      moments: ["start" as const],
      summaryTime: null,
      summaryZone: null,
    };
    const estimate = vi
      .fn<NotificationsService["estimate"]>()
      .mockResolvedValue(3);
    const read = vi
      .fn<NotificationsService["read"]>()
      .mockResolvedValue({ publicKey: "key", subscription });
    const subscribe = vi
      .fn<NotificationsService["subscribe"]>()
      .mockResolvedValue(subscription);
    const unsubscribe = vi
      .fn<NotificationsService["unsubscribe"]>()
      .mockResolvedValue(true);
    const { instance } = await buildTestingModule(NotificationsResolver, {
      providers: [
        {
          provide: NotificationsService,
          useValue: { estimate, read, subscribe, unsubscribe },
        },
      ],
    });
    const filtering = { root: { and: [] } };
    const input = {
      authenticationSecret: "auth",
      endpoint: "endpoint",
      filtering,
      link: "",
      moments: ["start" as const],
      publicKey: "p256dh",
    };

    await expect(instance.estimate(filtering, ["start"])).resolves.toBe(3);
    expect(estimate).toHaveBeenCalledWith({ filtering, moments: ["start"] });
    await expect(instance.find("endpoint")).resolves.toStrictEqual({
      publicKey: "key",
      subscription,
    });
    expect(read).toHaveBeenCalledWith("endpoint");
    await expect(instance.subscribe(input)).resolves.toBe(subscription);
    expect(subscribe).toHaveBeenCalledWith(input);
    await expect(instance.unsubscribe("endpoint")).resolves.toBe(true);
    expect(unsubscribe).toHaveBeenCalledWith("endpoint");
  });
});
