import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { REPORT_FAILURE_KINDS } from "@codometer/interface";
import { beforeAll, describe, expect, it } from "vitest";

import { LoggerService } from "@codebase/observability";
import { expectLoggerContext } from "@codebase/observability/testing";
import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReportsService } from "./reports.service";

import type { CodometerReport } from "@codometer/interface";

/** A report measuring one thing, with every field the interface declares. */
const REPORT: CodometerReport = {
  failures: [],
  targets: [
    {
      empty: false,
      files: 2,
      metrics: [
        {
          instances: [{ file: "src/a.ts", line: 3, measured: 40 }],
          limits: [
            { breached: false, label: "JS", severity: "fail", value: 50 },
          ],
          name: "Compiled JavaScript.size",
          path: "size",
          unit: "bytes",
          value: 40,
        },
      ],
      name: "Compiled JavaScript",
    },
  ],
};

describe(ReportsService, () => {
  let service: ReportsService;
  let logger: LoggerService;

  /** Lays out codometer reports inside a throwaway workspace. */
  function writeWorkspace(
    reports: Record<string, CodometerReport | string>,
  ): string {
    const workingDirectory = createTemporaryDirectory("reports");

    for (const [reportPath, report] of Object.entries(reports)) {
      const absolute = path.join(workingDirectory, reportPath);
      mkdirSync(path.dirname(absolute), { recursive: true });
      writeFileSync(
        absolute,
        typeof report === "string" ? report : JSON.stringify(report),
        "utf8",
      );
    }

    return workingDirectory;
  }

  /** Writes one report and reads it back. */
  function readWritten(
    report: CodometerReport | string,
  ): CodometerReport | undefined {
    const workingDirectory = writeWorkspace({
      "codometer-report.json": report,
    });

    return service.read(path.join(workingDirectory, "codometer-report.json"));
  }

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(ReportsService);

    service = instance;
    logger = await module.resolve(LoggerService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReportsService);

    expect(instance).toBeInstanceOf(ReportsService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ReportsService);
  });

  it("logs how many reports it found on each side", () => {
    const workingDirectory = writeWorkspace({
      ".baseline/packages/logging/codometer-report.json": REPORT,
      "packages/logging/codometer-report.json": REPORT,
    });

    service.find({ baselineDirectory: ".baseline", workingDirectory });

    expect(logger.debug).toHaveBeenCalledWith(
      "📂 Found the codometer reports",
      undefined,
      { baseline: 1, current: 1 },
    );
  });

  it("finds a report in every workspace directory", () => {
    const workingDirectory = writeWorkspace({
      "applications/lexico/codometer-report.json": REPORT,
      "codometer-report.json": REPORT,
      "packages/ic-suite/codometer/codometer-cli/codometer-report.json": REPORT,
      "packages/logging/codometer-report.json": REPORT,
      "tools/synchronization/codometer-report.json": REPORT,
    });

    const locations = service.find({
      baselineDirectory: undefined,
      workingDirectory,
    });

    expect(locations.map((location) => location.project)).toStrictEqual([
      "lexico",
      "codebase",
      "codometer-cli",
      "logging",
      "synchronization",
    ]);
    expect(
      locations.every((location) => location.beforePath === undefined),
    ).toBe(true);
  });

  it("names both sides of a project either side reported", () => {
    const workingDirectory = writeWorkspace({
      ".baseline/packages/logging/codometer-report.json": REPORT,
      "packages/lexico/codometer-report.json": REPORT,
    });

    expect(
      service.find({ baselineDirectory: ".baseline", workingDirectory }),
    ).toStrictEqual(
      ["lexico", "logging"].map((project) => ({
        afterPath: path.join(
          workingDirectory,
          "packages",
          project,
          "codometer-report.json",
        ),
        beforePath: path.join(
          workingDirectory,
          ".baseline/packages",
          project,
          "codometer-report.json",
        ),
        project,
      })),
    );
  });

  it.each([{ form: "absolute" }, { form: "relative" }])(
    "reads a baseline given as an $form directory",
    ({ form }) => {
      const workingDirectory = writeWorkspace({
        ".baseline/packages/logging/codometer-report.json": REPORT,
      });
      const baselineDirectory =
        form === "absolute"
          ? path.join(workingDirectory, ".baseline")
          : ".baseline";

      const [location] = service.find({ baselineDirectory, workingDirectory });

      expect(location?.project).toBe("logging");
      expect(service.read(location?.beforePath ?? "")).toStrictEqual(REPORT);
    },
  );

  it("reads a report back with everything it wrote", () => {
    expect(readWritten(REPORT)).toStrictEqual(REPORT);
  });

  it("fills in what an older report did not write", () => {
    const report = readWritten(
      JSON.stringify({
        targets: [
          {
            empty: false,
            metrics: [{ limits: [], name: "a.size", unit: null, value: 1 }],
            name: "a",
          },
        ],
      }),
    );

    expect(report).toStrictEqual({
      failures: [],
      targets: [
        {
          empty: false,
          files: 0,
          metrics: [
            {
              instances: null,
              limits: [],
              name: "a.size",
              path: "",
              unit: null,
              value: 1,
            },
          ],
          name: "a",
        },
      ],
    });
  });

  it.each([
    { label: "malformed", report: "{ not json" },
    { label: "missing its targets", report: '{"failures":[]}' },
    { label: "shaped like the outgoing tool's", report: '[{"name":"x"}]' },
  ])("tolerates a report $label", ({ report }) => {
    const workingDirectory = writeWorkspace({
      "codometer-report.json": report,
    });
    const filePath = path.join(workingDirectory, "codometer-report.json");

    expect(service.read(filePath)).toBeUndefined();
    expect(logger.warn).toHaveBeenCalledWith(
      "⚠️ Skipped an unreadable codometer report",
      undefined,
      { filePath },
    );
  });

  it("says nothing of a report that is not there", () => {
    const workingDirectory = createTemporaryDirectory("reports");

    expect(
      service.read(path.join(workingDirectory, "codometer-report.json")),
    ).toBeUndefined();
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it("reads a retired target failure as an input failure", () => {
    const report = readWritten(
      JSON.stringify({
        failures: [{ kind: "target", reason: "broken", subject: "Ghost" }],
        targets: [],
      }),
    );

    expect(report?.failures).toStrictEqual([
      { kind: "input", reason: "broken", subject: "Ghost" },
    ]);
  });

  it("accepts every kind the interface declares", () => {
    const failures = REPORT_FAILURE_KINDS.map((kind) => ({
      kind,
      reason: "broken",
      subject: "Ghost",
    }));

    const report = readWritten({ failures, targets: [] });

    expect(report?.failures.map((failure) => failure.kind)).toStrictEqual([
      ...REPORT_FAILURE_KINDS,
    ]);
  });
});
