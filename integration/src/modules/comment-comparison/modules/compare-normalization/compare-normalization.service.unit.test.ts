import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { NxService } from "@codebase/processes";
import { createTemporaryDirectory, failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../../../testing/mocks";

import { CompareNormalizationService } from "./compare-normalization.service";

import type {
  CompareNormalizationArguments,
  CompareNormalizationOutcome,
} from "./compare-normalization.types";

const LEXICO = "## Repeated facts in lexico\n\n### New\n\n- one\n";
const MEANDERAW = "## Repeated facts in meanderaw\n\n### Gone\n\n- two\n";
const NOTE =
  "⚠️ Only the schemas were read, no rows: a finding that needs rows to confirm it is at most suspected, or missing.";
const SHORTENED = "\n\n_The rest is left out, because the report is too long._";

describe(CompareNormalizationService, () => {
  /**
   * Compares over a mocked Nx whose checks write each project's section, where
   * null is a check that fails and undefined one that writes no file.
   */
  const compare = async (
    sections: Readonly<Record<string, null | string | undefined>>,
    {
      schemaOnly,
      wanted = {},
    }: {
      schemaOnly?: string;
      wanted?: Partial<CompareNormalizationArguments>;
    } = {},
  ): Promise<{
    /** Each check's arguments, its report file reduced to a name. */
    checks: string[][];
    leftovers: string[];
    listed: unknown;
    outcome: CompareNormalizationOutcome;
  }> => {
    const temporary = createTemporaryDirectory("normalization", TEMPORARY_ROOT);
    const checks: string[][] = [];
    const { instance, mock } = await buildTestingModule(
      CompareNormalizationService,
      {
        mocks: [NxService],
        providers: [
          {
            provide: ConfigService,
            useValue: new ConfigService({
              NORMALIZATION_SCHEMA_ONLY: schemaOnly,
              RUNNER_TEMP: temporary,
            }),
          },
        ],
      },
    );
    const nx = mock(NxService);

    nx.listAffected.mockReturnValue(
      Object.keys(sections).map((name) => ({ directory: name, name })),
    );
    nx.run.mockImplementation((args) => {
      const position = args.indexOf("--output-comparison") + 1;
      const file = args[position] ?? "";
      const section = sections[args[1]?.split(":")[0] ?? ""];

      expect(path.isAbsolute(file)).toBe(true);

      checks.push(args.with(position, path.basename(file)));

      if (typeof section === "string") {
        fs.writeFileSync(file, section);
      }

      return {
        ...(section === null ? failed("", 1) : succeeded()),
        timedOut: false,
      };
    });

    const outcome = instance.compare({
      base: "HEAD^1",
      head: "HEAD",
      ...wanted,
    });

    return {
      checks,
      leftovers: fs.readdirSync(temporary),
      listed: nx.listAffected.mock.calls,
      outcome,
    };
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CompareNormalizationService, {
      mocks: [ConfigService, NxService],
    });

    expect(instance).toBeInstanceOf(CompareNormalizationService);
  });

  it("checks each affected project in turn and joins the changed ones", async () => {
    expect.hasAssertions();

    const { checks, leftovers, listed, outcome } = await compare({
      "caelundas-db": "",
      "lexico-db": LEXICO,
      "meanderaw-db": MEANDERAW,
    });

    expect(listed).toStrictEqual([
      [{ base: "HEAD^1", head: "HEAD", target: "normalization" }],
    ]);
    expect(checks).toStrictEqual(
      ["caelundas-db", "lexico-db", "meanderaw-db"].map((name) => [
        "run",
        `${name}:normalization:check`,
        "--output-style=static",
        "--",
        "--output-comparison",
        `${name}.md`,
      ]),
    );
    expect(outcome).toStrictEqual({
      exitCode: 0,
      lines: [],
      markdown: `${LEXICO}\n${MEANDERAW.trim()}`,
    });
    expect(leftovers).toStrictEqual([]);
  });

  it("reports nothing when no project is affected", async () => {
    expect.hasAssertions();

    const { checks, outcome } = await compare({});

    expect(checks).toStrictEqual([]);
    expect(outcome).toStrictEqual({
      exitCode: 0,
      lines: ["ℹ️ No database project is affected."],
      markdown: "",
    });
  });

  it("reports nothing, not even a note, when nothing changed", async () => {
    expect.hasAssertions();

    const { outcome } = await compare(
      { "lexico-db": "" },
      { schemaOnly: "true" },
    );

    expect(outcome).toStrictEqual({ exitCode: 0, lines: [], markdown: "" });
  });

  it("reads the schemas alone when asked, and says so first", async () => {
    expect.hasAssertions();

    const { checks, outcome } = await compare(
      { "lexico-db": LEXICO },
      { schemaOnly: "true" },
    );

    expect(checks).toStrictEqual([
      [
        "run",
        "lexico-db:normalization:check",
        "--output-style=static",
        "--",
        "--output-comparison",
        "lexico-db.md",
        "--schema-only",
      ],
    ]);
    expect(outcome.markdown).toBe(`${NOTE}\n\n${LEXICO.trim()}`);
  });

  it("fails for a project whose check fails, after the others", async () => {
    expect.hasAssertions();

    const { checks, leftovers, outcome } = await compare({
      "lexico-db": null,
      "meanderaw-db": MEANDERAW,
    });

    expect(checks).toHaveLength(2);
    expect(outcome).toStrictEqual({
      exitCode: 1,
      lines: [
        "::warning::The normalization of lexico-db was not compared: its check failed, for the reason printed above.",
      ],
      markdown: MEANDERAW.trim(),
    });
    expect(leftovers).toStrictEqual([]);
  });

  it("fails for a check that wrote no comparison, rather than call it unchanged", async () => {
    expect.hasAssertions();

    const { outcome } = await compare({ "lexico-db": undefined });

    expect(outcome.exitCode).toBe(1);
    expect(outcome.lines).toHaveLength(1);
    expect(outcome.markdown).toBe("");
  });

  it("cuts a long report at the end of a line", async () => {
    expect.hasAssertions();

    const line = `- ${"x".repeat(50)}`;
    const report = ["## Title", ...Array.from({ length: 50 }, () => line)];
    const maximumCharacters = 500;
    const { outcome } = await compare(
      { "lexico-db": report.join("\n") },
      { wanted: { maximumCharacters } },
    );
    const markdown = outcome.markdown ?? "";

    // The delivery ends the file with a line break, which counts.
    expect(markdown.length).toBeLessThan(maximumCharacters);
    expect(markdown.endsWith(SHORTENED)).toBe(true);
    expect(
      new Set(markdown.slice(0, -SHORTENED.length).split("\n")),
    ).toStrictEqual(new Set(["## Title", line]));
  });

  it("gives no report when the limit is too small for any of it", async () => {
    expect.hasAssertions();

    const { outcome } = await compare(
      { "lexico-db": LEXICO },
      { wanted: { maximumCharacters: 10 } },
    );

    expect(outcome.markdown).toBeUndefined();
  });
});
