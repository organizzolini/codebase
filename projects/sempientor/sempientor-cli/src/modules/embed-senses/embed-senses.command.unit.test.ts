import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorEmbedSensesService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { EmbedSensesCommand } from "./embed-senses.command";

const SUMMARY = {
  batches: 2,
  dimensions: 4096,
  embedded: 700,
  model: "nvidia/nemotron-3.5-embed-8b:free",
  quotaExhausted: false,
  skipped: 5,
  version: "openrouter-v1",
};

describe(EmbedSensesCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EmbedSensesCommand, {
      mocks: [SempientorEmbedSensesService],
    });

    expect(instance).toBeInstanceOf(EmbedSensesCommand);
  });

  it("parses --limit and --offset as whole numbers from zero", async () => {
    const { instance } = await buildTestingModule(EmbedSensesCommand, {
      mocks: [SempientorEmbedSensesService],
    });

    expect(instance.parseLimit("900")).toBe(900);
    expect(instance.parseOffset("0")).toBe(0);
    expect(() => instance.parseLimit("0")).toThrow("Too small");

    expect(() => instance.parseLimit("-1")).toThrow("Too small");
    expect(() => instance.parseOffset("2.5")).toThrow("expected int");
    expect(() => instance.parseOffset("abc")).toThrow("expected number");
  });

  it("sets logger context", async () => {
    await expectLoggerContext(EmbedSensesCommand, {
      mocks: [SempientorEmbedSensesService],
    });
  });

  it("embeds the senses through the embed-senses service and logs the summary", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await buildTestingModule(
      EmbedSensesCommand,
      { mocks: [SempientorEmbedSensesService] },
    );
    const service = mock(SempientorEmbedSensesService);

    service.embedSenses.mockResolvedValue(SUMMARY);

    await instance.run([], { limit: 900, offset: 50 });

    expect(service.embedSenses).toHaveBeenCalledExactlyOnceWith({
      limit: 900,
      offset: 50,
    });
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Embedded"),
      undefined,
      SUMMARY,
    );
  });

  it("warns instead of failing when the daily quota ended the run", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await buildTestingModule(
      EmbedSensesCommand,
      { mocks: [SempientorEmbedSensesService] },
    );
    const exhausted = { ...SUMMARY, quotaExhausted: true };

    mock(SempientorEmbedSensesService).embedSenses.mockResolvedValue(exhausted);

    await expect(instance.run([], {})).resolves.toBeUndefined();
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("quota"),
      undefined,
      exhausted,
    );
  });
});
