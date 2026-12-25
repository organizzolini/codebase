import { createRequire } from "node:module";

import { Injectable } from "@nestjs/common";

import { SidesService } from "@codebase/processes";

import { sideOutputSchema } from "../side-measurement/side-measurement.constants";

import { SIDE_FILES_PREFIX, SIDE_SCRIPT } from "./branch-measurement.constants";

import type {
  PreparedProject,
  ProjectOutcome,
} from "../project-metrics/project-metrics.types";
import type {
  SideOutcome,
  SideProject,
} from "../side-measurement/side-measurement.types";
import type {
  MeasureBranchArguments,
  SideRequests,
} from "./branch-measurement.types";
import type { Snapshot } from "@codebase/processes";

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
    const projectsOf = (snapshot: Snapshot): SideProject[] =>
      requests[snapshot === branch.before ? "before" : "after"];
    const { after, before } = await this.sides.exchange({
      branch,
      output: (snapshot) => sideOutputSchema(projectsOf(snapshot).length),
      prefix: SIDE_FILES_PREFIX,
      request: (snapshot) => {
        const projects = projectsOf(snapshot);

        return projects.length > 0 ? { projects } : undefined;
      },
      // Resolved by the package's own name, so source and build both find it.
      script: createRequire(import.meta.url).resolve(SIDE_SCRIPT),
    });

    return this.pair(prepared, after?.outcomes ?? [], before?.outcomes ?? []);
  }
}
