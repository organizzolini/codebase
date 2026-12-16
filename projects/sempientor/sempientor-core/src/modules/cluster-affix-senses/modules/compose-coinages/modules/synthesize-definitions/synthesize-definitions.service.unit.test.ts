import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { DailyQuotaExhaustedError } from "@codebase/inference";
import {
  buildTestingModule,
  expectModuleExports,
} from "@codebase/testing/nestjs";

import { DETERMINISTIC_GENERATION_MODEL } from "../../../../../deterministic-model/deterministic-model.constants";
import { DeterministicModelService } from "../../../../../deterministic-model/deterministic-model.service";
import { MODEL } from "../../../../../model/model.constants";

import {
  SYNTHESIS_FAILURE_REASONS,
  SynthesisConfigurationError,
  SynthesisModelError,
} from "./synthesize-definitions.constants";
import { SynthesizeDefinitionsModule } from "./synthesize-definitions.module";
import { SynthesizeDefinitionsService } from "./synthesize-definitions.service";
import { synthesisPrompt } from "./synthesize-definitions.utilities";

import type { Model } from "../../../../../model/model.types";
import type { MorphemeSequence } from "../semant/modules/morphemize-word/morphemize-word.types";

/** Synthetic `un` plus `kind` reading of `unkind`. */
const UNKIND: MorphemeSequence = {
  affixUsage: 1,
  morphemes: [
    {
      form: "un",
      kind: "prefix",
      morphemeId: "m1",
      senses: [
        {
          definition: "not",
          members: 3,
          position: 0,
          senseId: "s1",
          source: "induced",
        },
      ],
    },
    {
      form: "kind",
      kind: "root",
      morphemeId: null,
      senses: [
        {
          etymologyNumber: 0,
          examples: [],
          gloss: "Gentle and caring.",
          partOfSpeech: "adj",
          position: 0,
          senseId: "s2",
          source: "lexicon",
          wordId: "w1",
        },
      ],
    },
  ],
  stated: true,
};

/** `kind` + `ish`, where `ish` has no induced sense; synthetic test input. */
const KINDLY: MorphemeSequence = {
  affixUsage: 0,
  morphemes: [
    { form: "kind", kind: "root", morphemeId: "m2", senses: [] },
    { form: "ish", kind: "suffix", morphemeId: "m3", senses: [] },
  ],
  stated: false,
};

/** A reply entry for reading `number`, with fields to override. */
function entry(number: number, over: Record<string, unknown> = {}): unknown {
  return {
    alternatives: ["Lacking gentleness.", "Harsh."],
    commentary: "The prefix negates what kind means.",
    partOfSpeech: "adj",
    primary: "Not gentle or caring.",
    sequence: number,
    ...over,
  };
}

/** A service whose model replays `sequences` for the prompt over `readings`. */
function serviceReplying(
  readings: readonly MorphemeSequence[],
  reply: unknown,
): SynthesizeDefinitionsService {
  return new SynthesizeDefinitionsService(
    new DeterministicModelService({
      responses: { [synthesisPrompt("unkind", readings)]: reply },
    }),
  );
}

