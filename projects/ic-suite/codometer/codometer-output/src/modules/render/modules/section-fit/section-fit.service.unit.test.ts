import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SectionFitService } from "./section-fit.service";

import type { SectionParts } from "./section-fit.types";

const HEADING = "## ⏲️ Codometer";
const FOOTER = "*Updated automatically when you push new commits.*";

const NO_METRICS =
  "_All metrics are left out, because this report would be too long._";

const NO_UNCHANGED =
  "_Types with no changes are left out, because this report would be too long._";

const TWO_FILES =
  "**Also changed:** 2 files, not listed, because this report would be too long.";

/** A row long enough that leaving its names out makes it shorter. */
function row(name: string): string {
  return `| ${name} | ${"x, ".repeat(60)} |`;
}

const PARTS: SectionParts = {
  fold: ["<details>", "m".repeat(200), "</details>"],
  problems: ["> [!CAUTION]", "> - broken"],
  sizes: ["**Bundle sizes**", "", "- `web`: 1 kB"],
  table: ["| Type | What |", "| --- | --- |", row("first"), row("second")],
  unchanged: ["<details>", "u".repeat(200), "</details>"],
  unlisted: [`**Also changed:** ${"a/long/path.sh, ".repeat(10)}`],
  unweighed: ["<details>", "`shop`", "</details>"],
};

const UNNAMED = [
  "| Type | What |",
  "| --- | --- |",
  "| first | left out |",
  "| second | left out |",
];

/** The document holding these parts, in order, the absent ones left out. */
function compose(parts: Partial<SectionParts> = {}): string {
  const { fold, problems, sizes, table, unchanged, unlisted, unweighed } = {
    ...PARTS,
    ...parts,
  };

  return [
    [HEADING],
    problems,
    table,
    unlisted,
    unchanged,
    sizes,
    unweighed,
    fold,
    [FOOTER],
  ]
    .filter((block) => block.length > 0)
    .map((block) => block.join("\n"))
    .join("\n\n");
}

const WITHOUT_METRICS = { fold: [NO_METRICS] };
const WITHOUT_UNCHANGED = { ...WITHOUT_METRICS, unchanged: [NO_UNCHANGED] };
const WITHOUT_FILES = { ...WITHOUT_UNCHANGED, unlisted: [TWO_FILES] };
const WITHOUT_LAST_NAMES = {
  ...WITHOUT_FILES,
  table: [...PARTS.table.slice(0, 3), "| second | left out |"],
};
const SHORTEST = { ...WITHOUT_FILES, table: UNNAMED };

describe(SectionFitService, () => {
  let service: SectionFitService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(SectionFitService);
    service = instance;
  });

  /** Fits the sample parts, or others, within a limit. */
  function fit(
    maximumCharacters: number | undefined,
    parts: Partial<SectionParts> = {},
    unlistedCount = 2,
  ): string {
    return service.fit({
      maximumCharacters,
      parts: { ...PARTS, ...parts },
      unlistedCount,
      unnamedTable: UNNAMED,
    });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SectionFitService);

    expect(instance).toBeInstanceOf(SectionFitService);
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

  it("then leaves out the types with no changes", () => {
    expect(fit(compose(WITHOUT_METRICS).length - 1)).toBe(
      compose(WITHOUT_UNCHANGED),
    );
  });

  it("then leaves out the other changed files", () => {
    expect(fit(compose(WITHOUT_UNCHANGED).length - 1)).toBe(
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
    const absent = { fold: [], unchanged: [], unlisted: [] };

    expect(fit(1, absent, 0)).toBe(compose({ ...absent, table: UNNAMED }));
  });

  it("skips a step that would make the document longer", () => {
    const unlisted = ["**Also changed:** `a`"];

    expect(fit(1, { unlisted }, 1)).toBe(compose({ ...SHORTEST, unlisted }));
  });

  it("passes over a row too short to shorten and cuts the rows above it", () => {
    const table = [...PARTS.table.slice(0, 3), "| second | x |"];
    const expected = [...UNNAMED.slice(0, 3), "| second | x |"];

    expect(fit(1, { table })).toBe(
      compose({ ...WITHOUT_FILES, table: expected }),
    );
  });
});
