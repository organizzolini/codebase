import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  AffirmationGraphService,
  PromptService,
  ThreadFailedError,
} from "@codebase/affirmancy-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { InputService } from "../input/input.service";
import { PreflightService } from "../preflight/preflight.service";

import { GenerateAffirmationsCommand } from "./generate-affirmations.command";
import { GenerationFailedError } from "./generate-affirmations.constants";

import type { SelectedSubject } from "../input/input.types";
import type { AffirmationGraphRun } from "@codebase/affirmancy-core";
import type { SubjectType } from "@codebase/affirmancy-db";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = {
  mocks: [AffirmationGraphService, InputService, PreflightService],
  providers: [PromptService],
};

/** A finished thread over two grammars that kept 4 and 3 affirmations; the first `exhausted` of them used every attempt. */
function resultOf(threadId: string, exhausted: number): AffirmationGraphRun {
  return {
    distinctness: { knownRepeats: [], rewrittenCount: 0, rounds: 1 },
    outcomes: [4, 3].map((keptCount, index) => ({
      attempts: index < exhausted ? 6 : 1,
      exhausted: index < exhausted,
      grammarId: `grammar-${index}`,
      keptCount,
      rejectedCount: 0,
    })),
    threadId,
    tokenUsage: { inputTokens: 3000, outputTokens: 1321, totalTokens: 4321 },
    validationFailures: [],
  };
}

/** A subject of the type, as the selection returns it. */
function subjectOf(
  subjectType: SubjectType,
  name: string,
  slug: string,
): SelectedSubject {
  return { name, slug, subjectId: `id-${slug}`, subjectType };
}

