import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { GenerationService } from "@codebase/affirmancy-db";
import { INFERENCE_TIER_TEMPERATURES } from "@codebase/inference";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../prompt/prompt.service";
import { NoSourcesError } from "../research/research.constants";
import { ResearchService } from "../research/research.service";

import { ResearchGraphService } from "./research-graph.service";

import type { ResearchSource } from "../research/research.types";
import type { ResearchState } from "./research-graph.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MODEL = "test/model";
const RUN_ID = "run-1";
const SUBJECT = { category: { name: "Tarot Card" }, name: "The Fool" };

const SOURCES: ResearchSource[] = [
  {
    extractor: "readability",
    position: 2,
    text: "The Fool begins the journey.",
    title: "The Fool",
    url: "https://a.test/fool",
  },
  {
    extractor: "readability",
    position: 5,
    text: "Card zero of the Major Arcana.",
    title: "Zero",
    url: "https://b.test/zero",
  },
];

interface Built {
  generation: DeepMocked<GenerationService>;
  prompts: DeepMocked<PromptService>;
  research: DeepMocked<ResearchService>;
  service: ResearchGraphService;
}

const moduleOptions = {
  mocks: [GenerationService, PromptService, ResearchService],
  providers: [
    {
      provide: ConfigService,
      useValue: createMock<ConfigService>({
        getOrThrow: (): string => MODEL,
      }),
    },
  ],
};

async function build(): Promise<Built> {
  const { instance, mock } = await buildTestingModule(
    ResearchGraphService,
    moduleOptions,
  );

  return {
    generation: mock(GenerationService),
    prompts: mock(PromptService),
    research: mock(ResearchService),
    service: instance,
  };
}

function stateOf(): ResearchState {
  return { query: "", runId: RUN_ID, sources: "", subject: SUBJECT };
}

describe(ResearchGraphService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ResearchGraphService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ResearchGraphService);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(ResearchGraphService, moduleOptions);
  });

  describe("searchSources", () => {
    it("searches with the prompt's query and returns the query and the rendered sources", async () => {
      expect.hasAssertions();

      const built = await build();
      built.prompts.searchSourcesQuery.mockReturnValue("the query");
      built.research.gatherSources.mockResolvedValue(SOURCES);
      built.research.renderSources.mockReturnValue("rendered sources");

      const update = await built.service.searchSources(stateOf());

      expect(built.prompts.searchSourcesQuery).toHaveBeenCalledWith(SUBJECT);
      expect(built.research.gatherSources).toHaveBeenCalledWith("the query");
      expect(built.research.renderSources).toHaveBeenCalledWith(SOURCES);
      expect(update).toStrictEqual({
        query: "the query",
        sources: "rendered sources",
      });
    });

    it("stores every source of the run at its result position", async () => {
      expect.hasAssertions();

      const built = await build();
      built.research.gatherSources.mockResolvedValue(SOURCES);

      await built.service.searchSources(stateOf());

      expect(built.generation.addSource.mock.calls).toStrictEqual([
        [RUN_ID, SOURCES[0]],
        [RUN_ID, SOURCES[1]],
      ]);
    });

    it("lets the research's failure through, storing nothing", async () => {
      expect.hasAssertions();

      const built = await build();
      built.research.gatherSources.mockRejectedValue(
        new NoSourcesError("the query"),
      );

      await expect(built.service.searchSources(stateOf())).rejects.toThrow(
        NoSourcesError,
      );
      expect(built.generation.addSource).not.toHaveBeenCalled();
    });
  });

  describe("recordCall", () => {
    it("stores a call with the configured model, the tier's temperature and the token counts", async () => {
      expect.hasAssertions();

      const built = await build();
      built.generation.addCall.mockResolvedValue("call-1");

      await built.service.recordCall({
        runId: RUN_ID,
        stage: "generate_document",
        tier: "generative",
        usage: { inputTokens: 100, outputTokens: 40, totalTokens: 140 },
      });

      expect(built.generation.addCall).toHaveBeenCalledWith(RUN_ID, {
        inputTokens: 100,
        model: MODEL,
        outputTokens: 40,
        stage: "generate_document",
        temperature: INFERENCE_TIER_TEMPERATURES.generative,
        tier: "generative",
        totalTokens: 140,
      });
    });
  });
});
