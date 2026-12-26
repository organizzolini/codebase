import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonLayoutService } from "./comparison-layout.service";

import type { ComparisonRow } from "./comparison-layout.types";

/** `count` names, each `width` characters long. */
function names(count: number, width: number): string[] {
  return Array.from({ length: count }, (_, index) =>
    String(index).padStart(width, "n"),
  );
}

/** A source's row in a project's block. */
function row(
  source: string,
  added: readonly string[],
  removed: readonly string[] = [],
): ComparisonRow {
  return {
    block: "File imports",
    groups: [
      { items: added, label: "added" },
      { items: removed, label: "removed" },
    ],
    head: `- ${source}:`,
    section: "app",
  };
}

describe(ComparisonLayoutService, () => {
  let service: ComparisonLayoutService;

  beforeEach(async () => {
    const { instance } = await buildTestingModule(ComparisonLayoutService);
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonLayoutService);

    expect(instance).toBeInstanceOf(ComparisonLayoutService);
  });

  it("writes a short row on one line, leaving out an empty group", () => {
    expect(
      service.render({ counts: [], rows: [row("a", ["b", "c"])] }),
    ).toContain("**File imports**\n\n- a: added b, c");
  });

  it("nests a long row, one entry for added and one for removed", () => {
    const added = names(3, 60);
    const removed = names(2, 60);

    expect(
      service.render({ counts: [], rows: [row("a", added, removed)] }),
    ).toContain(
      `- a:\n  - added ${added.join(", ")}\n  - removed ${removed.join(", ")}`,
    );
  });

  it("splits an entry that is still long, losing no name", () => {
    const added = names(20, 60);
    const markdown = service.render({ counts: [], rows: [row("a", added)] });
    const entries = (markdown ?? "")
      .split("\n")
      .filter((line) => line.startsWith("  - added "));

    expect(entries.length).toBeGreaterThan(1);
    expect(entries.every((line) => line.length <= 300)).toBe(true);
    expect(
      entries.join(", ").replaceAll("  - added ", "").split(", "),
    ).toStrictEqual(added);
  });

  it("keeps a name longer than a line whole, in its own entry", () => {
    const added = ["short", "n".repeat(400)];

    expect(service.render({ counts: [], rows: [row("a", added)] })).toContain(
      `  - added short\n  - added ${"n".repeat(400)}`,
    );
  });

  it("puts each section under its heading, blocks in turn, loose rows after", () => {
    expect(
      service.render({
        counts: ["**Counts**"],
        rows: [
          { groups: [], head: "- cycle", section: "Cycles" },
          { ...row("m", ["n"]), block: "NestJS modules" },
          row("a", ["b"]),
          { groups: [], head: "_Test files: 1 added_", section: "app" },
          { groups: [{ items: ["x (1)"], label: "" }], head: "Only:" },
        ],
      }),
    ).toBe(
      [
        "## 🕸️ Codependix",
        "**Counts**",
        "_Each line names what imports or depends on others, then what it gained and lost. A cycle is a set where each reaches every other through its dependencies._",
        "### Cycles",
        "- cycle",
        "### app",
        "**NestJS modules**",
        "- m: added n",
        "**File imports**",
        "- a: added b",
        "_Test files: 1 added_",
        "Only: x (1)",
      ].join("\n\n"),
    );
  });

  it("folds a long block, and a long section under its heading", () => {
    const rows = Array.from({ length: 11 }, (_, index) =>
      row(String(index), ["b"]),
    );
    const markdown = service.render({
      counts: [],
      rows: [
        ...Array.from({ length: 11 }, () => ({
          groups: [],
          head: "- cycle",
          section: "Cycles",
        })),
        ...rows,
      ],
    });

    expect(markdown).toContain(
      "### Cycles\n\n<details><summary>Cycles (11)</summary>\n\n- cycle",
    );
    expect(markdown).toContain(
      "### app\n\n<details><summary>File imports (11)</summary>\n\n- 0: added b",
    );
  });

  describe("under a character limit", () => {
    const rows = Array.from({ length: 30 }, (_, index) =>
      row(`file-${String(index)}.ts`, ["shared.ts"]),
    );
    const counts = ["**Counts**"];

    it.each([600, 900])(
      "leaves whole rows out to fit %i, saying how many",
      (maximumCharacters) => {
        const markdown =
          service.render({ counts, maximumCharacters, rows }) ?? "";
        const shown = markdown.split("\n- file-").length - 1;

        expect(markdown.length).toBeLessThanOrEqual(maximumCharacters);
        expect(shown).toBeGreaterThan(0);
        expect(markdown).toContain(
          `_${String(30 - shown)} rows left out to fit._`,
        );
      },
    );

    it("closes every list it folds under a limit", () => {
      const markdown =
        service.render({ counts, maximumCharacters: 900, rows }) ?? "";
      const opened = markdown.split("<details>").length;

      expect(opened).toBeGreaterThan(1);
      expect(markdown.split("</details>")).toHaveLength(opened);
    });

    it("skips a row too long to fit whole and shows those after it", () => {
      const markdown =
        service.render({
          counts,
          maximumCharacters: 600,
          rows: [row("long", names(20, 60)), ...rows.slice(0, 2)],
        }) ?? "";

      expect(markdown).not.toContain("long");
      expect(markdown).not.toContain("  - added");
      expect(markdown.split("\n- file-")).toHaveLength(3);
      expect(markdown).toContain("_1 row left out to fit._");
    });

    it("keeps the counts when no row fits, then only the note", () => {
      expect(service.render({ counts, maximumCharacters: 80, rows })).toBe(
        "## 🕸️ Codependix\n\n**Counts**\n\n_30 rows left out to fit._",
      );
      expect(service.render({ counts, maximumCharacters: 40, rows })).toBe(
        "_30 rows left out to fit._",
      );
    });

    it("gives nothing when not even the note fits", () => {
      expect(
        service.render({ counts, maximumCharacters: 10, rows }),
      ).toBeUndefined();
    });

    it("says row in the singular", () => {
      expect(
        service.render({
          counts,
          maximumCharacters: 30,
          rows: rows.slice(0, 1),
        }),
      ).toBe("_1 row left out to fit._");
    });
  });
});
