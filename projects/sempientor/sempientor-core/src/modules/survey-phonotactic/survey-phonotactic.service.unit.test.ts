import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TranscriptionsService } from "./modules/learn-phonotactics/modules/transcriptions/transcriptions.service";
import { ScoreWordlikenessService } from "./modules/score-wordlikeness/score-wordlikeness.service";
import { SurveyPhonotacticService } from "./survey-phonotactic.service";

import type { WordlikenessModel } from "./modules/score-wordlikeness/score-wordlikeness.types";
import type { Inventory, SlotBounds } from "./survey-phonotactic.types";
import type { EntityManager } from "typeorm";

const PROVIDERS = [TranscriptionsService];

const MOCKS = [DataSource, ScoreWordlikenessService];

/** A model with nothing in it, enough to score nothing. */
const EMPTY_MODEL: WordlikenessModel = {
  biphones: new Map(),
  floor: 1e-6,
  segments: new Map(),
};

/** The service over a connection whose transaction runs on a manager answering each query in turn. */
async function build(answers: unknown[][]): Promise<SurveyPhonotacticService> {
  const { instance, mock } = await buildTestingModule(
    SurveyPhonotacticService,
    { mocks: MOCKS, providers: PROVIDERS },
  );
  const query = vi.fn();
  const manager = { query } as unknown as EntityManager;

  for (const answer of answers) {
    query.mockResolvedValueOnce(answer);
  }

  mock(ScoreWordlikenessService).loadModel.mockResolvedValue(EMPTY_MODEL);
  mock(DataSource).transaction.mockImplementation((async (
    run: (manager: EntityManager) => Promise<unknown>,
  ) => run(manager)) as never);

  return instance;
}

const service = new SurveyPhonotacticService(
  createMock<DataSource>(),
  new ScoreWordlikenessService(
    createMock<DataSource>(),
    new TranscriptionsService(),
  ),
  new TranscriptionsService(),
);

/** The bounds that leave the tiny inventory's longest syllable whole. */
const WIDE: SlotBounds = {
  maximumCoda: 2,
  maximumNucleus: 2,
  maximumOnset: 2,
};

/** Segments shown at each position of a tiny corpus. */
const SEGMENTS = [
  { segment: "s", slot: "onset", slotIndex: 0 },
  { segment: "p", slot: "onset", slotIndex: 0 },
  { segment: "p", slot: "onset", slotIndex: 1 },
  { segment: "a", slot: "nucleus", slotIndex: 0 },
  { segment: "ɪ", slot: "nucleus", slotIndex: 1 },
  { segment: "t", slot: "coda", slotIndex: 0 },
  { segment: "s", slot: "coda", slotIndex: 1 },
] as const;

// `s` may not precede `a`, so a lone `s` onset fails, and `ɪ` never ends a syllable.
/** The pairs the tiny corpus shows. */
const PAIRS = [
  ["^", "s"],
  ["^", "p"],
  ["s", "p"],
  ["p", "a"],
  ["a", "ɪ"],
  ["a", "t"],
  ["a", "$"],
  ["ɪ", "t"],
  ["t", "s"],
  ["t", "$"],
  ["s", "$"],
].map(([preceding = "", following = ""]) => ({ following, preceding }));

/** The forms of every syllable the inventory allows, sorted. */
function forms(bounds: SlotBounds): string[] {
  return [...service.enumerateSyllables(inventory(), bounds)]
    .map((syllable) => service.formOf(syllable))
    .toSorted();
}

/** The inventory the tiny tables describe. */
function inventory(): Inventory {
  return service.buildInventory(SEGMENTS, PAIRS);
}

