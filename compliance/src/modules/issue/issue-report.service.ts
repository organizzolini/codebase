import { Injectable } from "@nestjs/common";

import type { IssueOutcome } from "./issue.types";

/** Joins the phases of an issue run into one report. */
@Injectable()
export class IssueReportService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The report's lines, a blank line between phases, and the failure count. */
  public compose(outcomes: readonly IssueOutcome[]): {
    readonly failureCount: number;
    readonly lines: string[];
  } {
    const sections = outcomes.filter((outcome) => outcome.lines.length > 0);

    return {
      failureCount: outcomes.reduce(
        (count, outcome) => count + outcome.failures.length,
        0,
      ),
      lines: sections.flatMap((outcome, index) =>
        index === 0 ? [...outcome.lines] : ["", ...outcome.lines],
      ),
    };
  }
}
