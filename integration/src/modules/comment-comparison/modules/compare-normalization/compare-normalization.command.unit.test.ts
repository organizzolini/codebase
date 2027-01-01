import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ComparisonDeliveryService } from "@codebase/processes";
import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../../../testing/mocks";

import { CompareNormalizationCommand } from "./compare-normalization.command";
import { CompareNormalizationService } from "./compare-normalization.service";

import type { CompareNormalizationOutcome } from "./compare-normalization.types";

describe(CompareNormalizationCommand, () => {
  const originalExitCode = process.exitCode;
  const compare = vi.fn<CompareNormalizationService["compare"]>();
  const providers = [
    ComparisonDeliveryService,
    { provide: CompareNormalizationService, useValue: { compare } },
  ];

  afterEach(() => {
    process.exitCode = originalExitCode;
    vi.restoreAllMocks();
  });

  /** Runs the command with a file to write, and reads it. */
  const run = async (
    outcome: CompareNormalizationOutcome,
  ): Promise<{ printed: string[]; report: string }> => {
    const output = path.join(
      createTemporaryDirectory("normalization", TEMPORARY_ROOT),
      "comparison.md",
    );
    const printed: string[] = [];
    const { module } = await buildTestingModule(CompareNormalizationCommand, {
      providers,
    });
    const command = await module.resolve(CompareNormalizationCommand);

    vi.spyOn(console, "info").mockImplementation((line: string) => {
      printed.push(line);
    });
    compare.mockReturnValue(outcome);

    await command.run([], {
      base: command.parseBase("HEAD^1"),
      head: command.parseHead("HEAD"),
      maximumCharacters: command.parseMaximumCharacters("500"),
      output: command.parseOutput(output),
    });

    return { printed, report: fs.readFileSync(output, "utf8") };
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CompareNormalizationCommand, {
      providers,
    });

    expect(instance).toBeInstanceOf(CompareNormalizationCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(CompareNormalizationCommand, { providers });
  });

  it("compares the refs and writes the report", async () => {
    expect.hasAssertions();

    const { printed, report } = await run({
      exitCode: 0,
      lines: [],
      markdown: "## Report",
    });

    expect(compare).toHaveBeenLastCalledWith({
      base: "HEAD^1",
      head: "HEAD",
      maximumCharacters: 500,
    });
    expect(printed).toStrictEqual([]);
    expect(report).toBe("## Report\n");
    expect(process.exitCode).toBe(0);
  });

  it("writes an empty file when nothing changed", async () => {
    expect.hasAssertions();

    const { printed, report } = await run({
      exitCode: 0,
      lines: ["one"],
      markdown: "",
    });

    expect(printed).toStrictEqual(["one"]);
    expect(report).toBe("");
  });

  it("still writes what it found when a check failed", async () => {
    expect.hasAssertions();

    const { printed, report } = await run({
      exitCode: 1,
      lines: ["::warning::failed"],
      markdown: "## Report",
    });

    expect(printed).toStrictEqual(["::warning::failed"]);
    expect(report).toBe("## Report\n");
    expect(process.exitCode).toBe(1);
  });
});
