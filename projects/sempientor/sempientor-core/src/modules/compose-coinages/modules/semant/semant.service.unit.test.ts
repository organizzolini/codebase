import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import {
  DailyQuotaExhaustedError,
  GraphRunsService,
} from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ModelFailuresService } from "../../../model/modules/model-failures/model-failures.service";
import { EscapeMarkdownService } from "../render-dictionary/modules/escape-markdown/escape-markdown.service";

import { MorphemizeWordService } from "./modules/morphemize-word/morphemize-word.service";
import { SelectReadingsService } from "./modules/select-readings/select-readings.service";
import {
  SynthesisConfigurationError,
  SynthesisModelError,
} from "./modules/synthesize-definitions/synthesize-definitions.constants";
import { SynthesizeDefinitionsService } from "./modules/synthesize-definitions/synthesize-definitions.service";
import {
  SEMANT_FAILURE_REASONS,
  SEMANT_NOTES,
  SemantConfigurationError,
  SemantInputError,
  SemantModelError,
} from "./semant.constants";
import { SemantService } from "./semant.service";

import type {
  MorphemeSequence,
  MorphemizedWord,
  WordSense,
} from "./modules/morphemize-word/morphemize-word.types";
import type { SynthesizedDefinitions } from "./modules/synthesize-definitions/synthesize-definitions.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const PROVIDERS = [
  EscapeMarkdownService,
  ModelFailuresService,
  SelectReadingsService,
];

const MOCKS = [
  GraphRunsService,
  MorphemizeWordService,
  SynthesizeDefinitionsService,
];

const HAPPY_SENSE: WordSense = {
  etymologyNumber: 0,
  examples: ["She was happy."],
  gloss: "Feeling pleasure.",
  partOfSpeech: "adj",
  position: 0,
  senseId: "s-happy",
  source: "lexicon",
  wordId: "w-happy",
};

const UNHAPPY_SEQUENCE: MorphemeSequence = {
  affixUsage: 1,
  morphemes: [
    {
      form: "un",
      kind: "prefix",
      morphemeId: "m-un",
      senses: [
        {
          definition: "not",
          members: 3,
          position: 0,
          senseId: "s-un",
          source: "induced",
        },
      ],
    },
    { form: "happy", kind: "root", morphemeId: null, senses: [HAPPY_SENSE] },
  ],
  stated: true,
};

const SECOND_SEQUENCE: MorphemeSequence = {
  affixUsage: 0,
  morphemes: [{ form: "unhappy", kind: "root", morphemeId: null, senses: [] }],
  stated: false,
};

/** The morphemizer's answer for `unhappy`, which the dictionary lacks. */
const UNHAPPY: MorphemizedWord = {
  attested: false,
  attestedSenses: [],
  language: "en",
  sequences: [UNHAPPY_SEQUENCE, SECOND_SEQUENCE],
  sequencesFound: 3,
  truncated: true,
  word: "unhappy",
};

/** Its answer for the attested `happy`. */
const HAPPY: MorphemizedWord = {
  attested: true,
  attestedSenses: [HAPPY_SENSE],
  language: "en",
  sequences: [
    {
      affixUsage: 0,
      morphemes: [
        {
          form: "happy",
          kind: "root",
          morphemeId: null,
          senses: [HAPPY_SENSE],
        },
      ],
      stated: false,
    },
  ],
  sequencesFound: 1,
  truncated: false,
  word: "happy",
};

const UNREADABLE: MorphemizedWord = {
  attested: false,
  attestedSenses: [],
  language: "en",
  sequences: [],
  sequencesFound: 0,
  truncated: false,
  word: "zzz",
};

const SYNTHESIS = {
  alternatives: ["Sad."],
  commentary: "Un reverses happy.",
  partOfSpeech: "adj",
  primary: "Not happy.",
};

const DEFINITIONS: SynthesizedDefinitions = {
  failed: [{ reason: "The reading did not fit", sequence: 1 }],
  model: "model",
  outcome: "synthesized",
  requests: 1,
  synthesized: [{ ...SYNTHESIS, sequence: 0 }],
  version: "version",
  word: "unhappy",
};

/** The service over a mocked morphemizer, which answers with the given word. */
interface Built extends BuiltTestingModule<SemantService> {
  graphRuns: DeepMocked<GraphRunsService>;
  morphemizer: DeepMocked<MorphemizeWordService>;
  synthesizer: DeepMocked<SynthesizeDefinitionsService>;
}

