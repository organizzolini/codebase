import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { SidesService } from "@codebase/processes";

import { sideOutputSchema } from "../side-measurement/side-measurement.constants";

import {
  SIDE_FILES_PREFIX,
  SIDE_SCRIPT,
  SideOutputError,
} from "./branch-measurement.constants";

import type {
  PreparedProject,
  ProjectOutcome,
} from "../project-metrics/project-metrics.types";
import type { SideOutcome } from "../side-measurement/side-measurement.types";
import type {
  MeasureBranchArguments,
  SideRequests,
} from "./branch-measurement.types";
import type { Branch } from "@codebase/processes";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Measures the touched projects of both sides at once, each side in its own process.
 */
@Injectable()
/* v8 ignore stop */
export class BranchMeasurementService {
  // 🏗 Dependency Injection

  constructor(private readonly sides: SidesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What each project's two outcomes amount to. The after side failing is all that is said. */
  private pair(
    prepared: PreparedProject[],
    after: SideOutcome[],
    before: SideOutcome[],
  ): ProjectOutcome[] {
    const current = after.values();
    const previous = before.values();

    return prepared.map(({ sides, skipped, target }) => {
      if (sides instanceof Error) {
        return {
          measured: { after: undefined, error: sides },
          skipped,
          target,
        };
      }

      const now: SideOutcome | undefined = current.next().value;
      const then: SideOutcome | undefined =
        sides.before && previous.next().value;

      if (now === undefined || "error" in now) {
        return {
          measured: { after: undefined, error: now?.error },
          skipped,
          target,
        };
      }

      return {
        measured:
          then && "error" in then
            ? { after: now.report, error: then.error }
            : { after: now.report, before: then?.report },
        skipped,
        target,
      };
    });
  }

  /** Reads what a side's process wrote; nothing was asked of a side with no project. */
  private readOutput(
    folder: string,
    side: "after" | "before",
    projects: number,
  ): SideOutcome[] {
    if (projects === 0) {
      return [];
    }

    try {
      const text = readFileSync(
        path.join(folder, `${side}.output.json`),
        "utf8",
      );

      return sideOutputSchema(projects).parse(JSON.parse(text)).outcomes;
    } catch (error: unknown) {
      throw new SideOutputError(side, error);
    }
  }

  /** Runs both sides' processes at once, and reads what they wrote. */
  private async run(
    branch: Branch,
    requests: SideRequests,
  ): Promise<{ after: SideOutcome[]; before: SideOutcome[] }> {
    // Resolved by the package's own name, so source and build both find it.
    const script = createRequire(import.meta.url).resolve(SIDE_SCRIPT);
    const folder = mkdtempSync(path.join(tmpdir(), SIDE_FILES_PREFIX));

    try {
      const results = await this.sides.run({
        branch,
        command: (snapshot) => {
          const side = snapshot === branch.before ? "before" : "after";

          const projects = requests[side];
          const request = path.join(folder, `${side}.request.json`);

          if (projects.length > 0) {
            writeFileSync(request, JSON.stringify({ projects }));
          }

          // This process's own flags, which may name its TypeScript loader.
          return projects.length > 0
            ? [
                process.execPath,
                ...process.execArgv,
                script,
                request,
                path.join(folder, `${side}.output.json`),
              ]
            : undefined;
        },
        // Where this process runs, so relative flags and variables still resolve.
        directory: process.cwd(),
      });

      for (const { stderr, stdout } of [results.before, results.after]) {
        process.stderr.write(`${stdout}${stderr}`);
      }

      return {
        after: this.readOutput(folder, "after", requests.after.length),
        before: this.readOutput(folder, "before", requests.before.length),
      };
    } finally {
      rmSync(folder, { force: true, recursive: true });
    }
  }

  // 🌎 Public Methods

  /** What measuring each prepared project gave, on both sides. */
  async measure({
    branch,
    prepared,
  }: MeasureBranchArguments): Promise<ProjectOutcome[]> {
    const loaded = prepared.flatMap(({ sides }) =>
      sides instanceof Error ? [] : [sides],
    );
    const requests: SideRequests = {
      after: loaded.map(({ after }) => after),
      before: loaded.flatMap(({ before }) => before ?? []),
    };
    // Every project to measure has an after side.
    const { after, before } =
      requests.after.length > 0
        ? await this.run(branch, requests)
        : { after: [], before: [] };

    return this.pair(prepared, after, before);
  }
}
