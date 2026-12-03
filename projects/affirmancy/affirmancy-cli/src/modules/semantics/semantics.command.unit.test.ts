import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  SemanticGraphService,
  ThreadFailedError,
} from "@codebase/affirmancy-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GenerationFailedError } from "../generate-affirmations/generate-affirmations.constants";
import { PreflightService } from "../preflight/preflight.service";
import { SubjectSelectionService } from "../subject-selection/subject-selection.service";

import { SemanticsCommand } from "./semantics.command";

import type { SelectedSubject } from "../subject-selection/subject-selection.types";
import type { SemanticGraphRun } from "@codebase/affirmancy-core";
import type { SubjectType } from "@codebase/affirmancy-db";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = {
  mocks: [PreflightService, SemanticGraphService, SubjectSelectionService],
};

/** A finished semantic thread that used 4321 tokens. */
function resultOf(threadId: string): SemanticGraphRun {
  return {
    document: "the semantic document",
    threadId,
    tokenUsage: { inputTokens: 3000, outputTokens: 1321, totalTokens: 4321 },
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

describe(SemanticsCommand, () => {
  let built: BuiltTestingModule<SemanticsCommand>;
  let command: SemanticsCommand;
  let semantics: DeepMocked<SemanticGraphService>;
  let preflight: DeepMocked<PreflightService>;
  let selection: DeepMocked<SubjectSelectionService>;
  const mercury = subjectOf("astrology-planet", "Mercury", "mercury");
  const venus = subjectOf("astrology-planet", "Venus", "venus");
  const fehu = subjectOf("rune", "Fehu", "fehu");

  beforeAll(async () => {
    built = await buildTestingModule(SemanticsCommand, moduleOptions);
    command = built.instance;
    semantics = built.mock(SemanticGraphService);
    preflight = built.mock(PreflightService);
    selection = built.mock(SubjectSelectionService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    semantics.run.mockReset();
    preflight.requireInferenceSettings.mockReset();
    preflight.requireSearxng.mockReset();
    selection.select.mockReset();
    preflight.requireSearxng.mockResolvedValue(undefined);
    selection.select.mockResolvedValue([mercury, venus]);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SemanticsCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(SemanticsCommand);
  });

  describe("options", () => {
    it("collects --type values, repeated or comma separated", () => {
      expect(command.parseType("rune,chakra", ["tarot-card"])).toStrictEqual([
        "tarot-card",
        "rune",
        "chakra",
      ]);
    });

    it("collects --subject values, repeated or comma separated", () => {
      expect(command.parseSubject("venus,metal/mercury")).toStrictEqual([
        "venus",
        "metal/mercury",
      ]);
    });
  });

  describe("run", () => {
    it("selects, checks the model settings and SearxNG once, then writes each subject's semantic document in turn", async () => {
      expect.hasAssertions();

      semantics.run.mockResolvedValue(resultOf("thread"));

      await command.run([], {
        subject: ["fehu"],
        type: ["astrology-planet"],
      });

      expect(selection.select).toHaveBeenCalledWith({
        subjectSlugs: ["fehu"],
        typeNames: ["astrology-planet"],
      });
      expect(selection.select).toHaveBeenCalledBefore(
        preflight.requireInferenceSettings,
      );
      expect(preflight.requireInferenceSettings).toHaveBeenCalledBefore(
        preflight.requireSearxng,
      );
      expect(preflight.requireSearxng).toHaveBeenCalledBefore(semantics.run);
      expect(preflight.requireSearxng).toHaveBeenCalledExactlyOnceWith();
      expect(semantics.run).toHaveBeenCalledTimes(2);
      expect(semantics.run).toHaveBeenNthCalledWith(1, mercury);
      expect(semantics.run).toHaveBeenNthCalledWith(2, venus);
    });

    it("reports each subject's thread and the tokens it used", async () => {
      expect.hasAssertions();

      semantics.run.mockResolvedValueOnce(resultOf("thread-1"));
      semantics.run.mockResolvedValueOnce(resultOf("thread-2"));

      await command.run([], { subject: ["mercury", "venus"] });

      expect(built.logger.info).toHaveBeenCalledWith(
        "✅ Wrote semantic document for Astrology Planet / Mercury (astrology-planet/mercury): thread thread-1, 4321 tokens (3000 input, 1321 output)",
        undefined,
        {
          subject: "astrology-planet/mercury",
          threadId: "thread-1",
          totalTokens: 4321,
        },
      );
      expect(built.logger.info).toHaveBeenCalledWith(
        expect.stringContaining("thread thread-2, 4321 tokens"),
        undefined,
        expect.objectContaining({ threadId: "thread-2" }),
      );
    });

    it("finishes the remaining subjects after a failure, then fails once, naming each", async () => {
      expect.hasAssertions();

      selection.select.mockResolvedValue([mercury, fehu, venus]);
      semantics.run
        .mockRejectedValueOnce(
          new ThreadFailedError("thread-1", new Error("model said no")),
        )
        .mockResolvedValueOnce(resultOf("thread-2"))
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

      expect(semantics.run).toHaveBeenCalledTimes(3);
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

    it("runs nothing when the selection is refused", async () => {
      expect.hasAssertions();

      selection.select.mockRejectedValue(new Error('Unknown subject "x"'));

      await expect(command.run([], { subject: ["x"] })).rejects.toThrow(
        'Unknown subject "x"',
      );

      expect(preflight.requireInferenceSettings).not.toHaveBeenCalled();
      expect(preflight.requireSearxng).not.toHaveBeenCalled();
      expect(semantics.run).not.toHaveBeenCalled();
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
      expect(semantics.run).not.toHaveBeenCalled();
    });

    it("runs nothing when SearxNG is down", async () => {
      expect.hasAssertions();

      preflight.requireSearxng.mockRejectedValue(
        new Error("Start it with: nx run infrastructure:searxng:up"),
      );

      await expect(command.run([], { subject: ["venus"] })).rejects.toThrow(
        "nx run infrastructure:searxng:up",
      );

      expect(semantics.run).not.toHaveBeenCalled();
    });
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(SemanticsCommand, moduleOptions);
  });
});