/** The service built over the mocks, the morphemizer answering `morphemized`. */
async function build(morphemized: MorphemizedWord): Promise<Built> {
  const built = await buildTestingModule(SemantService, {
    mocks: MOCKS,
    providers: PROVIDERS,
  });
  const graphRuns = built.mock(GraphRunsService);
  const morphemizer = built.mock(MorphemizeWordService);
  const synthesizer = built.mock(SynthesizeDefinitionsService);

  morphemizer.morphemizeWord.mockResolvedValue(morphemized);
  synthesizer.synthesizeDefinitions.mockResolvedValue(DEFINITIONS);

  return { ...built, graphRuns, morphemizer, synthesizer };
}

describe(SemantService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SemantService, {
      mocks: MOCKS,
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(SemantService);
  });

  describe("recording", () => {
    it("records each answer once, keyed by the request as parsed", async () => {
      expect.hasAssertions();

      const { graphRuns, instance } = await build(HAPPY);
      const result = await instance.semant({ limit: 2, word: " Happy " });

      expect(graphRuns.recordOnce).toHaveBeenCalledExactlyOnceWith(
        {
          arguments: {
            includeDictionary: true,
            language: "en",
            limit: 2,
            offset: 0,
            word: "happy",
          },
          command: "semant",
        },
        result,
      );
    });

    it("records nothing for a refused request", async () => {
      expect.hasAssertions();

      const { graphRuns, instance } = await build(HAPPY);

      await expect(instance.semant({ word: "7up" })).rejects.toThrow(
        SemantInputError,
      );
      expect(graphRuns.recordOnce).not.toHaveBeenCalled();
    });
  });

  describe("an attested word with the dictionary included", () => {
    it("answers from the dictionary, lists its readings and calls no model", async () => {
      expect.hasAssertions();

      const { instance, synthesizer } = await build(HAPPY);
      const result = await instance.semant({ word: "happy" });

      expect(synthesizer.synthesizeDefinitions).not.toHaveBeenCalled();
      expect(result).toMatchObject({
        attested: true,
        dictionary: [
          {
            etymologyNumber: 0,
            partOfSpeech: "adj",
            senses: [
              {
                examples: ["She was happy."],
                gloss: "Feeling pleasure.",
                position: 0,
              },
            ],
          },
        ],
        includeDictionary: true,
        model: null,
        requests: 0,
        source: "dictionary",
      });
      expect(result.readings).toHaveLength(1);
      expect(result.readings[0]).toMatchObject({
        failure: null,
        sequence: 1,
        synthesis: null,
      });
    });

    it("includes the dictionary by default and takes the word and limit as the morphemizer does", async () => {
      expect.hasAssertions();

      const { instance, morphemizer } = await build(HAPPY);

      await instance.semant({ language: "de", limit: 4, word: " Happy " });

      expect(morphemizer.morphemizeWord).toHaveBeenCalledExactlyOnceWith({
        language: "de",
        limit: 5,
        word: "happy",
      });
    });
  });

  describe("an attested word with the dictionary excluded", () => {
    it("synthesizes from the readings other than the word itself, and says so", async () => {
      expect.hasAssertions();

      const { instance, synthesizer } = await build({
        ...UNHAPPY,
        attested: true,
        attestedSenses: [HAPPY_SENSE],
      });
      const result = await instance.semant({
        includeDictionary: false,
        word: "unhappy",
      });

      expect(synthesizer.synthesizeDefinitions).toHaveBeenCalledExactlyOnceWith(
        { limit: 3, sequences: [UNHAPPY_SEQUENCE], word: "unhappy" },
      );
      expect(result).toMatchObject({
        attested: true,
        dictionary: null,
        includeDictionary: false,
        note: SEMANT_NOTES.dropped,
        source: "synthesis",
      });
      expect(result.readings).toHaveLength(1);
    });

    it("is none with the reason when the word has no reading but itself", async () => {
      expect.hasAssertions();

      const { instance, synthesizer } = await build(HAPPY);
      const result = await instance.semant({
        includeDictionary: false,
        word: "happy",
      });

      expect(synthesizer.synthesizeDefinitions).not.toHaveBeenCalled();
      expect(result).toMatchObject({
        attested: true,
        note: SEMANT_NOTES.none,
        readings: [],
        source: "none",
      });
    });

    it("asks for one reading more than the limit, so dropping the word's own leaves the limit", async () => {
      expect.hasAssertions();

      const { instance, morphemizer, synthesizer } = await build({
        ...UNHAPPY,
        attested: true,
        attestedSenses: [HAPPY_SENSE],
        sequences: [SECOND_SEQUENCE, UNHAPPY_SEQUENCE],
        sequencesFound: 2,
        truncated: false,
      });
      const result = await instance.semant({
        includeDictionary: false,
        limit: 1,
        word: "unhappy",
      });

      expect(morphemizer.morphemizeWord).toHaveBeenCalledExactlyOnceWith({
        language: "en",
        limit: 2,
        word: "unhappy",
      });
      expect(synthesizer.synthesizeDefinitions).toHaveBeenCalledExactlyOnceWith(
        { limit: 1, sequences: [UNHAPPY_SEQUENCE], word: "unhappy" },
      );
      expect(result).toMatchObject({
        note: SEMANT_NOTES.dropped,
        sequencesFound: 1,
        source: "synthesis",
        truncated: false,
      });
    });

    it("counts what the limit left out without the dropped reading", async () => {
      expect.hasAssertions();

      const { instance } = await build({
        ...UNHAPPY,
        attested: true,
        attestedSenses: [HAPPY_SENSE],
        sequences: [SECOND_SEQUENCE, UNHAPPY_SEQUENCE, UNHAPPY_SEQUENCE],
        sequencesFound: 5,
        truncated: true,
      });
      const result = await instance.semant({
        includeDictionary: false,
        limit: 1,
        word: "unhappy",
      });

      expect(result.readings).toHaveLength(1);
      expect(result).toMatchObject({ sequencesFound: 4, truncated: true });
    });

    it("treats an attested word with no gloss as forced, dropping its own reading and saying so", async () => {
      expect.hasAssertions();

      const { instance, synthesizer } = await build({
        ...HAPPY,
        attestedSenses: [],
      });
      const result = await instance.semant({ word: "happy" });

      expect(synthesizer.synthesizeDefinitions).not.toHaveBeenCalled();
      expect(result).toMatchObject({
        note: SEMANT_NOTES.none,
        readings: [],
        source: "none",
      });
    });
  });

  describe("a word the dictionary lacks", () => {
    it("synthesizes, numbering readings from 1 and carrying the failure of one", async () => {
      expect.hasAssertions();

      const { instance } = await build(UNHAPPY);
      const result = await instance.semant({ limit: 2, word: "unhappy" });

      expect(result).toMatchObject({
        attested: false,
        dictionary: null,
        model: "model",
        quotaExhausted: false,
        requests: 1,
        sequencesFound: 3,
        source: "synthesis",
        truncated: true,
        version: "version",
        word: "unhappy",
      });
      expect(result.readings).toMatchObject([
        { failure: null, sequence: 1, stated: true, synthesis: SYNTHESIS },
        {
          failure: "The reading did not fit",
          sequence: 2,
          stated: false,
          synthesis: null,
        },
      ]);
    });

    it("says a reading the synthesizer left out was left out", async () => {
      expect.hasAssertions();

      const { instance, synthesizer } = await build(UNHAPPY);

      synthesizer.synthesizeDefinitions.mockResolvedValue({
        ...DEFINITIONS,
        failed: [],
        synthesized: [],
      });

      const result = await instance.semant({ word: "unhappy" });

      expect(result.readings.map(({ failure }) => failure)).toStrictEqual([
        "The synthesizer returned nothing for the reading",
        "The synthesizer returned nothing for the reading",
      ]);
    });
  });

  describe("a word with no reading", () => {
    it("is none, with no readings and no model call", async () => {
      expect.hasAssertions();

      const { instance, synthesizer } = await build(UNREADABLE);
      const result = await instance.semant({ word: "zzz" });

      expect(synthesizer.synthesizeDefinitions).not.toHaveBeenCalled();
      expect(result).toMatchObject({
        attested: false,
        dictionary: null,
        readings: [],
        source: "none",
      });
    });
  });

  describe("a model error", () => {
    it("is a spent quota in the result, so the readings are still listed", async () => {
      expect.hasAssertions();

      const { instance, synthesizer } = await build(UNHAPPY);

      synthesizer.synthesizeDefinitions.mockRejectedValue(
        new SynthesisModelError(new DailyQuotaExhaustedError(1000)),
      );

      const result = await instance.semant({ word: "unhappy" });

      expect(result).toMatchObject({
        model: null,
        quotaExhausted: true,
        requests: 0,
        source: "synthesis",
        version: null,
      });
      expect(result.readings.map(({ failure }) => failure)).toStrictEqual([
        SEMANT_FAILURE_REASONS.quota,
        SEMANT_FAILURE_REASONS.quota,
      ]);
    });

    it("is a configuration error when the API key variable is missing", async () => {
      expect.hasAssertions();

      const cause = new TypeError(
        'Configuration key "OPENROUTER_API_KEY" does not exist',
      );
      const { instance, synthesizer } = await build(UNHAPPY);

      synthesizer.synthesizeDefinitions.mockRejectedValue(
        new SynthesisModelError(cause),
      );

      const error: unknown = await instance
        .semant({ word: "unhappy" })
        .catch((error_: unknown) => error_);

      expect(error).toBeInstanceOf(SemantConfigurationError);
      expect((error as Error).message).toContain("OPENROUTER_API_KEY");
      expect((error as Error).cause).toBe(cause);
    });

    it("lets a ZodError that is not a missing model variable through unlabelled", async () => {
      expect.hasAssertions();

      const cause = new ZodError([]);
      const { instance, synthesizer } = await build(UNHAPPY);

      synthesizer.synthesizeDefinitions.mockRejectedValue(cause);

      await expect(instance.semant({ word: "unhappy" })).rejects.toBe(cause);
    });

    it("is a configuration error when the synthesizer cannot read the model variable", async () => {
      expect.hasAssertions();

      const cause = new ZodError([]);
      const { instance, synthesizer } = await build(UNHAPPY);

      synthesizer.synthesizeDefinitions.mockRejectedValue(
        new SynthesisConfigurationError(cause),
      );

      const error: unknown = await instance
        .semant({ word: "unhappy" })
        .catch((error_: unknown) => error_);

      expect(error).toBeInstanceOf(SemantConfigurationError);
      expect((error as Error).cause).toBe(cause);
    });

    it("is a typed model error naming the cause otherwise", async () => {
      expect.hasAssertions();

      const cause = new Error("503 from the provider");
      const { instance, synthesizer } = await build(UNHAPPY);

      synthesizer.synthesizeDefinitions.mockRejectedValue(
        new SynthesisModelError(cause),
      );

      const error: unknown = await instance
        .semant({ word: "unhappy" })
        .catch((error_: unknown) => error_);

      expect(error).toBeInstanceOf(SemantModelError);
      expect((error as Error).message).toContain("503 from the provider");
      expect((error as Error).cause).toBe(cause);
    });

    it("names a cause that is not an error", async () => {
      expect.hasAssertions();

      const { instance, synthesizer } = await build(UNHAPPY);

      synthesizer.synthesizeDefinitions.mockRejectedValue(
        new SynthesisModelError("odd"),
      );

      await expect(instance.semant({ word: "unhappy" })).rejects.toThrow(
        "The model could not infer a definition: odd",
      );
    });

    it("lets any other error through", async () => {
      expect.hasAssertions();

      const { instance, synthesizer } = await build(UNHAPPY);

      synthesizer.synthesizeDefinitions.mockRejectedValue(new Error("boom"));

      await expect(instance.semant({ word: "unhappy" })).rejects.toThrow(
        "boom",
      );
    });
  });

  describe("bad input", () => {
    it.each([
      [{ word: "" }],
      [{ word: "7up" }],
      [{ limit: 0, word: "happy" }],
      [{ limit: 11, word: "happy" }],
      [{ limit: 1.5, word: "happy" }],
      [{ extra: true, word: "happy" }],
    ])("is a readable input error before anything is read", async (input) => {
      expect.hasAssertions();

      const { instance, morphemizer } = await build(HAPPY);
      const error: unknown = await instance
        .semant(input as never)
        .catch((error_: unknown) => error_);

      expect(error).toBeInstanceOf(SemantInputError);
      expect((error as Error).message).toMatch(/^Cannot read the request: /u);
      expect(morphemizer.morphemizeWord).not.toHaveBeenCalled();
    });
  });
});
