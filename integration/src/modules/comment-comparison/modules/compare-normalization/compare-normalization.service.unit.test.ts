import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { NxService } from "@codebase/processes";
import { createTemporaryDirectory, failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../../../testing/mocks";
import { COMPARISON_TOOLS } from "../../comment-comparison.constants";

import { NORMALIZATION_TARGET } from "./compare-normalization.constants";
import { CompareNormalizationService } from "./compare-normalization.service";

import type {
  CompareNormalizationArguments,
  CompareNormalizationOutcome,
} from "./compare-normalization.types";

const LEXICO = "## Repeated facts in lexico\n\n### New\n\n- one\n";
const MEANDERAW = "## Repeated facts in meanderaw\n\n### Gone\n\n- two\n";
const NOTE =
  "⚠️ The repeated facts of lexico-db could not be compared. The log of this check says why.";
const SHORTENED = "\n\n_The rest is left out, because the report is too long._";

describe(CompareNormalizationService, () => {
  /** Compares over a mocked Nx. Null fails one, undefined writes nothing. */
  const compare = async (
    sections: Readonly<Record<string, null | string | undefined>>,
    wanted: Partial<CompareNormalizationArguments> = {},
  ): Promise<{
    /** Each run's arguments, its report file reduced to a name. */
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
      const position = args.findIndex((argument) =>
        argument.startsWith("--output="),
      );
      const file = args[position]?.slice("--output=".length) ?? "";
      const section = sections[args[1]?.split(":")[0] ?? ""];

      expect(path.isAbsolute(file)).toBe(true);

      checks.push(args.with(position, `--output=${path.basename(file)}`));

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

  it("runs under another name than the target it compares projects with, which would include itself", () => {
    const tool = COMPARISON_TOOLS.find(({ name }) => name === "normalization");

    expect(tool?.target).toBe("integration:normalization-comparison");
    expect(tool?.target.split(":")).not.toContain(NORMALIZATION_TARGET);
  });

  it("compares each affected project in turn and joins the changed ones", async () => {
    expect.hasAssertions();

    const { checks, leftovers, listed, outcome } = await compare({
      "caelundas-db": "",
      "lexico-db": LEXICO,
      "meanderaw-db": MEANDERAW,
    });

    expect(listed).toStrictEqual([
      [{ base: "HEAD^1", head: "HEAD", target: "normalization-compare" }],
    ]);
    expect(checks).toStrictEqual(
      ["caelundas-db", "lexico-db", "meanderaw-db"].map((name) => [
        "run",
        `${name}:normalization-compare`,
        "--output-style=static",
        "--",
        "--base=HEAD^1",
        "--head=HEAD",
        `--output=${name}.md`,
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

  it("reports nothing when nothing changed", async () => {
    expect.hasAssertions();

    const { outcome } = await compare({ "lexico-db": "" });

    expect(outcome).toStrictEqual({ exitCode: 0, lines: [], markdown: "" });
  });

  it("compares the working tree when no head is named", async () => {
    expect.hasAssertions();

    const { checks } = await compare(
      { "lexico-db": LEXICO },
      { head: undefined },
    );

    expect(checks[0]).not.toContainEqual(expect.stringContaining("--head"));
  });

  it("says which project could not be compared, before what changed in the others", async () => {
    expect.hasAssertions();

    const { checks, leftovers, outcome } = await compare({
      "lexico-db": null,
      "meanderaw-db": MEANDERAW,
    });

    expect(checks).toHaveLength(2);
    expect(outcome).toStrictEqual({
      exitCode: 1,
      lines: [
        "::warning::The repeated facts of lexico-db could not be compared, for the reason printed above.",
      ],
      markdown: `${NOTE}\n\n${MEANDERAW.trim()}`,
    });
    expect(leftovers).toStrictEqual([]);
  });

  it("fails for a run that wrote no comparison, rather than call it unchanged", async () => {
    expect.hasAssertions();

    const { outcome } = await compare({ "lexico-db": undefined });

    expect(outcome.exitCode).toBe(1);
    expect(outcome.lines).toHaveLength(1);
    expect(outcome.markdown).toBe(NOTE);
  });

  it("cuts a long report at the end of a line", async () => {
    expect.hasAssertions();

    const line = `- ${"x".repeat(50)}`;
    const report = ["## Title", ...Array.from({ length: 50 }, () => line)];
    const maximumCharacters = 500;
    const { outcome } = await compare(
      { "lexico-db": report.join("\n") },
      { maximumCharacters },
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
      { maximumCharacters: 10 },
    );

    expect(outcome.markdown).toBeUndefined();
  });
});
