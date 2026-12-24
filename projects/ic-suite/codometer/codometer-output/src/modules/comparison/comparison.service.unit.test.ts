import { REPORT_FAILURE_KINDS } from "@codometer/interface";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonService } from "./comparison.service";

import type { MetricCollection, MetricSeverity } from "./comparison.types";
import type {
  CodometerReport,
  MetricUnit,
  ReportLimit,
  ReportTarget,
} from "@codometer/interface";

/** Overrides for the one metric target most cases need. */
interface MetricTargetOverrides {
  breached?: boolean;
  empty?: boolean;
  label?: null | string;
  limit?: number | undefined;
  /** Written out in full when a case needs more than one limit on the metric. */
  limits?: ReportLimit[];
  name?: string;
  severity?: MetricSeverity;
  unit?: MetricUnit;
  value?: number;
}

/** A target holding one unlimited count, as a counter writes it. */
function buildCountTarget(
  name: string,
  value: number,
  limits: ReportLimit[] = [],
): ReportTarget {
  return {
    empty: false,
    files: 1,
    metrics: [{ instances: null, limits, name, path: name, unit: null, value }],
    name: "codebase",
  };
}

/** Builds a target carrying a single metric. */
function buildMetricTarget(
  overrides: MetricTargetOverrides = {},
): ReportTarget {
  const {
    breached = false,
    empty = false,
    label = null,
    limit,
    name = "Compiled JavaScript",
    severity = "fail",
    unit = "bytes",
    value = 0,
  } = overrides;

  const limits =
    overrides.limits ??
    (limit === undefined ? [] : [{ breached, label, severity, value: limit }]);

  return {
    empty,
    files: empty ? 0 : 1,
    metrics: [
      {
        instances: null,
        limits,
        name: `${name}.size`,
        path: "size",
        unit,
        value,
      },
    ],
    name,
  };
}

/** Builds a report around whichever targets a case declares. */
function buildReport(targets: ReportTarget[]): CodometerReport {
  return { failures: [], targets };
}

