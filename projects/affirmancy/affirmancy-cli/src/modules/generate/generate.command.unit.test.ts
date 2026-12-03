import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  AffirmationGraphService,
  ThreadFailedError,
} from "@codebase/affirmancy-core";
import { Subject, SubjectCategory } from "@codebase/affirmancy-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PreflightService } from "../preflight/preflight.service";
import { SubjectSelectionService } from "../subject-selection/subject-selection.service";

import { GenerateCommand } from "./generate.command";
import { GenerationFailedError } from "./generate.constants";

import type { AffirmationGraphRun } from "@codebase/affirmancy-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = {
  mocks: [AffirmationGraphService, PreflightService, SubjectSelectionService],
};

/** A finished thread over two combinations that kept 4 and 3 affirmations; the first `exhausted` of them used every attempt. */
function resultOf(threadId: string, exhausted: number): AffirmationGraphRun {
  return {
    outcomes: [4, 3].map((keptCount, index) => ({
      attempts: index < exhausted ? 6 : 1,
      combinationId: `combination-${index}`,
      exhausted: index < exhausted,
      keptCount,
      rejectedCount: 0,
    })),
    threadId,
    tokenUsage: { inputTokens: 3000, outputTokens: 1321, totalTokens: 4321 },
    validationFailures: [],
  };
}

/** A subject of the category, as the selection returns it. */
function subjectOf(categoryName: string, name: string, slug: string): Subject {
  return Object.assign(new Subject(), {
    category: Object.assign(new SubjectCategory(), {
      name: categoryName,
      slug: categoryName.toLowerCase().replaceAll(" ", "-"),
    }),
    id: `id-${slug}`,
    name,
    slug,
  });
}

describe(GenerateCommand, () => {
  let built: BuiltTestingModule<GenerateCommand>;
  let command: GenerateCommand;
  let graph: DeepMocked<AffirmationGraphService>;
  let preflight: DeepMocked<PreflightService>;
  let selection: DeepMocked<SubjectSelectionService>;
  const mercury = subjectOf("Astrology Planet", "Mercury", "mercury");
  const venus = subjectOf("Astrology Planet", "Venus", "venus");
  const fehu = subjectOf("Rune", "Fehu", "fehu");

  beforeAll(async () => {
    built = await buildTestingModule(GenerateCommand, moduleOptions);
    command = built.instance;
    graph = built.mock(AffirmationGraphService);
    preflight = built.mock(PreflightService);
    selection = built.mock(SubjectSelectionService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    graph.run.mockReset();
    preflight.requireInferenceSettings.mockReset();
    preflight.requireSearxng.mockReset();
    selection.select.mockReset();
    preflight.requireSearxng.mockResolvedValue(undefined);
    selection.select.mockResolvedValue([mercury, venus]);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      GenerateCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(GenerateCommand);
  });

  describe("options", () => {
    it("collects --category values, repeated or comma separated", () => {
      expect(
        command.parseCategory("rune,chakra", ["tarot-card"]),
      ).toStrictEqual(["tarot-card", "rune", "chakra"]);
    });

    it("collects --subject values, repeated or comma separated", () => {
      expect(command.parseSubject("venus,metal/mercury")).toStrictEqual([
        "venus",
        "metal/mercury",
      ]);
    });

    it("collects --combination values, repeated or comma separated", () => {
      expect(command.parseCombination("a", ["b"])).toStrictEqual(["b", "a"]);
    });
  });

  describe("run", () => {
    it("selects, checks the model settings and SearxNG once, then generates for each subject in turn", async () => {
      expect.hasAssertions();

      graph.run.mockResolvedValue(resultOf("thread", 0));

      await command.run([], {
        category: ["astrology-planet"],
        combination: ["one"],
        subject: ["fehu"],
      });

      expect(selection.select).toHaveBeenCalledWith({
        categorySlugs: ["astrology-planet"],
        subjectSlugs: ["fehu"],
      });

      expect(selection.select).toHaveBeenCalledBefore(
        preflight.requireInferenceSettings,
      );
      expect(preflight.requireInferenceSettings).toHaveBeenCalledBefore(
        preflight.requireSearxng,
      );
      expect(preflight.requireSearxng).toHaveBeenCalledBefore(graph.run);
      expect(preflight.requireSearxng).toHaveBeenCalledExactlyOnceWith();
      expect(graph.run).toHaveBeenCalledTimes(2);
      expect(graph.run).toHaveBeenNthCalledWith(2, "id-venus", {
        combinationIds: ["one"],
      });
      expect(graph.run).toHaveBeenNthCalledWith(1, "id-mercury", {
        combinationIds: ["one"],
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
          exhaustedCombinations: 0,
          keptAffirmations: 7,
          subject: "astrology-planet/mercury",
          threadId: "thread-1",
          totalTokens: 4321,
        },
      );
      expect(built.logger.info).toHaveBeenCalledWith(
        "✅ Generated Astrology Planet / Venus (astrology-planet/venus): thread thread-2, 7 affirmations kept, 1 combination exhausted, 4321 tokens (3000 input, 1321 output)",
        undefined,
        expect.objectContaining({ exhaustedCombinations: 1 }),
      );
    });

    it("counts several exhausted combinations in the plural", async () => {
      expect.hasAssertions();

      selection.select.mockResolvedValue([mercury]);
      graph.run.mockResolvedValue(resultOf("thread-1", 2));

      await command.run([], { subject: ["mercury"] });

      expect(built.logger.info).toHaveBeenCalledWith(
        expect.stringContaining(", 2 combinations exhausted, "),
        undefined,
        expect.objectContaining({ exhaustedCombinations: 2 }),
      );
    });

    it("finishes the remaining subjects after a failure, then fails once, naming each", async () => {
      expect.hasAssertions();

      selection.select.mockResolvedValue([mercury, fehu, venus]);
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

      selection.select.mockRejectedValue(new Error('Unknown subject "x"'));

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

    it("generates for every combination when none is named", async () => {
      expect.hasAssertions();

      selection.select.mockResolvedValue([mercury]);
      graph.run.mockResolvedValue(resultOf("thread-1", 0));

      await command.run([], { subject: ["mercury"] });

      expect(graph.run).toHaveBeenCalledWith("id-mercury", {});
    });
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(GenerateCommand, moduleOptions);
  });
});
