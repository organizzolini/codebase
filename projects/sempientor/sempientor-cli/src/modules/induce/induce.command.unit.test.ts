import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  SempientorDiffAffixSensesService,
  SempientorInduceDefinitionsService,
} from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { InduceCommand } from "./induce.command";

import type { InduceDefinitionsSummary } from "@codebase/sempientor-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [
  SempientorInduceDefinitionsService,
  SempientorDiffAffixSensesService,
];

const DIFF = { affixes: [], agreeing: 0, diverging: 0 };
const INDUCTION: InduceDefinitionsSummary = {
  failures: [],
  finished: true,
  induced: 2,
  model: "test/model",
  morphemes: 1,
  quotaExhausted: false,
  resumed: false,
  skipped: 0,
  version: "v1",
};

/** The command's testing module with its two mocked services. */
interface Built extends BuiltTestingModule<InduceCommand> {
  diff: DeepMocked<SempientorDiffAffixSensesService>;
  induce: DeepMocked<SempientorInduceDefinitionsService>;
}

/** The command built over mocked services that answer with the constants. */
async function build(induction = INDUCTION): Promise<Built> {
  const built = await buildTestingModule(InduceCommand, { mocks: MOCKS });
  const induce = built.mock(SempientorInduceDefinitionsService);
  const diff = built.mock(SempientorDiffAffixSensesService);

  induce.induceDefinitions.mockResolvedValue(induction);
  diff.diffAffixSenses.mockResolvedValue(DIFF);

  return { ...built, diff, induce };
}

describe(InduceCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(InduceCommand, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(InduceCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(InduceCommand, { mocks: MOCKS });
  });

  it("parses its options", async () => {
    const { instance } = await build();

    expect(instance.parseEmbeddingModel("m")).toBe("m");
    expect(instance.parseForce()).toBe(true);
    expect(instance.parseForm("un")).toBe("un");
    expect(instance.parseKind("suffix")).toBe("suffix");
    expect(instance.parseLanguage("fr")).toBe("fr");
    expect(instance.parseLimit("3")).toBe(3);
    expect(instance.parseMaximumSenses("500")).toBe(500);
    expect(() => instance.parseLimit("0")).toThrow("Too small");
  });

  it("rejects a kind that is not an affix kind", async () => {
    const { instance } = await build();

    expect(() => instance.parseKind("root")).toThrow('Unknown kind "root"');
  });

  it("induces and diffs through the two services with the options", async () => {
    expect.hasAssertions();

    const { diff, induce, instance, logger } = await build();

    await instance.run([], {
      embeddingModel: "m",
      force: true,
      form: "un",
      kind: "prefix",
      language: "en",
      limit: 9,
      maximumSenses: 500,
    });

    expect(induce.induceDefinitions).toHaveBeenCalledExactlyOnceWith({
      embeddingModel: "m",
      force: true,
      form: "un",
      kind: "prefix",
      language: "en",
      limit: 9,
      maximumSenses: 500,
    });
    expect(diff.diffAffixSenses).toHaveBeenCalledExactlyOnceWith({
      form: "un",
      kind: "prefix",
      language: "en",
    });
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Defined"),
      undefined,
      INDUCTION,
    );
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Diffed"),
      undefined,
      DIFF,
    );
  });

  it("warns, still diffs and exits cleanly when the daily quota ended the run", async () => {
    expect.hasAssertions();

    const exhausted = { ...INDUCTION, quotaExhausted: true };
    const { diff, instance, logger } = await build(exhausted);

    await expect(instance.run([], {})).resolves.toBeUndefined();
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("quota"),
      undefined,
      exhausted,
    );
    expect(diff.diffAffixSenses).toHaveBeenCalledExactlyOnceWith({
      form: undefined,
      kind: undefined,
      language: undefined,
    });
  });

  it("throws after logging everything when a sense could not be defined", async () => {
    expect.hasAssertions();

    const failing = {
      ...INDUCTION,
      failures: [
        {
          form: "un",
          kind: "prefix",
          morphemeId: "id",
          position: 1,
          reason: "The definition is empty",
        },
      ],
    };
    const { diff, instance, logger } = await build(failing);

    await expect(instance.run([], {})).rejects.toThrow(
      "1 affix senses could not be defined",
    );
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Defined"),
      undefined,
      failing,
    );
    expect(diff.diffAffixSenses).toHaveBeenCalledExactlyOnceWith({
      form: undefined,
      kind: undefined,
      language: undefined,
    });
  });
});
