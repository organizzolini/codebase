import { existsSync, readFileSync } from "node:fs";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { codometerReportSchema } from "./reports.constants";

import type { CodometerReport } from "@codometer/interface";

/**
 * Reads and validates the reports a run and its baseline wrote.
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

  // 🌎 Public Methods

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
