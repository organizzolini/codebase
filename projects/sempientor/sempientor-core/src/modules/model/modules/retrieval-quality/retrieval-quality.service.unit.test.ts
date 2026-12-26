import { readFile } from "node:fs/promises";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { Test } from "@nestjs/testing";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { VectorsService } from "../../../embed-senses/modules/vectors/vectors.service";
import { MODEL } from "../../model.constants";
import { ModelModule } from "../../model.module";
import { DeterministicModelModule } from "../deterministic-model/deterministic-model.module";

import { qualitySampleSchema } from "./retrieval-quality.constants";
import { RetrievalQualityModule } from "./retrieval-quality.module";
import { RetrievalQualityService } from "./retrieval-quality.service";

import type { Model } from "../../model.types";
import type { QualitySample } from "./retrieval-quality.types";

/** The frozen sample and the lexicon slice the fixtures hold. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures",
);
const SAMPLE_FILE = path.join(FIXTURES, "retrieval-quality-sample.json");

/** Per-test limit for tests ranking the whole sample. */
const HEAVY_TEST_TIMEOUT_MILLISECONDS = 60_000;

/** Senses in the slice the determinism check evaluates twice. */
const DETERMINISM_SLICE = 60;

/** What the frozen sample holds. */
const SAMPLE_SENSES = 525;
const SAMPLE_QUERIES = 29;

/** A lexicon line for an English entry whose senses carry glosses and synonyms. */
function entryLine(
  word: string,
  senses: Record<string, unknown>[],
  language = "en",
): string {
  return JSON.stringify({ lang_code: language, pos: "adj", senses, word });
}

