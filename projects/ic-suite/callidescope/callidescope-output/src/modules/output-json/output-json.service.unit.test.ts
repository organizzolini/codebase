import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { buildReactResult } from "@callidescope/interface/testing";
import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildEmptyCallGraphResult } from "../../../testing/mocks";
import { ANALYSIS_MODULES } from "../../../testing/modules";

import { OutputJsonService } from "./output-json.service";

import type { LoggerService } from "@codebase/observability";
import type { DeepMocked } from "@golevelup/ts-vitest";

describe(OutputJsonService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(OutputJsonService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(OutputJsonService);
  });

  const subjectLogger: DeepMocked<LoggerService> = createMock<LoggerService>();
  const subject = new OutputJsonService(subjectLogger);
  const destination = { indentation: 2, path: "" };
  const result = buildEmptyCallGraphResult();

  /** Returns a path inside a fresh temporary directory. */
  function temporaryPath(): string {
    const directory = createTemporaryDirectory("callidescope-json");

    return path.join(directory, "report.json");
  }

  it("renders the findings as indented JSON", () => {
    const report = subject.buildReport({ destination, result });
    const { reactResults, ...previousShape } = result;

    expect(reactResults).toStrictEqual([]);
    expect(report).toBe(`${JSON.stringify(previousShape, null, 2)}\n`);
  });

  it("includes React results in the JSON report", () => {
    const reactResults = [
      buildReactResult(),
      buildReactResult({
        frames: [
          {
            kind: "vendored-component",
            location: {
              column: 1,
              filePath: "src/app.tsx",
              line: 7,
            },
            tagName: "LegacyPanel",
          },
          {
            kind: "dom-element",
            location: {
              column: 1,
              filePath: "src/app.tsx",
              line: 8,
            },
            tagName: "main",
          },
        ],
        isLowerBound: true,
        limit: 2,
        metric: "dom-depth",
        rootId: "src/app.tsx#0",
        value: 3,
      }),
    ];
    const reportResult = buildEmptyCallGraphResult({ reactResults });
    const report = subject.buildReport({
      destination,
      result: reportResult,
    });

    expect(report).toMatchSnapshot();
    expect(JSON.parse(report) as unknown).toStrictEqual(reportResult);
  });

  it("ends the report with a newline", () => {
    // Every other tool in the repository leaves one, and check mode would
    // otherwise fail over that single byte.
    expect(subject.buildReport({ destination, result })).toMatch(/\n$/);
  });

  it("honors the configured indentation", () => {
    expect(
      subject.buildReport({
        destination: { indentation: 0, path: "" },
        result,
      }),
    ).not.toContain("\n  ");
  });

  it("writes the report in write mode", async () => {
    const reportPath = temporaryPath();

    subject.sync({
      check: false,
      destination: { indentation: 2, path: reportPath },
      result,
    });

    const { reactResults, ...previousShape } = result;

    expect(reactResults).toStrictEqual([]);
    expect(JSON.parse(await readFile(reportPath, "utf8"))).toStrictEqual(
      previousShape,
    );
    expect(subjectLogger.info).toHaveBeenCalledWith(
      "🔬 Wrote a report",
      undefined,
      { path: path.resolve(reportPath) },
    );
  });

  it("creates parent directories that do not exist yet", async () => {
    const directory = createTemporaryDirectory("callidescope-json");
    const reportPath = path.join(directory, "nested", "deeper", "report.json");

    subject.sync({
      check: false,
      destination: { indentation: 2, path: reportPath },
      result,
    });

    await expect(readFile(reportPath, "utf8")).resolves.toContain("summary");
  });

  it("reports a matching file as current in check mode", async () => {
    const reportPath = temporaryPath();
    const destinationAt = { indentation: 2, path: reportPath };

    await writeFile(
      reportPath,
      subject.buildReport({ destination: destinationAt, result }),
      "utf8",
    );

    expect(
      subject.sync({ check: true, destination: destinationAt, result }),
    ).toBe(true);
  });

  it("reports a differing file as stale in check mode", async () => {
    const reportPath = temporaryPath();

    await writeFile(reportPath, "{}\n", "utf8");

    expect(
      subject.sync({
        check: true,
        destination: { indentation: 2, path: reportPath },
        result,
      }),
    ).toBe(false);
  });

  it("reports a missing file as stale rather than failing", () => {
    expect(
      subject.sync({
        check: true,
        destination: { indentation: 2, path: temporaryPath() },
        result,
      }),
    ).toBe(false);
  });

  it("writes nothing in check mode", async () => {
    const reportPath = temporaryPath();

    await writeFile(reportPath, "untouched", "utf8");
    subject.sync({
      check: true,
      destination: { indentation: 2, path: reportPath },
      result,
    });

    await expect(readFile(reportPath, "utf8")).resolves.toBe("untouched");
  });
});
