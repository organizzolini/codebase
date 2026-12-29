import { appendFileSync } from "node:fs";

import { Injectable } from "@nestjs/common";

import {
  STEP_SUMMARY_FAILURE_MESSAGE,
  STEP_SUMMARY_VARIABLE,
} from "./step-summary.constants";

/** Publishes a command's report to the console and the GitHub step summary. */
@Injectable()
export class StepSummaryService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Echoes the report, and mirrors it into the step summary when there is one. */
  public publish(lines: readonly string[]): void {
    for (const line of lines) {
      console.info(line);
    }

    const summaryPath = process.env[STEP_SUMMARY_VARIABLE];

    if (summaryPath === undefined || summaryPath === "" || lines.length === 0) {
      return;
    }

    try {
      appendFileSync(summaryPath, `${lines.join("\n")}\n`, "utf8");
    } catch {
      console.warn(STEP_SUMMARY_FAILURE_MESSAGE);
    }
  }
}
