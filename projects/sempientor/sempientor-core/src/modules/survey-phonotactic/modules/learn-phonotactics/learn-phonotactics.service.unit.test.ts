import { beforeAll, describe, expect, it, vi } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LearnPhonotacticsService } from "./learn-phonotactics.service";
import { TranscriptionsService } from "./modules/transcriptions/transcriptions.service";

import type { Syllable } from "./learn-phonotactics.types";
import type { EntityManager } from "typeorm";

const PROVIDERS = [TranscriptionsService];

/** A syllable of the given segments. */
function syllable(
  onset: string[],
  nucleus: string[],
  coda: string[],
): Syllable {
  return { coda, nucleus, onset };
}

describe(LearnPhonotacticsService, () => {
  let service: LearnPhonotacticsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      LearnPhonotacticsService,
      { mocks: [DataSource], providers: PROVIDERS },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LearnPhonotacticsService, {
      mocks: [DataSource],
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(LearnPhonotacticsService);
  });

  it("fails clearly when a counting statement returns no row", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      LearnPhonotacticsService,
      { mocks: [DataSource], providers: PROVIDERS },
    );
    // An empty transcription page, then no row from the first count.
    const query = vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([]);

    mock(DataSource).transaction.mockImplementation(
      async (
        _isolation: string,
        run: (manager: EntityManager) => Promise<unknown>,
      ) => run({ query } as unknown as EntityManager),
    );

    await expect(instance.learnPhonotactics()).rejects.toThrow(
      "A counting statement returned no row",
    );
  });

  describe("tally", () => {
    it("adds each syllable's positions and adjacent pairs, weighted", () => {
      const counts = service.emptyCounts();

      service.tally(counts, [syllable(["k"], ["æ"], ["t"])], 2);
      service.tally(counts, [syllable(["k"], ["æ"], [])], 1);

      expect(Object.fromEntries(counts.segments.coda)).toStrictEqual({
        "0\tt": 2,
      });
      expect(Object.fromEntries(counts.segments.nucleus)).toStrictEqual({
        "0\tæ": 3,
      });
      expect(Object.fromEntries(counts.segments.onset)).toStrictEqual({
        "0\tk": 3,
      });
      expect(Object.fromEntries(counts.biphones)).toStrictEqual({
        "^\tk": 3,
        "æ\t$": 1,
        "æ\tt": 2,
        "k\tæ": 3,
        "t\t$": 2,
      });
    });
  });

  describe("toRows", () => {
    it("gives each row its share of its position or preceding segment, in a stable order", () => {
      const counts = service.emptyCounts();

      service.tally(counts, [syllable(["p"], ["a", "ɪ"], [])], 3);
      service.tally(counts, [syllable(["k"], ["a", "ɪ"], ["t"])], 1);

      expect(service.toRows(counts)).toStrictEqual({
        biphones: [
          { following: "k", occurrences: 1, preceding: "^", probability: 0.25 },
          { following: "p", occurrences: 3, preceding: "^", probability: 0.75 },
          { following: "ɪ", occurrences: 4, preceding: "a", probability: 1 },
          { following: "a", occurrences: 1, preceding: "k", probability: 1 },
          { following: "a", occurrences: 3, preceding: "p", probability: 1 },
          { following: "$", occurrences: 1, preceding: "t", probability: 1 },
          { following: "$", occurrences: 3, preceding: "ɪ", probability: 0.75 },
          { following: "t", occurrences: 1, preceding: "ɪ", probability: 0.25 },
        ],
        segments: [
          {
            occurrences: 1,
            probability: 1,
            segment: "t",
            slot: "coda",
            slotIndex: 0,
          },
          {
            occurrences: 4,
            probability: 1,
            segment: "a",
            slot: "nucleus",
            slotIndex: 0,
          },
          {
            occurrences: 4,
            probability: 1,
            segment: "ɪ",
            slot: "nucleus",
            slotIndex: 1,
          },
          {
            occurrences: 1,
            probability: 0.25,
            segment: "k",
            slot: "onset",
            slotIndex: 0,
          },
          {
            occurrences: 3,
            probability: 0.75,
            segment: "p",
            slot: "onset",
            slotIndex: 0,
          },
        ],
      });
    });
  });
});
