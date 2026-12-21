import { readFile } from "node:fs/promises";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { Test } from "@nestjs/testing";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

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

describe(RetrievalQualityService, () => {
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
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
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
    const report = await new RetrievalQualityService(model).evaluate({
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
});