describe(GenerateAffirmationsCommand, () => {
  let built: BuiltTestingModule<GenerateAffirmationsCommand>;
  let command: GenerateAffirmationsCommand;
  let graph: DeepMocked<AffirmationGraphService>;
  let preflight: DeepMocked<PreflightService>;
  let input: DeepMocked<InputService>;
  const mercury = subjectOf("astrology-planet", "Mercury", "mercury");
  const venus = subjectOf("astrology-planet", "Venus", "venus");
  const fehu = subjectOf("rune", "Fehu", "fehu");

  beforeAll(async () => {
    built = await buildTestingModule(
      GenerateAffirmationsCommand,
      moduleOptions,
    );
    command = built.instance;
    graph = built.mock(AffirmationGraphService);
    preflight = built.mock(PreflightService);
    input = built.mock(InputService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    graph.run.mockReset();
    preflight.requireInferenceSettings.mockReset();
    preflight.requireSearxng.mockReset();
    input.generateAffirmationsInput.mockReset();
    input.collectValues.mockReset();
    preflight.requireSearxng.mockResolvedValue(undefined);
    input.generateAffirmationsInput.mockResolvedValue({
      subjects: [mercury, venus],
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      GenerateAffirmationsCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(GenerateAffirmationsCommand);
  });

  describe("options", () => {
    it.each([
      ["parseType", "rune,chakra", ["tarot-card"]],
      ["parseSubject", "venus,metal/mercury", undefined],
      ["parseGrammar", "a", ["b"]],
    ] as const)(
      "collects %s values through the input service",
      (method, value, previous) => {
        input.collectValues.mockReturnValue(["collected"]);

        expect(command[method](value, previous)).toStrictEqual(["collected"]);
        expect(input.collectValues).toHaveBeenCalledExactlyOnceWith(
          value,
          previous,
        );
      },
    );
  });

  describe("run", () => {
    it("selects, checks the model settings and SearxNG once, then generates for each subject in turn", async () => {
      expect.hasAssertions();

      graph.run.mockResolvedValue(resultOf("thread", 0));
      input.generateAffirmationsInput.mockResolvedValue({
        grammarIds: ["one"],
        subjects: [mercury, venus],
      });

      await command.run([], {
        grammar: ["one"],
        subject: ["fehu"],
        type: ["astrology-planet"],
      });

      expect(input.generateAffirmationsInput).toHaveBeenCalledWith({
        grammar: ["one"],
        subject: ["fehu"],
        type: ["astrology-planet"],
      });

      expect(input.generateAffirmationsInput).toHaveBeenCalledBefore(
        preflight.requireInferenceSettings,
      );
      expect(preflight.requireInferenceSettings).toHaveBeenCalledBefore(
        preflight.requireSearxng,
      );
      expect(preflight.requireSearxng).toHaveBeenCalledBefore(graph.run);
      expect(preflight.requireSearxng).toHaveBeenCalledExactlyOnceWith();
      expect(graph.run).toHaveBeenCalledTimes(2);
      expect(graph.run).toHaveBeenNthCalledWith(2, venus, {
        grammarIds: ["one"],
      });
      expect(graph.run).toHaveBeenNthCalledWith(1, mercury, {
        grammarIds: ["one"],
      });
    });

    it("reports each subject's thread, affirmations kept and tokens used", async () => {
      expect.hasAssertions();

      graph.run.mockResolvedValueOnce(resultOf("thread-1", 0));
      graph.run.mockResolvedValueOnce(resultOf("thread-2", 1));

      await command.run([], { subject: ["mercury", "venus"] });

      expect(built.logger.info).toHaveBeenCalledWith(
        "✅ Generated Astrology Planet / Mercury (astrology-planet/mercury): thread thread-1, 7 affirmations kept, 4321 tokens (3000 input, 1321 output)",
        undefined,
        {
          exhaustedGrammars: 0,
          keptAffirmations: 7,
          subject: "astrology-planet/mercury",
          threadId: "thread-1",
          totalTokens: 4321,
        },
      );
      expect(built.logger.info).toHaveBeenCalledWith(
        "✅ Generated Astrology Planet / Venus (astrology-planet/venus): thread thread-2, 7 affirmations kept, 1 grammar exhausted, 4321 tokens (3000 input, 1321 output)",
        undefined,
        expect.objectContaining({ exhaustedGrammars: 1 }),
      );
    });

    it("reports the affirmations rewritten for distinctness and the known repeats in the summary", async () => {
      expect.hasAssertions();

      graph.run.mockResolvedValue({
        ...resultOf("thread-1", 0),
        distinctness: {
          knownRepeats: [{ texts: ["I am steady", "I am steady"] }],
          rewrittenCount: 2,
          rounds: 3,
        },
      });

      await command.run([], { subject: ["mercury"] });

      expect(built.logger.info).toHaveBeenCalledWith(
        "✅ Generated Astrology Planet / Mercury (astrology-planet/mercury): thread thread-1, 7 affirmations kept, 2 rewritten for distinctness, 1 known repeat, 4321 tokens (3000 input, 1321 output)",
        undefined,
        expect.objectContaining({ threadId: "thread-1" }),
      );
    });

    it("prints each known repeat group on one row, its affirmations joined, below the summary", async () => {
      expect.hasAssertions();

      input.generateAffirmationsInput.mockResolvedValue({
        subjects: [mercury],
      });
      graph.run.mockResolvedValue({
        ...resultOf("thread-1", 0),
        distinctness: {
          knownRepeats: [
            { texts: ["I am steady", "I am steady"] },
            { texts: ["I begin anew", "I begin anew"] },
          ],
          rewrittenCount: 0,
          rounds: 4,
        },
      });

      await command.run([], { subject: ["mercury"] });

      const printed = built.logger.info.mock.calls.map(([message]) => message);
      const summaryIndex = printed.findIndex(
        (message) => typeof message === "string" && message.startsWith("✅"),
      );

      expect(printed.slice(summaryIndex + 1)).toStrictEqual([
        '🔁 Stayed as written: "I am steady" / "I am steady"',
        '🔁 Stayed as written: "I begin anew" / "I begin anew"',
      ]);
    });

    it("prints nothing extra when there are no known repeats", async () => {
      expect.hasAssertions();

      input.generateAffirmationsInput.mockResolvedValue({
        subjects: [mercury],
      });
      graph.run.mockResolvedValue(resultOf("thread-1", 0));

      await command.run([], { subject: ["mercury"] });

      expect(built.logger.info).toHaveBeenCalledTimes(2);
      expect(built.logger.info).toHaveBeenLastCalledWith(
        expect.stringMatching(
          /^✅ Generated .*thread thread-1, 7 affirmations kept, 4321 tokens/,
        ),
        undefined,
        expect.any(Object),
      );
    });

    it("counts several exhausted grammars in the plural", async () => {
      expect.hasAssertions();

      input.generateAffirmationsInput.mockResolvedValue({
        subjects: [mercury],
      });
      graph.run.mockResolvedValue(resultOf("thread-1", 2));

      await command.run([], { subject: ["mercury"] });

      expect(built.logger.info).toHaveBeenCalledWith(
        expect.stringContaining(", 2 grammars exhausted, "),
        undefined,
        expect.objectContaining({ exhaustedGrammars: 2 }),
      );
    });

    it("finishes the remaining subjects after a failure, then fails once, naming each", async () => {
      expect.hasAssertions();

      input.generateAffirmationsInput.mockResolvedValue({
        subjects: [mercury, fehu, venus],
      });
      graph.run
        .mockRejectedValueOnce(
          new ThreadFailedError("thread-1", new Error("model said no")),
        )
        .mockResolvedValueOnce(resultOf("thread-2", 0))
        .mockRejectedValueOnce("plain failure");

      await expect(
        command.run([], { subject: ["mercury", "fehu", "venus"] }),
      ).rejects.toThrow(
        new GenerationFailedError(
          [
            { subject: "astrology-planet/mercury", threadId: "thread-1" },
            { subject: "astrology-planet/venus" },
          ],
          3,
        ),
      );

      expect(graph.run).toHaveBeenCalledTimes(3);
      expect(built.logger.error).toHaveBeenCalledWith(
        "❌ Failed Astrology Planet / Mercury (astrology-planet/mercury): model said no",
        undefined,
        { threadId: "thread-1" },
      );
      expect(built.logger.error).toHaveBeenCalledWith(
        "❌ Failed Astrology Planet / Venus (astrology-planet/venus): plain failure",
        undefined,
        undefined,
      );
    });

    it("names where to read each failed thread in the error message", () => {
      expect(
        new GenerationFailedError(
          [
            { subject: "rune/fehu", threadId: "thread-1" },
            { subject: "rune/uruz" },
          ],
          2,
        ).message,
      ).toBe(
        'Generation failed for 2 of 2 subjects: rune/fehu (see: thread thread-1), rune/uruz. Each failed thread is saved with its failure; read it with "thread <thread id>".',
      );
    });

    it("runs nothing when the selection is refused", async () => {
      expect.hasAssertions();

      input.generateAffirmationsInput.mockRejectedValue(
        new Error('Unknown subject "x"'),
      );

      await expect(command.run([], { subject: ["x"] })).rejects.toThrow(
        'Unknown subject "x"',
      );

      expect(preflight.requireInferenceSettings).not.toHaveBeenCalled();
      expect(preflight.requireSearxng).not.toHaveBeenCalled();
      expect(graph.run).not.toHaveBeenCalled();
    });

    it("runs nothing when the model settings are missing", async () => {
      expect.hasAssertions();

      preflight.requireInferenceSettings.mockImplementation(() => {
        throw new Error("OPENROUTER_API_KEY is not set.");
      });

      await expect(command.run([], { subject: ["venus"] })).rejects.toThrow(
        "OPENROUTER_API_KEY is not set.",
      );

      expect(preflight.requireSearxng).not.toHaveBeenCalled();
      expect(graph.run).not.toHaveBeenCalled();
    });

    it("runs nothing when SearxNG is down", async () => {
      expect.hasAssertions();

      preflight.requireSearxng.mockRejectedValue(
        new Error("Start it with: nx run infrastructure:searxng:up"),
      );

      await expect(command.run([], { subject: ["venus"] })).rejects.toThrow(
        "nx run infrastructure:searxng:up",
      );

      expect(graph.run).not.toHaveBeenCalled();
    });

    it("generates for every grammar when none is named", async () => {
      expect.hasAssertions();

      input.generateAffirmationsInput.mockResolvedValue({
        subjects: [mercury],
      });
      graph.run.mockResolvedValue(resultOf("thread-1", 0));

      await command.run([], { subject: ["mercury"] });

      expect(graph.run).toHaveBeenCalledWith(mercury, {});
    });
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(GenerateAffirmationsCommand, moduleOptions);
  });

  describe("describeFailedSubject", () => {
    it("names the subject as type and slug", () => {
      const subject = {
        name: "Queen of Cups",
        slug: "queen-of-cups",
        subjectType: "tarot-card",
      } as unknown as SelectedSubject;

      expect(
        command.describeFailedSubject(subject, new Error("boom")),
      ).toStrictEqual({
        subject: "tarot-card/queen-of-cups",
      });
    });
  });

  describe("describeResultCounts", () => {
    const none = {
      exhaustedGrammars: 0,
      keptAffirmations: 3,
      knownRepeatCount: 0,
      rewrittenCount: 0,
    };

    it("says one known repeat in the singular and several in the plural", () => {
      expect(
        command.describeResultCounts({ ...none, knownRepeatCount: 1 }),
      ).toBe(", 1 known repeat");
      expect(
        command.describeResultCounts({ ...none, knownRepeatCount: 2 }),
      ).toBe(", 2 known repeats");
    });
  });

  describe("summarizeResult", () => {
    it("counts rewritten affirmations and known repeats", () => {
      const result = {
        distinctness: {
          knownRepeats: [
            { texts: ["I am steady", "I am steady"] },
            { texts: ["I begin anew", "I begin anew", "I begin anew"] },
          ],
          rewrittenCount: 3,
          rounds: 4,
        },
        outcomes: [
          {
            attempts: 1,
            exhausted: false,
            grammarId: "grammar-1",
            keptCount: 3,
            rejectedCount: 0,
          },
        ],
        threadId: "thread-1",
        tokenUsage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
        validationFailures: [],
      } satisfies AffirmationGraphRun;

      expect(command.summarizeResult(result)).toStrictEqual({
        exhaustedGrammars: 0,
        keptAffirmations: 3,
        knownRepeatCount: 2,
        rewrittenCount: 3,
      });
    });
  });
});
