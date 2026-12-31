import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderFormatService } from "../../../render-format/render-format.service";

import { MetricTablesService } from "./metric-tables.service";
import { ComparisonService } from "./modules/comparison/comparison.service";

import type { MetricRow } from "./modules/comparison/comparison.types";
import type { ProjectMetrics, ReportTarget } from "@codometer/interface";

/** A project whose one metric went from one value to another. */
function buildChange(
  before: number,
  after: number,
  {
    breach,
    project = "logger",
  }: { breach?: "fail" | "warn"; project?: string } = {},
): ProjectMetrics {
  return {
    after: buildSide([{ ...(breach && { breach }), value: after }]),
    before: buildSide([{ value: before }]),
    project,
  };
}

/** One side's report holding the byte metrics named, and their values. */
function buildReport(values: Record<string, number>): ProjectMetrics["after"] {
  return buildSide(
    Object.entries(values).map(([name, value]) => ({ name, value })),
  );
}

/** Builds a row with only the fields a case cares about. */
function buildRow(overrides: Partial<MetricRow> = {}): MetricRow {
  return {
    baseValue: undefined,
    breach: undefined,
    empty: false,
    label: "Compiled JavaScript",
    limit: undefined,
    measured: true,
    name: "Compiled JavaScript.size",
    project: "logger",
    removed: false,
    unit: "bytes",
    value: 1000,
    ...overrides,
  };
}

/** One side of a project, holding the metrics given. */
function buildSide(
  metrics: (Partial<Pick<ReportTarget["metrics"][number], "unit">> & {
    breach?: "fail" | "warn";
    name?: string;
    value: number;
  })[],
  empty = false,
): ProjectMetrics["after"] {
  return {
    failures: [],
    targets: [
      {
        empty,
        files: 1,
        metrics: metrics.map(
          ({
            breach,
            name = "Compiled JavaScript",
            unit = "bytes",
            value,
          }) => ({
            instances: null,
            limits: breach
              ? [{ breached: true, label: null, severity: breach, value: 1 }]
              : [],
            name,
            path: name,
            unit,
            value,
          }),
        ),
        name: "dist",
      },
    ],
  };
}

