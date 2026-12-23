import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SectionBudgetService } from "./section-budget.service";

import type { SectionParts } from "./section-budget.types";

const HEADING = "## ⏲️ Codometer";
const FOOTER = "*Updated automatically when you push new commits.*";

const NO_METRICS =
  "_All metrics are left out, because this description would be too long for GitHub._";

const TWO_FILES =
  "**Also changed:** 2 files, not listed, because this description would be too long for GitHub.";

/** A row long enough that leaving its names out makes it shorter. */
function row(name: string): string {
  return `| ${name} | ${"x, ".repeat(60)} |`;
}

const PARTS: SectionParts = {
  fold: ["<details>", "m".repeat(200), "</details>"],
  problems: ["> [!CAUTION]", "> - broken"],
  sizes: ["**Bundle sizes**", "", "- `web`: 1 kB"],
  table: ["| Type | What |", "| --- | --- |", row("first"), row("second")],
  uncovered: [`**Also changed:** ${"a/long/path.sh, ".repeat(10)}`],
};

const UNNAMED = [
  "| Type | What |",
  "| --- | --- |",
  "| first | left out |",
  "| second | left out |",
];

/** The document holding these parts, in order, the absent ones left out. */
function compose(parts: Partial<SectionParts> = {}): string {
  const { fold, problems, sizes, table, uncovered } = { ...PARTS, ...parts };

  return [[HEADING], problems, table, uncovered, sizes, fold, [FOOTER]]
    .filter((block) => block.length > 0)
    .map((block) => block.join("\n"))
    .join("\n\n");
}

const WITHOUT_METRICS = { fold: [NO_METRICS] };
const WITHOUT_FILES = { ...WITHOUT_METRICS, uncovered: [TWO_FILES] };
const WITHOUT_LAST_NAMES = {
  ...WITHOUT_FILES,
  table: [...PARTS.table.slice(0, 3), "| second | left out |"],
};
const SHORTEST = { ...WITHOUT_FILES, table: UNNAMED };

describe(SectionBudgetService, () => {
  let service: SectionBudgetService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(SectionBudgetService);
    service = instance;
  });

  /** Fits the sample parts, or others, within a limit. */
  function fit(
    maximumCharacters: number | undefined,
    parts: Partial<SectionParts> = {},
    uncoveredCount = 2,
  ): string {
    return service.fit({
      maximumCharacters,
      parts: { ...PARTS, ...parts },
      uncoveredCount,
      unnamedTable: UNNAMED,
    });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SectionBudgetService);

    expect(instance).toBeInstanceOf(SectionBudgetService);
  });

  it("cuts nothing without a limit", () => {
    expect(fit(undefined)).toBe(compose());
  });

  it("cuts nothing at exactly the limit", () => {
    expect(fit(compose().length)).toBe(compose());
  });

  it("leaves out only the metrics one character over", () => {
    expect(fit(compose().length - 1)).toBe(compose(WITHOUT_METRICS));
  });

  it("then leaves out the other changed files", () => {
    expect(fit(compose(WITHOUT_METRICS).length - 1)).toBe(
      compose(WITHOUT_FILES),
    );
  });

  it("then leaves out the last row's names", () => {
    expect(fit(compose(WITHOUT_FILES).length - 1)).toBe(
      compose(WITHOUT_LAST_NAMES),
    );
  });

  it("then works up the table", () => {
    expect(fit(compose(WITHOUT_LAST_NAMES).length - 1)).toBe(compose(SHORTEST));
  });

  it("returns the shortest document when nothing can meet the limit", () => {
    expect(fit(1)).toBe(compose(SHORTEST));
  });

  it("says one file, not files", () => {
    expect(fit(1, {}, 1)).toContain(
      "**Also changed:** 1 file, not listed, because",
    );
  });

  it("never says an absent part was left out", () => {
    const absent = { fold: [], uncovered: [] };

    expect(fit(1, absent, 0)).toBe(compose({ ...absent, table: UNNAMED }));
  });

  it("skips a step that would make the document longer", () => {
    const uncovered = ["**Also changed:** `a`"];

    expect(fit(1, { uncovered }, 1)).toBe(compose({ ...SHORTEST, uncovered }));
  });

  it("passes over a row too short to shorten and cuts the rows above it", () => {
    const table = [...PARTS.table.slice(0, 3), "| second | x |"];
    const expected = [...UNNAMED.slice(0, 3), "| second | x |"];

    expect(fit(1, { table })).toBe(
      compose({ ...WITHOUT_FILES, table: expected }),
    );
  });
});