describe(RetrievalQualityService, () => {
  let service: RetrievalQualityService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(RetrievalQualityService, {
      providers: [VectorsService, { provide: MODEL, useValue: {} }],
    }));
  });

  /** The service and the model it embeds with, bound through Nest DI. */
  async function build(): Promise<{
    model: Model;
    service: RetrievalQualityService;
  }> {
    const module = await Test.createTestingModule({
      imports: [RetrievalQualityModule],
    })
      .overrideModule(ModelModule)
      .useModule(DeterministicModelModule)
      .compile();

    return {
      model: module.get<Model>(MODEL, { strict: false }),
      service: module.get(RetrievalQualityService),
    };
  }

  /** The frozen sample as stored. */
  async function frozenSample(): Promise<QualitySample> {
    return qualitySampleSchema.parse(
      JSON.parse(await readFile(SAMPLE_FILE, "utf8")),
    );
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RetrievalQualityService, {
      providers: [
        { provide: MODEL, useValue: createMock<Model>() },
        VectorsService,
      ],
    });

    expect(instance).toBeInstanceOf(RetrievalQualityService);
  });

  it("freezes a sample whose queries point at senses of the corpus", async () => {
    expect.hasAssertions();

    const sample = await frozenSample();
    const ids = new Set(sample.senses.map(({ id }) => id));

    expect(sample.senses).toHaveLength(SAMPLE_SENSES);
    expect(sample.queries).toHaveLength(SAMPLE_QUERIES);

    for (const query of sample.queries) {
      expect(ids.has(query.senseId)).toBe(true);
      expect(query.expected).not.toContain(query.senseId);
      expect(query.expected.every((id) => ids.has(id))).toBe(true);
    }
  });

  it(
    "embeds the corpus and queries in slices of at most 500 through the model contract",
    async () => {
      expect.hasAssertions();

      const { model, service } = await build();
      const embed = vi.spyOn(model, "embed");

      await service.evaluateFile(SAMPLE_FILE);

      expect(embed.mock.calls.map(([texts]) => texts.length)).toStrictEqual([
        500,
        SAMPLE_SENSES + SAMPLE_QUERIES - 500,
      ]);
      expect(embed.mock.calls[0]?.[0][0]).toMatch(/^\S.* \([a-z]+\): .+/u);
      expect(
        embed.mock.calls.every(([, options]) => options?.dimensions === 4096),
      ).toBe(true);
    },
    HEAVY_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "scores the deterministic vectors the same every time and fails them against the gate",
    async () => {
      expect.hasAssertions();

      const { service } = await build();
      const report = await service.evaluateFile(SAMPLE_FILE);
      const sample = await frozenSample();
      const ids = new Set(
        sample.senses.slice(0, DETERMINISM_SLICE).map(({ id }) => id),
      );
      const slice: QualitySample = {
        ...sample,
        queries: sample.queries
          .filter(({ senseId }) => ids.has(senseId))
          .map((query) => ({
            ...query,
            expected: query.expected.filter((id) => ids.has(id)),
          })),
        senses: sample.senses.slice(0, DETERMINISM_SLICE),
      };

      expect(slice.queries.length).toBeGreaterThan(0);
      // Two runs of a slice are enough to show the scores do not vary.
      await expect(service.evaluate(slice)).resolves.toStrictEqual(
        await service.evaluate(slice),
      );
      expect(report).toMatchObject({
        model: "deterministic/text-hash",
        queries: SAMPLE_QUERIES,
        senses: SAMPLE_SENSES,
        version: "deterministic-v1",
      });
      expect(report.exact.mrr).toBeLessThan(0.78);
      expect(report.gate.passed).toBe(false);
      expect(report.gate.failures[0]).toContain("Exact MRR");
    },
    HEAVY_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "builds a sample from lexicon lines and evaluates a lexicon file",
    async () => {
      expect.hasAssertions();

      const { service } = await build();
      const report = await service.evaluateLexicon(
        path.join(FIXTURES, "wiktionary/english-lexicon.jsonl"),
      );

      expect(report.queries).toBe(0);
      expect(report.senses).toBeGreaterThan(0);
      expect(report.exact.mrr).toBe(0);
    },
    HEAVY_TEST_TIMEOUT_MILLISECONDS,
  );

  it("scores a model that returns too few vectors as misses instead of failing", async () => {
    expect.hasAssertions();

    const model = createMock<Model>({
      embed: vi.fn<Model["embed"]>().mockResolvedValue({
        output: { model: "short", vectors: [] },
        usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
      }),
    });
    const report = await new RetrievalQualityService(
      model,
      new VectorsService(),
    ).evaluate({
      queries: [{ expected: ["s1"], id: "q0", senseId: "missing" }],
      senses: [
        {
          gloss: "A hard blow.",
          id: "s0",
          partOfSpeech: "noun",
          word: "pound",
        },
        {
          gloss: "To strike hard.",
          id: "s1",
          partOfSpeech: "verb",
          word: "pound",
        },
      ],
      source: "short",
    });

    // Every similarity is zero, so the corpus order stands and s1 is second.
    expect(report.exact).toStrictEqual({
      mrr: 0.5,
      recallAtOne: 0,
      recallAtTen: 1,
    });
  });

  describe("cosineSimilarity", () => {
    it("is one for parallel vectors, zero for orthogonal ones and minus one for opposite ones", () => {
      expect.hasAssertions();
      expect(service.cosineSimilarity([1, 2], [2, 4])).toBeCloseTo(1);
      expect(service.cosineSimilarity([1, 0], [0, 3])).toBe(0);
      expect(service.cosineSimilarity([1, 2], [-1, -2])).toBeCloseTo(-1);
    });

    it("treats the missing dimensions of a shorter vector as zero", () => {
      expect.hasAssertions();
      expect(service.cosineSimilarity([1, 1], [1])).toBeCloseTo(Math.SQRT1_2);
    });

    it("is zero when a vector has no length", () => {
      expect.hasAssertions();
      expect(service.cosineSimilarity([0, 0], [1, 1])).toBe(0);
    });
  });

  describe("rankExact", () => {
    it("orders candidates by cosine similarity, best first", () => {
      expect.hasAssertions();
      expect(
        service.rankExact(
          [1, 0],
          [
            { id: "far", vector: [0, 1] },
            { id: "near", vector: [3, 0.1] },
            { id: "middle", vector: [1, 1] },
          ],
        ),
      ).toStrictEqual(["near", "middle", "far"]);
    });
  });

  describe("rankFunnel", () => {
    /** `a` wins the slice but not the full vector. */
    const query = [1, 0, 1];
    const candidates = [
      { id: "a", vector: [1, 0, -1] },
      { id: "b", vector: [1, 0.2, 1] },
      { id: "c", vector: [0, 1, 0] },
    ];

    it("re-ranks the slice's candidates on the full vector", () => {
      expect.hasAssertions();
      expect(
        service.rankFunnel(query, candidates, {
          candidates: 2,
          sliceDimensions: 2,
        }),
      ).toStrictEqual(["b", "a"]);
    });

    it("matches exact search when every candidate survives the slice", () => {
      expect.hasAssertions();
      expect(
        service.rankFunnel(query, candidates, {
          candidates: 3,
          sliceDimensions: 2,
        }),
      ).toStrictEqual(service.rankExact(query, candidates));
    });

    it("misses a sense the slice ranks below the candidate count", () => {
      expect.hasAssertions();
      expect(
        service.rankFunnel(query, candidates, {
          candidates: 1,
          sliceDimensions: 2,
        }),
      ).toStrictEqual(["a"]);
    });

    it("keeps the slice at 1024 dimensions and 100 candidates by default", () => {
      expect.hasAssertions();

      const wide = Array.from({ length: 150 }, (_, index) => ({
        id: `id${index}`,
        vector: [150 - index, 1],
      }));

      expect(service.rankFunnel([1, 0], wide)).toHaveLength(100);
    });
  });

  describe("scoreRankings", () => {
    it("scores recall at one, recall at ten and mean reciprocal rank", () => {
      expect.hasAssertions();

      const metrics = service.scoreRankings([
        { expected: ["x"], ranking: ["x", "y", "z"] },
        { expected: ["y"], ranking: ["x", "y", "z"] },
        { expected: ["q"], ranking: ["x", "y", "z"] },
      ]);

      expect(metrics.recallAtOne).toBeCloseTo(1 / 3);
      expect(metrics.recallAtTen).toBeCloseTo(2 / 3);
      expect(metrics.mrr).toBeCloseTo((1 + 0.5 + 0) / 3);
    });

    it("counts the first of several expected senses and leaves the top ten behind", () => {
      expect.hasAssertions();

      const ranking = Array.from({ length: 12 }, (_, index) => `id${index}`);
      const metrics = service.scoreRankings([
        { expected: ["id11", "id10"], ranking },
      ]);

      expect(metrics).toStrictEqual({
        mrr: 1 / 11,
        recallAtOne: 0,
        recallAtTen: 0,
      });
    });

    it("scores no queries as zero", () => {
      expect.hasAssertions();
      expect(service.scoreRankings([])).toStrictEqual({
        mrr: 0,
        recallAtOne: 0,
        recallAtTen: 0,
      });
    });
  });

  describe("judgeGate", () => {
    const good = { mrr: 0.818, recallAtOne: 0.742, recallAtTen: 0.948 };

    it("passes the benchmarked numbers and a funnel that matches exact search", () => {
      expect.hasAssertions();
      expect(service.judgeGate(good, good)).toStrictEqual({
        failures: [],
        passed: true,
      });
    });

    it("fails an MRR below 0.78", () => {
      expect.hasAssertions();

      const weak = { ...good, mrr: 0.77 };
      const gate = service.judgeGate(weak, weak);

      expect(gate.passed).toBe(false);
      expect(gate.failures).toHaveLength(2);
      expect(gate.failures[0]).toContain("Exact MRR 0.770");
    });

    it("fails a funnel trailing exact search by more than 0.01 and tolerates one that trails by less", () => {
      expect.hasAssertions();
      expect(
        service.judgeGate(good, { ...good, mrr: 0.8 }).failures,
      ).toStrictEqual([
        expect.stringContaining("trails exact 0.818 by more than 0.01"),
      ]);
      expect(service.judgeGate(good, { ...good, mrr: 0.81 }).passed).toBe(true);
    });
  });

  describe("buildSample", () => {
    const lines = [
      entryLine("free", [
        {
          glosses: ["Without needing to pay."],
          synonyms: [{ word: "gratis" }],
        },
        { glosses: ["Not in bondage."], synonyms: [{ word: "gratis" }] },
        { glosses: ["Free."], synonyms: [{ word: "gratis" }] },
      ]),
      entryLine("gratis", [{ glosses: ["Free: without charge."] }]),
      entryLine(
        "gift",
        [{ glosses: ["Poison, in German, once a gift."] }],
        "de",
      ),
      entryLine("freed", [
        { form_of: [{}], glosses: ["Simple past of free."] },
      ]),
      entryLine("freer", [
        { glosses: ["Comparative form, alternative to more free."] },
      ]),
      "not json",
    ];

    it("keeps long enough glosses that describe a meaning, from English entries only", () => {
      expect.hasAssertions();

      const sample = service.buildSample(lines, "test lexicon");

      expect(sample.source).toBe("test lexicon");
      expect(sample.senses.map(({ gloss }) => gloss)).toStrictEqual([
        "Without needing to pay.",
        "Not in bondage.",
        "Free: without charge.",
      ]);
    });

    it("asks for each sense that lists a synonym, expecting that synonym's senses and no other", () => {
      expect.hasAssertions();

      const sample = service.buildSample(lines, "test lexicon");

      expect(sample.queries).toStrictEqual([
        { expected: ["s2"], id: "q0", senseId: "s0" },
        { expected: ["s2"], id: "q1", senseId: "s1" },
      ]);
    });

    it("deduplicates senses on word, part of speech and gloss", () => {
      expect.hasAssertions();
      expect(
        service.buildSample([lines[1] ?? "", lines[1] ?? ""], "twice").senses,
      ).toHaveLength(1);
    });

    it("uses only the first four senses of an entry", () => {
      expect.hasAssertions();

      const senses = Array.from({ length: 6 }, (_, index) => ({
        glosses: [`A meaning number ${index} of the word.`],
      }));

      expect(
        service.buildSample([entryLine("many", senses)], "many").senses,
      ).toHaveLength(4);
    });
  });
});