describe(SurveyPhonotacticService, () => {
  let scoreWordlikenessService: ScoreWordlikenessService;

  beforeAll(async () => {
    ({ instance: scoreWordlikenessService } = await buildTestingModule(
      ScoreWordlikenessService,
      { mocks: [DataSource], providers: PROVIDERS },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SurveyPhonotacticService, {
      mocks: MOCKS,
      providers: [TranscriptionsService],
    });

    expect(instance).toBeInstanceOf(SurveyPhonotacticService);
  });

  it("fails clearly when the survey upsert returns no row", async () => {
    expect.hasAssertions();

    // Inventory segments, inventory pairs, one empty occupant page, then no survey row.
    const service = await build([[], [], [], []]);

    await expect(service.surveyPhonotactic()).rejects.toThrow(
      "The survey upsert returned no row",
    );
  });

  it("fails clearly when the occupancy count returns no row", async () => {
    expect.hasAssertions();

    // Inventory segments, inventory pairs, one empty occupant page, the survey, the prune, then no count row.
    const service = await build([[], [], [], [{ id: "survey" }], [], []]);

    await expect(service.surveyPhonotactic()).rejects.toThrow(
      "The gap count returned no row",
    );
  });

  describe("phonotactic survey utilities", () => {
    describe("buildInventory", () => {
      it("lists each position's segments in code unit order and keeps every pair", () => {
        const built = inventory();

        expect(built.positions.get("onset\t0")).toStrictEqual(["p", "s"]);
        expect(built.positions.get("coda\t1")).toStrictEqual(["s"]);
        expect(built.pairs.has("^\ts")).toBe(true);
        expect(built.pairs.has("s\ts")).toBe(false);
      });
    });

    describe("enumerateSyllables", () => {
      it("allows only syllables whose every position and adjacent pair, edges included, is shown", () => {
        expect(forms(WIDE)).toStrictEqual(
          [
            "/pa/",
            "/pat/",
            "/pats/",
            "/paɪt/",
            "/paɪts/",
            "/spa/",
            "/spat/",
            "/spats/",
            "/spaɪt/",
            "/spaɪts/",
          ].toSorted(),
        );
      });

      it("needs the pair to the end marker and the pair from the start marker", () => {
        // /paɪ/ would need ɪ$, and /a/ would need ^a; neither is shown.
        expect(forms(WIDE)).not.toContain("/paɪ/");
        expect(forms(WIDE)).not.toContain("/a/");
      });

      it("holds each slot to its bound", () => {
        expect(
          forms({ maximumCoda: 0, maximumNucleus: 1, maximumOnset: 0 }),
        ).toStrictEqual([]);
        expect(
          forms({ maximumCoda: 1, maximumNucleus: 1, maximumOnset: 1 }),
        ).toStrictEqual(["/pa/", "/pat/"]);
        expect(
          forms({ maximumCoda: 0, maximumNucleus: 1, maximumOnset: 2 }),
        ).toStrictEqual(["/pa/", "/spa/"]);
      });
    });

    describe("groupOccupants", () => {
      it("keys the words of each monosyllabic transcription by its unstressed form", () => {
        const occupants = new Map<string, string[]>();

        const rejected = service.groupOccupants(
          [
            { ipa: "/ˈpat/", wordIds: ["a"] },
            { ipa: "/pat/", wordIds: ["b", "c"] },
            { ipa: "/ˈpa.ta/", wordIds: ["d"] },
            { ipa: "/p/", wordIds: ["e"] },
            { ipa: "/ˈɹæv(ɪ)n/", wordIds: ["f"] },
          ],
          occupants,
        );

        // The optional-segment transcription is rejected, and so is /p/, which has no nucleus.
        expect(rejected).toBe(2);

        expect(occupants).toStrictEqual(new Map([["/pat/", ["a", "b", "c"]]]));
      });
    });

    describe("rankSequences", () => {
      let model: ReturnType<ScoreWordlikenessService["buildWordlikenessModel"]>;
      beforeAll(() => {
        model = scoreWordlikenessService.buildWordlikenessModel(
          [
            { probability: 0.75, segment: "p", slot: "onset", slotIndex: 0 },
            { probability: 0.25, segment: "s", slot: "onset", slotIndex: 0 },
            { probability: 1, segment: "p", slot: "onset", slotIndex: 1 },
            { probability: 1, segment: "a", slot: "nucleus", slotIndex: 0 },
            { probability: 1, segment: "ɪ", slot: "nucleus", slotIndex: 1 },
            { probability: 0.5, segment: "t", slot: "coda", slotIndex: 0 },
            { probability: 0.5, segment: "s", slot: "coda", slotIndex: 0 },
            { probability: 1, segment: "s", slot: "coda", slotIndex: 1 },
          ],
          [],
        );
      });

      it("separates the attested from the gaps, best score first, ties by form", () => {
        const ranking = service.rankSequences({
          bounds: WIDE,
          inventory: inventory(),
          limit: 100,
          model,
          occupied: new Map([["/pat/", []]]),
        });

        expect(ranking.attested.map(({ form }) => form)).toStrictEqual([
          "/pat/",
        ]);
        expect(ranking.attested[0]?.score).toBeGreaterThan(0);
        expect(ranking.enumerated).toBe(10);
        expect(ranking.unattested).toBe(9);
        expect(ranking.gaps.map(({ form }) => form)).not.toContain("/pat/");
        expect(
          ranking.gaps.toSorted((a0, a1) => service.compareGaps(a0, a1)),
        ).toStrictEqual(ranking.gaps);
      });

      it("keeps exactly the best under a cap smaller than the pending buffer", () => {
        const all = service.rankSequences({
          bounds: WIDE,
          inventory: inventory(),
          limit: 100,
          model,
          occupied: new Map(),
        });

        for (const limit of [1, 2, 3, 4]) {
          const capped = service.rankSequences({
            bounds: WIDE,
            inventory: inventory(),
            limit,
            model,
            occupied: new Map(),
          });

          expect(capped.gaps).toStrictEqual(all.gaps.slice(0, limit));
          expect(capped.unattested).toBe(10);
        }
      });
    });

    describe("wordOf", () => {
      it("picks the first word by id, and none when no word carries the sound", () => {
        expect(service.wordOf(["b", "a"])).toBe("a");
        expect(service.wordOf([])).toBeNull();
        expect(service.wordOf(undefined)).toBeNull();
      });
    });

    describe("compareGaps", () => {
      it("orders by score, then form", () => {
        expect(
          service.compareGaps(
            { form: "/b/", score: 0.5, unseen: 0 },
            { form: "/a/", score: 0.5, unseen: 0 },
          ),
        ).toBe(1);
        expect(
          service.compareGaps(
            { form: "/a/", score: 0.4, unseen: 0 },
            { form: "/b/", score: 0.5, unseen: 0 },
          ),
        ).toBeGreaterThan(0);
      });
    });

    describe("onlyRow", () => {
      it("returns the first row, or throws the message when there is none", () => {
        expect(service.onlyRow([1, 2], "none")).toBe(1);
        expect(() => service.onlyRow([], "none")).toThrow("none");
      });
    });
  });
});