describe(SynthesizeDefinitionsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SynthesizeDefinitionsService,
      { providers: [{ provide: MODEL, useValue: createMock<Model>() }] },
    );

    expect(instance).toBeInstanceOf(SynthesizeDefinitionsService);
  });

  it("synthesizes each reading from one request", async () => {
    const readings = [UNKIND, KINDLY];
    const service = serviceReplying(readings, {
      sequences: [
        entry(2, { alternatives: [], primary: "Somewhat kind." }),
        entry(1),
      ],
    });
    const result = await service.synthesizeDefinitions({
      sequences: readings,
      word: "unkind",
    });

    expect(result.outcome).toBe("synthesized");
    expect(result.requests).toBe(1);
    expect(result.failed).toStrictEqual([]);
    expect(result.model).toBe(DETERMINISTIC_GENERATION_MODEL);
    expect(result.synthesized).toMatchObject([
      {
        alternatives: ["Lacking gentleness.", "Harsh."],
        partOfSpeech: "adj",
        primary: "Not gentle or caring.",
        sequence: 0,
      },
      { alternatives: [], primary: "Somewhat kind.", sequence: 1 },
    ]);
  });

  it("is deterministic for the same input", async () => {
    const service = serviceReplying([UNKIND], { sequences: [entry(1)] });
    const input = { sequences: [UNKIND], word: "unkind" };

    await expect(service.synthesizeDefinitions(input)).resolves.toStrictEqual(
      await service.synthesizeDefinitions(input),
    );
  });

  it("reads only the top sequences up to the limit", async () => {
    const service = serviceReplying([UNKIND], { sequences: [entry(1)] });
    const result = await service.synthesizeDefinitions({
      limit: 1,
      sequences: [UNKIND, KINDLY],
      word: "unkind",
    });

    expect(result.synthesized).toHaveLength(1);
    expect(result.failed).toStrictEqual([]);
  });

  it("keeps any lexicon part-of-speech label", async () => {
    const readings = [UNKIND, KINDLY];
    const result = await serviceReplying(readings, {
      sequences: [
        entry(1, { partOfSpeech: "name" }),
        entry(2, { partOfSpeech: "prep_phrase" }),
      ],
    }).synthesizeDefinitions({ sequences: readings, word: "unkind" });

    expect(result.failed).toStrictEqual([]);
    expect(
      result.synthesized.map(({ partOfSpeech }) => partOfSpeech),
    ).toStrictEqual(["name", "prep_phrase"]);
  });

  it("sends no request for a word with no sequence", async () => {
    const model = createMock<Model>();
    const service = new SynthesizeDefinitionsService(model);
    const result = await service.synthesizeDefinitions({
      sequences: [],
      word: "tree",
    });

    expect(result).toStrictEqual({
      failed: [],
      model: null,
      outcome: "no-sequences",
      requests: 0,
      synthesized: [],
      version: null,
      word: "tree",
    });
    expect(model.generateStructured).not.toHaveBeenCalled();
  });

  it.each([
    [new ZodError([]), SynthesisConfigurationError],
    [new Error("broken"), Error],
  ])(
    "reads the model name before any request, failing with %s",
    async (failure, expected) => {
      const model = createMock<Model>();

      Object.defineProperty(model, "generationModel", {
        get(): string {
          throw failure;
        },
      });

      const service = new SynthesizeDefinitionsService(model);
      const error: unknown = await service
        .synthesizeDefinitions({ sequences: [UNKIND], word: "unkind" })
        .catch((error_: unknown) => error_);

      expect(error).toBeInstanceOf(expected);
      expect(error === failure).toBe(expected === Error);
      expect(model.generateStructured).not.toHaveBeenCalled();
    },
  );

  it("rejects an empty word and a limit out of range", async () => {
    const service = serviceReplying([], {});

    await expect(
      service.synthesizeDefinitions({ sequences: [], word: " " }),
    ).rejects.toBeInstanceOf(ZodError);
    await expect(
      service.synthesizeDefinitions({ limit: 11, sequences: [], word: "a" }),
    ).rejects.toBeInstanceOf(ZodError);
  });

  describe("a reply that does not fit", () => {
    it("fails every reading when the reply fits no schema", async () => {
      const result = await serviceReplying([UNKIND], {
        notSequences: [],
      }).synthesizeDefinitions({ sequences: [UNKIND], word: "unkind" });

      expect(result.failed).toStrictEqual([
        { reason: SYNTHESIS_FAILURE_REASONS.badReply, sequence: 0 },
      ]);
      expect(result.synthesized).toStrictEqual([]);
    });

    it.each([
      [
        "an entry that is not an object",
        "nope",
        SYNTHESIS_FAILURE_REASONS.missing,
      ],
      [
        "an index outside the readings",
        entry(2),
        SYNTHESIS_FAILURE_REASONS.missing,
      ],
      [
        "a reading it does not name",
        entry(0),
        SYNTHESIS_FAILURE_REASONS.missing,
      ],
      [
        "a part of speech with punctuation",
        entry(1, { partOfSpeech: "adjective!" }),
        SYNTHESIS_FAILURE_REASONS.invalid,
      ],
      [
        "an empty part of speech",
        entry(1, { partOfSpeech: "" }),
        SYNTHESIS_FAILURE_REASONS.invalid,
      ],
      [
        "a part of speech over twenty characters",
        entry(1, { partOfSpeech: "a".repeat(21) }),
        SYNTHESIS_FAILURE_REASONS.invalid,
      ],
      [
        "a missing field",
        { primary: "x", sequence: 1 },
        SYNTHESIS_FAILURE_REASONS.invalid,
      ],
      [
        "an empty primary",
        entry(1, { primary: "  " }),
        SYNTHESIS_FAILURE_REASONS.empty,
      ],
      [
        "empty commentary",
        entry(1, { commentary: "" }),
        SYNTHESIS_FAILURE_REASONS.empty,
      ],
      [
        "a primary over the cap",
        entry(1, { primary: "a".repeat(401) }),
        SYNTHESIS_FAILURE_REASONS.tooLong,
      ],
      [
        "commentary over the cap",
        entry(1, { commentary: "a".repeat(601) }),
        SYNTHESIS_FAILURE_REASONS.tooLong,
      ],
      [
        "an alternative over the cap",
        entry(1, { alternatives: ["a".repeat(401)] }),
        SYNTHESIS_FAILURE_REASONS.tooLong,
      ],
      [
        "angle brackets",
        entry(1, { primary: "A <b>tag</b>" }),
        SYNTHESIS_FAILURE_REASONS.markup,
      ],
    ])("fails the reading for %s", async (_name, bad, reason) => {
      const result = await serviceReplying([UNKIND], {
        sequences: [bad],
      }).synthesizeDefinitions({ sequences: [UNKIND], word: "unkind" });

      expect(result.failed).toStrictEqual([{ reason, sequence: 0 }]);
    });

    it("keeps the first entry for a reading and fails only the one that is wrong", async () => {
      const readings = [UNKIND, KINDLY];
      const result = await serviceReplying(readings, {
        sequences: [
          entry(1),
          entry(1, { primary: "Second." }),
          entry(2, { primary: "" }),
        ],
      }).synthesizeDefinitions({ sequences: readings, word: "unkind" });

      expect(result.synthesized.map(({ primary }) => primary)).toStrictEqual([
        "Not gentle or caring.",
      ]);
      expect(result.failed).toStrictEqual([
        { reason: SYNTHESIS_FAILURE_REASONS.empty, sequence: 1 },
      ]);
    });
  });

  describe("alternatives", () => {
    it("keeps at most three distinct ones other than the primary", async () => {
      const result = await serviceReplying([UNKIND], {
        sequences: [
          entry(1, {
            alternatives: [
              "NOT GENTLE OR CARING.",
              "One.",
              "One.",
              "",
              "Two.",
              "Three.",
              "Four.",
            ],
          }),
        ],
      }).synthesizeDefinitions({ sequences: [UNKIND], word: "unkind" });

      expect(result.failed).toStrictEqual([]);
      expect(result.synthesized[0]?.alternatives).toStrictEqual([
        "One.",
        "Two.",
        "Three.",
      ]);
    });
  });

  describe("a model error", () => {
    it("surfaces as a typed error that keeps the cause", async () => {
      const quota = new DailyQuotaExhaustedError(1000);
      const model = createMock<Model>();

      model.generateStructured.mockRejectedValue(quota);

      const error: unknown = await new SynthesizeDefinitionsService(model)
        .synthesizeDefinitions({ sequences: [UNKIND], word: "unkind" })
        .catch((error_: unknown) => error_);

      expect(error).toBeInstanceOf(SynthesisModelError);
      expect((error as SynthesisModelError).cause).toBe(quota);
    });

    it("wraps a missing captured response too", async () => {
      const service = new SynthesizeDefinitionsService(
        new DeterministicModelService(),
      );

      await expect(
        service.synthesizeDefinitions({ sequences: [UNKIND], word: "unkind" }),
      ).rejects.toBeInstanceOf(SynthesisModelError);
    });
  });

  describe(SynthesizeDefinitionsModule, () => {
    it("exports the service", () => {
      expectModuleExports(
        SynthesizeDefinitionsModule,
        SynthesizeDefinitionsService,
      );
    });
  });
});