describe(MetricTablesService, () => {
  let service: MetricTablesService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(MetricTablesService, {
      providers: [ComparisonService, RenderFormatService],
    });

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MetricTablesService, {
      providers: [ComparisonService, RenderFormatService],
    });

    expect(instance).toBeInstanceOf(MetricTablesService);
  });

  describe("hasChanged", () => {
    it("is false for a row unchanged from its baseline", () => {
      expect(
        service.hasChanged(buildRow({ baseValue: 1000, value: 1000 })),
      ).toBe(false);
    });

    it("is true for a row whose value differs from its baseline", () => {
      expect(
        service.hasChanged(buildRow({ baseValue: 900, value: 1000 })),
      ).toBe(true);
    });

    it("is true for a brand-new metric with no baseline", () => {
      expect(
        service.hasChanged(buildRow({ baseValue: undefined, value: 1000 })),
      ).toBe(true);
    });

    it("is false for a brand-new metric that measured nothing", () => {
      expect(
        service.hasChanged(buildRow({ baseValue: undefined, value: 0 })),
      ).toBe(false);
    });

    it("is true for a metric breaching its limit even with no change", () => {
      expect(
        service.hasChanged(
          buildRow({ baseValue: 1000, breach: "fail", value: 1000 }),
        ),
      ).toBe(true);
    });
  });

  describe("renderFold", () => {
    /** The fold as one document. */
    function render(...metrics: ProjectMetrics[]): string {
      return service.renderFold(metrics).join("\n");
    }

    it("tables the changed metrics of each project in name order", () => {
      const lines = service.renderFold([
        buildChange(1000, 1200, { project: "b" }),
        buildChange(1000, 900, { project: "a" }),
      ]);

      expect(
        lines.filter((line) => line.startsWith("<summary><code>")),
      ).toStrictEqual([
        "<summary><code>a</code> — 1 changed</summary>",
        "<summary><code>b</code> — 1 changed</summary>",
      ]);
    });

    it("escapes a project's name, which sits in a line of HTML", () => {
      expect(render(buildChange(1000, 900, { project: "<a&b>" }))).toContain(
        "<code>&lt;a&amp;b&gt;</code>",
      );
    });

    it("says nothing when no project's metrics changed", () => {
      expect(render(buildChange(1000, 1000))).toBe("");
    });

    it("gives a project with a changed metric its own collapsed block", () => {
      const document = render(buildChange(1000, 1200));

      expect(document).not.toContain("<details open>");
      expect(document).toContain("<code>logger</code> — 1 changed");
      expect(document).toContain("| | Metric | Value | Before | Change |");
      expect(document).toContain(
        "| 📈 | Compiled JavaScript | 1.20 kB | 1.00 kB | +0.20 kB |",
      );
    });

    it("tables a new project's metrics with nothing under Before", () => {
      const document = render({
        after: buildSide([{ name: "size", value: 1000 }]),
        before: undefined,
        project: "a",
      });

      expect(document).toContain("| 🆕 | size | 1.00 kB | — | — |");
    });

    it("omits a project with nothing changed", () => {
      const document = render(
        buildChange(1000, 1000, { project: "logger" }),
        buildChange(1000, 1200, { project: "lexico" }),
      );

      expect(document).not.toContain("logger");
      expect(document).toContain("lexico");
    });

    it("opens a project's block when it has a breach", () => {
      expect(render(buildChange(1000, 1200, { breach: "fail" }))).toContain(
        "<details open>",
      );
    });

    it("formats a plain count metric without byte units", () => {
      const document = render({
        after: buildSide([{ unit: null, value: 23 }]),
        before: buildSide([{ unit: null, value: 20 }]),
        project: "logger",
      });

      expect(document).toContain("| 23 | 20 | +3 |");
    });

    it("marks a removed metric with strikethrough and no current value", () => {
      const document = render({
        after: buildSide([{ name: "kept", value: 1 }]),
        before: buildSide([{ name: "kept", value: 1 }, { value: 500 }]),
        project: "logger",
      });

      expect(document).toContain("| 🗑️ | ~~Compiled JavaScript~~ | — |");
    });

    it("marks a warn breach distinctly from a fail breach", () => {
      const document = render(buildChange(1000, 1200, { breach: "warn" }));

      expect(document).toContain("❗");
      expect(document).not.toContain("❌");
    });

    it("marks a metric that shrank distinctly from one that grew", () => {
      expect(render(buildChange(1200, 1000))).toContain("📉");
    });

    it("marks an empty target distinctly from a breach or plain growth", () => {
      const document = render({
        after: buildSide([{ value: 0 }], true),
        before: undefined,
        project: "logger",
      });

      expect(document).toContain("⁉️");
      expect(document).not.toContain("🆕");
    });

    it("groups every changed metric of a project, however many there are", () => {
      const metrics = (offset: number): { name: string; value: number }[] =>
        Array.from({ length: 205 }, (_, index) => ({
          name: `codebase.metric-${index}`,
          value: 1000 + offset + index,
        }));

      const document = render({
        after: buildSide(metrics(1)),
        before: buildSide(metrics(0)),
        project: "logger",
      });

      expect(document).toContain("<code>logger</code> — 205 changed");
      expect(
        document.split("\n").filter((line) => line.startsWith("| 📈")),
      ).toHaveLength(205);
    });
  });

  describe("renderSizes", () => {
    it("lists new, gone and changed sizes, naming the metric of a project with several", () => {
      expect(
        service.renderSizes({
          baselineUrl: undefined,
          sizes: [
            {
              after: buildReport({ new: 2000, same: 5 }),
              before: buildReport({ gone: 1000, same: 5 }),
              project: "api",
            },
            {
              after: buildReport({}),
              before: buildReport({ size: 3000 }),
              project: "cli",
            },
            {
              after: buildReport({ size: 900 }),
              before: undefined,
              project: "web",
            },
          ],
        }),
      ).toStrictEqual([
        "**Bundle sizes**, compared with the latest `main`:",
        "",
        "- `api` `new`: 2.00 kB (new)",
        "- `api` `gone`: gone (was 1.00 kB)",
        "- `cli`: gone (was 3.00 kB)",
        "- `web`: 0.90 kB (new)",
      ]);
    });

    it("calls a size new only where its baseline is known", () => {
      expect(
        service
          .renderSizes({
            baselineUrl: "https://example.test/runs/1",
            sizes: [
              {
                after: buildReport({ size: 2000 }),
                before: undefined,
                isBaselineUnknown: true,
                project: "api",
              },
              {
                after: buildReport({ size: 900 }),
                before: undefined,
                project: "web",
              },
            ],
          })
          .slice(2),
      ).toStrictEqual(["- `api`: 2.00 kB", "- `web`: 0.90 kB (new)"]);
    });

    it.each([
      ["grew", 1_234_000, 1_234_004],
      ["shrank", 1_234_000, 1_233_996],
      ["grew, in megabytes", 2_000_000_000, 2_000_000_004],
    ])(
      "leaves out a size that %s by too little to show",
      (_case, before, after) => {
        expect(
          service.renderSizes({
            baselineUrl: undefined,
            sizes: [buildChange(before, after, { breach: "fail" })],
          }),
        ).toStrictEqual([]);
      },
    );

    it("keeps the smallest change that shows", () => {
      expect(
        service.renderSizes({
          baselineUrl: undefined,
          sizes: [buildChange(1000, 1010)],
        }),
      ).toContain("- `logger`: 1.01 kB (+0.01 kB)");
    });

    it("says nothing with nothing to compare with", () => {
      expect(
        service.renderSizes({
          baselineUrl: undefined,
          sizes: [
            {
              after: buildReport({ size: 900 }),
              before: undefined,
              project: "web",
            },
          ],
        }),
      ).toStrictEqual([]);
    });

    it("does not call a size gone when its measurement failed", () => {
      expect(
        service.renderSizes({
          baselineUrl: "https://example.test/runs/1",
          sizes: [
            {
              after: {
                failures: [
                  { kind: "input", reason: "broken", subject: "dist" },
                ],
                targets: [],
              },
              before: buildReport({ size: 3000 }),
              project: "cli",
            },
          ],
        }),
      ).toStrictEqual([]);
    });
  });

  it("escapes a pipe in a metric's label, which would end its cell", () => {
    const lines = service.renderFold([
      {
        after: buildReport({ "a|b": 1000 }),
        before: undefined,
        project: "api",
      },
    ]);

    expect(lines).toContain(String.raw`| 🆕 | a\|b | 1.00 kB | — | — |`);
  });

  it("leaves an empty label out of a size line", () => {
    expect(
      service.renderSizes({
        baselineUrl: "https://example.test/runs/1",
        sizes: [
          {
            after: buildReport({ "": 1000, size: 2000 }),
            before: undefined,
            project: "api",
          },
        ],
      }),
    ).toContain("- `api`: 1.00 kB (new)");
  });
});
