import { existsSync, globSync, readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { codometerReportSchema, REPORT_GLOBS } from "./reports.constants";

import type { FindReportsArguments, ReportLocation } from "./reports.types";
import type { CodometerReport } from "@codometer/interface";

/**
 * Finds the reports a run and its baseline wrote, and reads and validates them.
 */
@Injectable()
export class ReportsService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(ReportsService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Parses the report's JSON body, tolerating a file that cannot be read. */
  private parseReport(filePath: string): CodometerReport | undefined {
    try {
      const parsed = codometerReportSchema.safeParse(
        JSON.parse(readFileSync(filePath, "utf8")),
      );
      return parsed.success ? parsed.data : undefined;
    } catch {
      return undefined;
    }
  }

  /** Derives the Nx project name from a report path. */
  private readProjectName(reportPath: string): string {
    const directory = path.dirname(reportPath);
    return directory === "." || directory === ""
      ? "codebase"
      : path.basename(directory);
  }

  /**
   * Lists every report path either side knows about, so a project the baseline
   * measured is still accounted for when this run skipped it.
   */
  private readReportPaths(args: FindReportsArguments): string[] {
    const { baselineDirectory, workingDirectory } = args;
    const current = REPORT_GLOBS.flatMap((pattern) =>
      globSync(pattern, { cwd: workingDirectory }),
    );
    const baseline =
      baselineDirectory === undefined
        ? []
        : REPORT_GLOBS.flatMap((pattern) =>
            globSync(path.join(baselineDirectory, pattern), {
              cwd: workingDirectory,
            }),
          ).map((reportPath) => path.relative(baselineDirectory, reportPath));

    this.logger.debug("📂 Found the codometer reports", undefined, {
      baseline: baseline.length,
      current: current.length,
    });

    return [...new Set([...current, ...baseline])].toSorted();
  }

  // 🌎 Public Methods

  /** Locates both reports of every project either side reported. */
  find(args: FindReportsArguments): ReportLocation[] {
    const { baselineDirectory, workingDirectory } = args;

    return this.readReportPaths(args).map((reportPath) => ({
      afterPath: path.join(workingDirectory, reportPath),
      beforePath:
        baselineDirectory === undefined
          ? undefined
          : path.resolve(workingDirectory, baselineDirectory, reportPath),
      project: this.readProjectName(reportPath),
    }));
  }

  /** Reads one report: undefined when absent or unreadable, warning only when unreadable. */
  read(filePath: string): CodometerReport | undefined {
    // A project this run did not build has no report here, which is not a fault.
    if (!existsSync(filePath)) return undefined;

    const report = this.parseReport(filePath);

    if (report === undefined) {
      this.logger.warn("⚠️ Skipped an unreadable codometer report", undefined, {
        filePath,
      });
    }

    return report;
  }
}
