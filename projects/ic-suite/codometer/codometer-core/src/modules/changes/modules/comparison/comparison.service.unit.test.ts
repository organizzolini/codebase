import path from "node:path";

import { ConfigurationModule } from "@codometer/input";
import { beforeAll, describe, expect, it } from "vitest";

import { useTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonService } from "./comparison.service";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What the ComparisonService is built with. */
const DEPENDENCIES = {
  imports: [ConfigurationModule],
} satisfies TestingModuleOptions;

describe(ComparisonService, () => {
  let service: ComparisonService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      ComparisonService,
      DEPENDENCIES,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ComparisonService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(ComparisonService);
  });

  it("leaves the base and head to the comparison when neither is given", () => {
    expect(
      service.readArguments({ config: "codometer.config.ts" }),
    ).toStrictEqual({
      base: undefined,
      baselineDirectory: undefined,
      configurationPath: path.resolve("codometer.config.ts"),
      head: undefined,
      workingDirectory: process.cwd(),
    });
  });

  it("reads every flag, the configuration from where the command runs", () => {
    expect(
      service.readArguments({
        base: "main",
        baseline: ".baseline",
        config: "codometer.config.ts",
        directory: "/elsewhere",
        head: "HEAD",
        maximumCharacters: "10",
      }),
    ).toStrictEqual({
      base: "main",
      baselineDirectory: ".baseline",
      configurationPath: path.resolve("codometer.config.ts"),
      head: "HEAD",
      workingDirectory: "/elsewhere",
    });
  });

  it.each([
    { options: { base: "" }, reason: "--base needs a ref." },
    { options: { base: true }, reason: "--base needs a ref." },
    { options: { head: "" }, reason: "--head needs a ref." },
    { options: { head: 7 }, reason: "--head needs a ref." },
    ...[undefined, ""].map((config) => ({
      options: { config },
      reason:
        "--config is required, naming the configuration that declares `changes`.",
    })),
    ...["", "0", "-1", "1.5", "1e3", "many", "9".repeat(400), true].map(
      (maximumCharacters) => ({
        options: { maximumCharacters },
        reason: `--maximum-characters takes a positive whole number, not "${typeof maximumCharacters === "string" ? maximumCharacters : ""}".`,
      }),
    ),
  ])("refuses $options in one sentence", ({ options, reason }) => {
    expect(() =>
      service.readArguments({ config: "codometer.config.ts", ...options }),
    ).toThrow(reason);
  });

  describe("the baseline", () => {
    const readFolder = useTemporaryDirectory("baseline");

    /** Reads a baseline relative to the folder the comparison runs in. */
    const readBaseline = (baseline: string): string | undefined =>
      service.readArguments({
        baseline,
        config: "codometer.config.ts",
        directory: readFolder(),
      }).baselineDirectory;

    it("is refused in one sentence when it is a file", () => {
      writeFileTree(readFolder(), { "saved/report.json": "{}" });

      expect(() => readBaseline("saved/report.json")).toThrow(
        '--baseline takes a folder of saved reports, not the file "saved/report.json".',
      );
    });

    it.each(["saved", "missing", "saved/report.json/below"])(
      "is read from %s",
      (baseline) => {
        writeFileTree(readFolder(), { "saved/report.json": "{}" });

        expect(readBaseline(baseline)).toBe(baseline);
      },
    );
  });
});
