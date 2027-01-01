import { getRepositoryToken } from "@nestjs/typeorm";
import { In, LessThan } from "typeorm";
import { describe, expect, it, vi } from "vitest";

import { PushSubscription } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PushSubscriptionsService } from "./push-subscriptions.service";

import type { StoredSubscription } from "./push-subscriptions.types";

const NOW = new Date("2027-03-31T02:00:00.000Z");
const SINCE = new Date("2027-03-31T01:59:00.000Z");

const STORED: StoredSubscription = {
  authenticationSecret: "auth",
  endpoint: "one",
  filtering: { root: { and: [] } },
  firstDay: null,
  lastDay: "2027-03-31",
  link: "?one",
  moments: ["start"],
  publicKey: "p256dh",
  summaryTime: "08:30",
  summaryZone: "Asia/Tokyo",
};
const CLAIMED = { ...STORED, id: "1", since: SINCE };

/** Builds the service over a repository that holds one subscription, or none. */
async function build(row: null | StoredSubscription = STORED): Promise<{
  repository: {
    count: ReturnType<typeof vi.fn<() => Promise<number>>>;
    delete: ReturnType<
      typeof vi.fn<(where: object) => Promise<{ affected: number }>>
    >;
    findOneBy: ReturnType<typeof vi.fn<(where: object) => Promise<unknown>>>;
    query: ReturnType<
      typeof vi.fn<(sql: string, parameters: unknown[]) => Promise<unknown[]>>
    >;
    update: ReturnType<
      typeof vi.fn<(where: object, values: object) => Promise<void>>
    >;
    upsert: ReturnType<
      typeof vi.fn<(values: object, keys: string[]) => Promise<void>>
    >;
  };
  service: PushSubscriptionsService;
}> {
  const repository = {
    count: vi.fn<() => Promise<number>>().mockResolvedValue(1),
    delete: vi
      .fn<(where: object) => Promise<{ affected: number }>>()
      .mockResolvedValue({ affected: row === null ? 0 : 1 }),
    existsBy: vi
      .fn<(where: object) => Promise<boolean>>()
      .mockResolvedValue(row !== null),
    findOneBy: vi
      .fn<(where: object) => Promise<unknown>>()
      .mockResolvedValue(row),
    query: vi
      .fn<(sql: string, parameters: unknown[]) => Promise<unknown[]>>()
      .mockResolvedValue([CLAIMED]),
    update: vi.fn<(where: object, values: object) => Promise<void>>(),
    upsert: vi.fn<(values: object, keys: string[]) => Promise<void>>(),
  };
  const { instance: service } = await buildTestingModule(
    PushSubscriptionsService,
    {
      providers: [
        {
          provide: getRepositoryToken(PushSubscription),
          useValue: repository,
        },
      ],
    },
  );

  return { repository, service };
}

describe(PushSubscriptionsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PushSubscriptionsService, {
      providers: [
        { provide: getRepositoryToken(PushSubscription), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(PushSubscriptionsService);
  });

  it("claims the subscriptions due, and settles only those still its own", async () => {
    expect.hasAssertions();

    const { repository, service } = await build();
    const claimedUntil = new Date("2027-03-31T02:10:00.000Z");

    await expect(service.claim(NOW)).resolves.toStrictEqual([CLAIMED]);
    expect(repository.query).toHaveBeenCalledWith(
      expect.stringContaining("where checked_until < $1"),
      [NOW, claimedUntil],
    );

    await service.finish(["1"], NOW);
    await service.release(["2"], NOW);
    await service.release([], NOW);

    expect(repository.update.mock.calls).toStrictEqual([
      [
        { claimedUntil, id: In(["1"]) },
        { checkedUntil: NOW, claimedUntil: null },
      ],
      [{ claimedUntil, id: In(["2"]) }, { claimedUntil: null }],
    ]);
  });

  it.each([
    { canStore: true, count: 999, row: null },
    { canStore: false, count: 1000, row: null },
    { canStore: true, count: 1000, row: STORED },
  ])(
    "can store $row among $count: $canStore",
    async ({ canStore, count, row }) => {
      expect.hasAssertions();

      const { repository, service } = await build(row);

      repository.count.mockResolvedValue(count);

      await expect(service.canStore("one")).resolves.toBe(canStore);
    },
  );

  it("finds a browser's query, never its keys", async () => {
    expect.hasAssertions();

    const { repository, service } = await build();

    await expect(service.find("one")).resolves.toStrictEqual({
      firstDay: null,
      lastDay: "2027-03-31",
      link: "?one",
      moments: ["start"],
      summaryTime: "08:30",
      summaryZone: "Asia/Tokyo",
    });
    expect(repository.findOneBy).toHaveBeenCalledWith({ endpoint: "one" });
  });

  it("finds and removes nothing of a browser it does not know", async () => {
    expect.hasAssertions();

    const { service } = await build(null);

    await expect(service.find("one")).resolves.toBeNull();
    await expect(service.remove("one")).resolves.toBe(false);
  });

  it("removes a browser, and those whose last day is 30 days past in New York", async () => {
    expect.hasAssertions();

    const { repository, service } = await build();

    await expect(service.remove("one")).resolves.toBe(true);
    await service.removeExpired(NOW);

    expect(repository.delete.mock.calls).toStrictEqual([
      [{ endpoint: "one" }],
      [{ lastDay: LessThan("2027-02-28") }],
    ]);
  });

  it("saves over what the browser had, from this minute on", async () => {
    expect.hasAssertions();

    vi.useFakeTimers({ now: new Date("2027-03-31T02:00:30.000Z") });
    const { repository, service } = await build();

    await expect(service.save(STORED)).resolves.toBe(STORED);
    expect(repository.upsert).toHaveBeenCalledWith(
      { ...STORED, checkedUntil: NOW, claimedUntil: null },
      ["endpoint"],
    );

    vi.useRealTimers();
  });
});