describe(ComparisonService, () => {
  let service: ComparisonService;

  /** Compares the two sides of one project, `logging` unless named. */
  function compare(
    after: CodometerReport | undefined,
    before?: CodometerReport,
    project = "logging",
  ): MetricCollection {
    return service.compare({ after, before, project });
  }

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ComparisonService);

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonService);

    expect(instance).toBeInstanceOf(ComparisonService);
  });

  it("compares two reports held in memory", () => {
    expect(
      compare(
        buildReport([buildMetricTarget({ value: 50 })]),
        buildReport([buildMetricTarget({ value: 40 })]),
      ),
    ).toStrictEqual({
      failures: [],
      rows: [
        {
          baseValue: 40,
          breach: undefined,
          empty: false,
          label: "Compiled JavaScript.size",
          limit: undefined,
          measured: true,
          name: "Compiled JavaScript.size",
          project: "logging",
          removed: false,
          unit: "bytes",
          value: 50,
        },
      ],
    });
  });

  it("finds nothing where neither side has a report", () => {
    expect(compare(undefined)).toStrictEqual({ failures: [], rows: [] });
  });

  it("measures every row and compares none with no baseline", () => {
    const { rows } = compare(
      buildReport([
        buildMetricTarget({ limit: 200, name: "Client JS", value: 100 }),
        buildMetricTarget({ value: 300 }),
      ]),
      undefined,
      "lexico",
    );

    expect(rows.map((row) => row.project)).toStrictEqual(["lexico", "lexico"]);
    expect(rows.every((row) => row.measured)).toBe(true);
    expect(rows.every((row) => row.baseValue === undefined)).toBe(true);
  });

  it("reads every metric, not only the ones denominated in bytes", () => {
    const { rows } = compare(
      buildReport([
        buildCountTarget("codebase.typescript.files", 22),
        buildMetricTarget({ value: 50 }),
      ]),
    );

    expect(rows.map((row) => row.name)).toStrictEqual([
      "codebase.typescript.files",
      "Compiled JavaScript.size",
    ]);
    expect(rows.map((row) => row.unit)).toStrictEqual([null, "bytes"]);
  });

  // Redesigned reports drop the top-level `documentation` array; a configured counter's breach detail lives in its metric under `custom.<label>`.
  // A diff must still join that metric by name, not error or drop it.
  it("diffs a custom counter's metric against its baseline without dropping it", () => {
    const buildCustomCounterReport = (value: number): CodometerReport =>
      buildReport([
        buildCountTarget("codebase.custom.Service Files", value, [
          { breached: false, label: null, severity: "fail", value: 100 },
        ]),
      ]);

    const { rows } = compare(
      buildCustomCounterReport(15),
      buildCustomCounterReport(12),
    );

    expect(rows).toHaveLength(1);
    expect(rows[0]?.name).toBe("codebase.custom.Service Files");
    expect(rows[0]?.baseValue).toBe(12);
    expect(rows[0]?.value).toBe(15);
    expect(rows[0]?.measured).toBe(true);
  });

  it("joins a measured metric to its baseline by name", () => {
    const [row] = compare(
      buildReport([buildMetricTarget({ value: 50 })]),
      buildReport([buildMetricTarget({ value: 40 })]),
    ).rows;

    expect(row?.baseValue).toBe(40);
    expect(row?.value).toBe(50);
    expect(row?.measured).toBe(true);
  });

  it("joins on the metric name even when the limit was relabelled", () => {
    const { rows } = compare(
      buildReport([
        buildMetricTarget({ label: "New label", limit: 100, value: 50 }),
      ]),
      buildReport([
        buildMetricTarget({ label: "Old label", limit: 100, value: 40 }),
      ]),
    );

    expect(rows).toHaveLength(1);
    expect(rows[0]?.baseValue).toBe(40);
    expect(rows[0]?.label).toBe("New label");
  });

  it("labels a row with its own metric name when the limit wrote no label", () => {
    const [row] = compare(
      buildReport([buildMetricTarget({ name: "Library bundle", value: 50 })]),
    ).rows;

    expect(row?.label).toBe("Library bundle.size");
    expect(row?.name).toBe("Library bundle.size");
  });

  it("marks a baseline metric the rebuild dropped as removed", () => {
    const { rows } = compare(
      buildReport([buildMetricTarget({ value: 50 })]),
      buildReport([
        buildMetricTarget({ value: 40 }),
        buildMetricTarget({ name: "Retired", value: 10 }),
      ]),
    );
    const retired = rows.find((row) => row.label === "Retired.size");

    expect(retired?.removed).toBe(true);
    expect(retired?.value).toBe(0);
    expect(retired?.baseValue).toBe(10);
  });

  it("leaves a failed input's baseline metrics unmeasured, not removed", () => {
    const after: CodometerReport = {
      failures: [{ kind: "input", reason: "broken", subject: "compiled" }],
      targets: [buildMetricTarget({ name: "codebase", value: 50 })],
    };
    const before = buildReport([
      buildMetricTarget({ name: "codebase", value: 40 }),
      buildMetricTarget({ name: "compiled", value: 10 }),
    ]);

    const { rows } = compare(after, before);

    expect(
      rows.map((row) => [row.name, row.removed, row.measured, row.value]),
    ).toStrictEqual([
      ["codebase.size", false, true, 50],
      ["compiled.size", false, false, 10],
    ]);
  });

  it("tells a failed input from a retired one whose name it starts", () => {
    const after: CodometerReport = {
      failures: [{ kind: "input", reason: "broken", subject: "app" }],
      targets: [buildMetricTarget({ name: "codebase", value: 50 })],
    };
    const before = buildReport([
      buildMetricTarget({ name: "app", value: 40 }),
      buildMetricTarget({ name: "app.web", value: 10 }),
    ]);

    const { rows } = compare(after, before);
    const removed = rows.filter((row) => row.removed).map((row) => row.name);

    expect(removed).toStrictEqual(["app.web.size"]);
  });

  it("removes a metric whose name only a failed limit carries", () => {
    const after: CodometerReport = {
      failures: [{ kind: "limit", reason: "unbound", subject: "compiled" }],
      targets: [buildMetricTarget({ name: "codebase", value: 50 })],
    };
    const before = buildReport([
      buildMetricTarget({ name: "compiled", value: 10 }),
    ]);

    const [, row] = compare(after, before).rows;

    expect(row?.removed).toBe(true);
  });

  it("carries the baseline value for a project this run never rebuilt", () => {
    const [row] = compare(
      undefined,
      buildReport([buildMetricTarget({ value: 40 })]),
    ).rows;

    expect(row?.measured).toBe(false);
    expect(row?.removed).toBe(false);
    expect(row?.value).toBe(40);
  });

  it("distinguishes a target that matched nothing from one measuring zero", () => {
    const rows = [
      { empty: true, project: "lexico" },
      { empty: false, project: "logging" },
    ].flatMap(
      ({ empty, project }) =>
        compare(
          buildReport([buildMetricTarget({ empty, value: 0 })]),
          undefined,
          project,
        ).rows,
    );

    expect(
      rows.map((row) => [row.project, row.empty, row.value]),
    ).toStrictEqual([
      ["lexico", true, 0],
      ["logging", false, 0],
    ]);
  });

  it("leaves a metric nothing limits without a limit or a severity", () => {
    const [row] = compare(buildReport([buildMetricTarget({ value: 90 })])).rows;

    expect(row?.limit).toBeUndefined();
    expect(row?.breach).toBeUndefined();
  });

  it("reports a warn breach beside a fail that held as advisory, not passing", () => {
    // The case the plural limits exist for: neither may mask the other.
    const [row] = compare(
      buildReport([
        buildMetricTarget({
          limits: [
            { breached: true, label: null, severity: "warn", value: 180_000 },
            { breached: false, label: null, severity: "fail", value: 200_000 },
          ],
          name: "Library bundle",
          value: 196_157,
        }),
      ]),
    ).rows;

    // Advisory, not failing — and the enforced limit is still the fail limit.
    expect(row?.breach).toBe("warn");
    expect(row?.limit).toBe(200_000);
  });

  it("reports a breached fail beside a breached warn as failing", () => {
    const [row] = compare(
      buildReport([
        buildMetricTarget({
          limits: [
            { breached: true, label: null, severity: "warn", value: 40 },
            { breached: true, label: null, severity: "fail", value: 50 },
          ],
          value: 90,
        }),
      ]),
    ).rows;

    expect(row?.breach).toBe("fail");
    expect(row?.limit).toBe(50);
  });

  it("falls back to the advisory limit when nothing fails the metric", () => {
    const [row] = compare(
      buildReport([
        buildMetricTarget({
          limits: [
            { breached: false, label: null, severity: "warn", value: 90 },
          ],
          value: 50,
        }),
      ]),
    ).rows;

    expect(row?.limit).toBe(90);
    expect(row?.breach).toBeUndefined();
  });

  it.each([
    { label: "unmeasured", removed: false },
    { label: "removed", removed: true },
  ])(
    "drops the baseline's breach from a $label row, so `main` cannot mark this change",
    ({ removed }) => {
      const breaching = buildMetricTarget({
        breached: true,
        empty: true,
        limit: 180_000,
        name: "Library bundle",
        severity: "warn",
        value: 196_157,
      });
      // Present but holding a different metric, so the baseline-only row is
      // reported removed rather than merely skipped.
      const after = removed
        ? buildReport([
            buildMetricTarget({ name: "Something else", value: 10 }),
          ])
        : undefined;

      const row = compare(after, buildReport([breaching])).rows.find(
        (candidate) => candidate.label === "Library bundle.size",
      );

      expect(row?.measured).toBe(false);
      expect(row?.removed).toBe(removed);
      // The numbers are `main`'s; the verdicts are not carried across.
      expect(row?.baseValue).toBe(196_157);
      expect(row?.breach).toBeUndefined();
      expect(row?.empty).toBe(false);
    },
  );

  it("carries a failure through, tagged with the project it came from", () => {
    const failure = {
      kind: "input" as const,
      reason: "the build output is missing",
      subject: "Compiled JavaScript",
    };

    const collection = compare({ failures: [failure], targets: [] });

    expect(collection.rows).toStrictEqual([]);
    expect(collection.failures).toStrictEqual([
      { ...failure, project: "logging" },
    ]);
  });

  it("keeps the metrics of a report whose input failed", () => {
    const collection = compare({
      failures: [{ kind: "input", reason: "broken", subject: "Ghost" }],
      targets: [buildMetricTarget({ value: 40 })],
    });

    expect(collection.failures).toHaveLength(1);
    expect(collection.rows).toHaveLength(1);
  });

  it("accepts every kind the interface declares", () => {
    const failures = REPORT_FAILURE_KINDS.map((kind) => ({
      kind,
      reason: "broken",
      subject: "Ghost",
    }));

    const collection = compare({ failures, targets: [] });

    expect(collection.failures.map((failure) => failure.kind)).toStrictEqual([
      ...REPORT_FAILURE_KINDS,
    ]);
  });

  it("ignores a failure the baseline run hit, which this change did not cause", () => {
    const collection = compare(
      buildReport([buildMetricTarget({ value: 50 })]),
      {
        failures: [
          { kind: "input", reason: "broken on main", subject: "Ghost" },
        ],
        targets: [buildMetricTarget({ value: 40 })],
      },
    );

    expect(collection.failures).toStrictEqual([]);
    expect(collection.rows[0]?.baseValue).toBe(40);
  });

  it.each([{ severity: "fail" as const }, { severity: "warn" as const }])(
    "reports a breached $severity limit at that severity",
    ({ severity }) => {
      const [row] = compare(
        buildReport([
          buildMetricTarget({ breached: true, limit: 50, severity, value: 90 }),
        ]),
      ).rows;

      expect(row?.breach).toBe(severity);
      expect(row?.limit).toBe(50);
    },
  );
});
