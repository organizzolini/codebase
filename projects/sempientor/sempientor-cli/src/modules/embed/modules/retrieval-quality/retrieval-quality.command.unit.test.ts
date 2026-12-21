import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorRetrievalQualityService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RetrievalQualityCommand } from "./retrieval-quality.command";

const METRICS = { mrr: 0.818, recallAtOne: 0.742, recallAtTen: 0.948 };
const REPORT = {
  exact: METRICS,
  funnel: METRICS,
  gate: { failures: [], passed: true },
  model: "nvidia/nemotron-3.5-embed-8b:free",
  queries: 442,
  senses: 7000,
  version: "openrouter-v1",
};

describe(RetrievalQualityCommand, () => {
  /** The command with the service mocked. */
  async function build(): ReturnType<
    typeof buildTestingModule<RetrievalQualityCommand>
  > {
    return buildTestingModule(RetrievalQualityCommand, {
      mocks: [SempientorRetrievalQualityService],
    });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RetrievalQualityCommand, {
      mocks: [SempientorRetrievalQualityService],
    });

    expect(instance).toBeInstanceOf(RetrievalQualityCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(RetrievalQualityCommand, {
      mocks: [SempientorRetrievalQualityService],
    });
  });

  it("returns the lexicon and sample options unchanged", async () => {
    const { instance } = await build();

    expect(instance.parseLexicon("lexicon.jsonl")).toBe("lexicon.jsonl");
    expect(instance.parseSample("sample.json")).toBe("sample.json");
  });

  it("runs a frozen sample through the service and logs the report", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await build();
    const service = mock(SempientorRetrievalQualityService);

    service.evaluateFile.mockResolvedValue(REPORT);

    await instance.run([], { sample: "sample.json" });

    expect(service.evaluateFile).toHaveBeenCalledExactlyOnceWith("sample.json");
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("retrieval quality"),
      undefined,
      REPORT,
    );
  });

  it("derives the sample from a lexicon when given one", async () => {
    expect.hasAssertions();

    const { instance, mock } = await build();
    const service = mock(SempientorRetrievalQualityService);

    service.evaluateLexicon.mockResolvedValue(REPORT);

    await instance.run([], { lexicon: "lexicon.jsonl" });

    expect(service.evaluateLexicon).toHaveBeenCalledExactlyOnceWith(
      "lexicon.jsonl",
    );
  });

  it("fails with the gate's reasons when the gate fails", async () => {
    expect.hasAssertions();

    const { instance, mock } = await build();
    const failing = {
      ...REPORT,
      gate: { failures: ["Exact MRR 0.700 is below 0.78."], passed: false },
    };

    mock(SempientorRetrievalQualityService).evaluateFile.mockResolvedValue(
      failing,
    );

    await expect(instance.run([], { sample: "sample.json" })).rejects.toThrow(
      "Exact MRR 0.700 is below 0.78.",
    );
  });

  it("refuses both or neither of the sample and lexicon", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    await expect(instance.run([], {})).rejects.toThrow("exactly one");
    await expect(
      instance.run([], { lexicon: "a", sample: "b" }),
    ).rejects.toThrow("exactly one");
  });
});
