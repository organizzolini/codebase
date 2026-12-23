import { existsSync, lstatSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import { SourceScopeService } from "../../../measure/modules/source-scope/source-scope.service";
import { DestinationsService } from "../../../run/modules/destinations/destinations.service";
import { ReportService } from "../../../run/modules/report/report.service";
import { BEFORE_BRANCH_PREFIX } from "../../changes.constants";
import { ROOT_PROJECT_NAME } from "../projects/projects.constants";
import { ProjectsService } from "../projects/projects.service";

import type {
  MeasureArguments,
  MeasurementResult,
} from "../../../measure/measure.types";
import type { Project } from "../projects/projects.types";
import type { Branch, ChangedFile } from "../snapshots/snapshots.types";
import type {
  MeasuredProjects,
  MeasureProjectsArguments,
  PreparedProject,
  ProjectOutcome,
  ProjectPair,
  ProjectTarget,
  SideArguments,
} from "./project-metrics.types";
import type { ResolvedCodometerConfiguration } from "@codometer/input";
import type {
  ChangeFailure,
  CodometerReport,
  ProjectMetrics,
  ReportFailure,
} from "@codometer/interface";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Says what to measure of the projects a branch touched, and shapes the measurements.
 */
@Injectable()
/* v8 ignore stop */
export class ProjectMetricsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurations: ConfigurationService,
    private readonly destinations: DestinationsService,
    private readonly projects: ProjectsService,
    private readonly reports: ReportService,
    private readonly sourceScope: SourceScopeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Why a project could not be measured, naming its configuration and no temporary folder. */
  private failureOf(
    branch: Branch,
    target: ProjectTarget,
    { error, isBefore }: { error: unknown; isBefore: boolean },
  ): ChangeFailure {
    const reason = error instanceof Error ? error.message : String(error);
    const prefix = isBefore ? BEFORE_BRANCH_PREFIX : "";

    return {
      project: target.name,
      reason: `${prefix}${this.scrub(branch, target, reason)}`,
      subject: path.relative(branch.root, target.configurationPath),
    };
  }

  /** What could not be measured, under the project's name; what only the side before has says so. */
  private failuresOf(
    project: string,
    before: CodometerReport | undefined,
    after: CodometerReport,
  ): ChangeFailure[] {
    const failures: ChangeFailure[] = [];
    const current = new Set<string>();

    for (const { reason, subject } of after.failures) {
      current.add(subject);
      failures.push({ project, reason, subject });
    }

    for (const { reason, subject } of before?.failures ?? []) {
      if (!current.has(subject)) {
        failures.push({
          project,
          reason: `${BEFORE_BRANCH_PREFIX}${reason}`,
          subject,
        });
      }
    }

    return failures;
  }

  /** The ignore files to read, and the links among them, which are not followed. */
  private ignoreFilesOf(
    branch: Branch,
    target: ProjectTarget,
    { excludeFrom }: ResolvedCodometerConfiguration,
  ): { followed: string[]; skipped: ChangeFailure[] } {
    // Read from the after side alone, so editing one is no change in the code.
    const directory = path.join(branch.after.directory, target.root);
    const followed: string[] = [];
    const skipped: ChangeFailure[] = [];

    for (const name of excludeFrom) {
      const file = path.resolve(directory, name);

      if (lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink()) {
        skipped.push({
          project: target.name,
          reason:
            "is a symbolic link, so it was not followed and nothing it lists was left out.",
          subject: path.relative(directory, file),
        });
      } else {
        followed.push(file);
      }
    }

    return { followed, skipped };
  }

  /** The configuration that measures a project's source, or why it could not be loaded. */
  private async load(
    target: ProjectTarget,
  ): Promise<Error | { configuration: ResolvedCodometerConfiguration }> {
    try {
      const { configurationPath } = target;

      // Configurations come from the checkout, which `--head` need not be.
      if (!existsSync(configurationPath)) {
        return new Error(
          "is in what was compared but not in the checkout, so the project was not measured. Check out the commit `--head` names, or without it add this file to the sparse checkout.",
        );
      }

      const loaded = await this.configurations.loadConfiguration({
        configurationPath,
      });

      return { configuration: this.sourceScope.narrow(loaded) };
    } catch (error: unknown) {
      return error instanceof Error ? error : new Error(String(error));
    }
  }

  /** Pairs each project of the after side with its folder before: where its marker was renamed from, else the same one. */
  private pairProjects(
    files: ChangedFile[],
    sides: { after: Project[]; before: Project[] },
    marker: string,
  ): ProjectPair[] {
    const renamedFrom = new Map<string, string>();

    for (const { after, before } of files) {
      if (
        after !== undefined &&
        before !== undefined &&
        path.matchesGlob(after, marker) &&
        path.matchesGlob(before, marker) &&
        path.posix.dirname(after) !== path.posix.dirname(before)
      ) {
        renamedFrom.set(path.posix.dirname(after), path.posix.dirname(before));
      }
    }

    const sources = new Set(renamedFrom.values());
    const stayed = new Set(
      sides.before.map(({ root }) => root).filter((root) => !sources.has(root)),
    );

    return sides.after.map((project) => ({
      after: project,
      before:
        renamedFrom.get(project.root) ??
        (stayed.has(project.root) ? project.root : undefined),
    }));
  }

  /** One side's report, naming no temporary folder. */
  private reportOf(
    branch: Branch,
    target: ProjectTarget,
    measurement: MeasurementResult,
  ): CodometerReport {
    const report = this.reports.build(measurement);
    const failures: ReportFailure[] = [];

    for (const failure of report.failures) {
      failures.push({
        ...failure,
        reason: this.scrub(branch, target, failure.reason),
        subject: this.scrub(branch, target, failure.subject),
      });
    }

    return { ...report, failures };
  }

  /** Takes the temporary folders and the checkout out of a sentence, leaving its paths relative. */
  private scrub(
    { after, before, root }: Branch,
    target: ProjectTarget,
    text: string,
  ): string {
    return [
      path.join(after.directory, target.root),
      path.join(before.directory, target.before ?? target.root),
      after.directory,
      before.directory,
      root,
    ].reduce((scrubbed, directory) => this.takeOut(scrubbed, directory), text);
  }

  /** The projects holding a changed file on either side. A file in no configured project counts for the root. */
  private selectTargets(args: MeasureProjectsArguments): ProjectTarget[] {
    const { branch, configurationPath, settings } = args;
    const { configuration, marker } = settings.projects;
    const sides = {
      after: this.projects.list(branch.after, marker),
      before: this.projects.list(branch.before, marker),
    };
    const pairs = this.pairProjects(branch.files, sides, marker);
    const targets = new Map<string, ProjectTarget>();

    const cover = (pair: ProjectPair | undefined): void => {
      const root = pair?.after.root ?? ".";
      const own = path.join(branch.root, root, configuration);
      // One only the compared commit holds is still the project's, so loading it says so.
      const isConfigured =
        existsSync(own) ||
        branch.after.paths.includes(path.posix.join(root, configuration));
      const target =
        pair && root !== "." && isConfigured
          ? {
              before: pair.before,
              configurationPath: own,
              name: pair.after.name,
              root,
            }
          : {
              before: ".",
              configurationPath,
              name: ROOT_PROJECT_NAME,
              root: ".",
            };

      targets.set(target.root, target);
    };

    for (const { after, before } of branch.files) {
      if (after !== undefined) {
        const holder = this.projects.locate(sides.after, after);
        cover(pairs.find((pair) => pair.after === holder));
      }

      if (before !== undefined) {
        const holder = this.projects.locate(sides.before, before);
        const pair =
          holder && pairs.find((each) => each.before === holder.root);

        // A deleted project's row says it is gone, so it gets no metrics.
        if (holder === undefined || pair !== undefined) {
          cover(pair);
        }
      }
    }

    return [...targets.values()].toSorted((left, right) =>
      left.name.localeCompare(right.name),
    );
  }

  /** How to measure one side of a project as `codometer measure` would, leaving out what it writes itself. */
  private sideArguments(args: SideArguments): MeasureArguments {
    const { branch, configuration, target } = args;
    const directory = path.join(args.side.directory, args.root);
    const { destinations } = this.destinations.resolveDestinations({
      configuration,
      options: {},
      workingDirectory: directory,
    });

    return {
      commandDirectory: path.join(branch.root, target.root),
      configuration,
      outputPaths: this.destinations.listOutputPaths({
        destinations,
        workingDirectory: directory,
      }),
      workingDirectory: directory,
    };
  }

  /** How to measure both sides of a project, or why it cannot be, and what is left unread. */
  private sidesOf(
    branch: Branch,
    target: ProjectTarget,
    outcome: Awaited<ReturnType<ProjectMetricsService["load"]>>,
  ): Omit<PreparedProject, "target"> {
    if (outcome instanceof Error) {
      return { sides: outcome, skipped: [] };
    }

    let skipped: PreparedProject["skipped"] = [];

    try {
      const ignored = this.ignoreFilesOf(branch, target, outcome.configuration);
      const configuration = {
        ...outcome.configuration,
        excludeFrom: ignored.followed,
      };
      const shared = { branch, configuration, target };
      skipped = ignored.skipped;

      const after = this.sideArguments({
        ...shared,
        root: target.root,
        side: branch.after,
      });
      const before =
        target.before === undefined
          ? undefined
          : this.sideArguments({
              ...shared,
              root: target.before,
              side: branch.before,
            });

      return { sides: { after, before }, skipped };
    } catch (error: unknown) {
      return {
        sides: error instanceof Error ? error : new Error(String(error)),
        skipped,
      };
    }
  }

  /** Makes paths under a folder relative, where one starts and names that folder. The filesystem's root stays. */
  private takeOut(text: string, directory: string): string {
    if (path.parse(directory).root === directory) {
      return text;
    }

    const literal = directory.replaceAll(
      /[$()*+.?[\\\]^{|}]/g,
      String.raw`\$&`,
    );
    const start = String.raw`(?<=file://|^|[^\p{L}\p{N}_.\-/\\])`;
    // A full stop ends a sentence unless a name goes on after it.
    const end = String.raw`(?![\p{L}\p{N}_\-]|\.[\p{L}\p{N}_])`;
    const separator = String.raw`[/\\]`;

    return text.replaceAll(
      new RegExp(`${start}${literal}(?:(${separator})|${end})`, "gu"),
      (_, slash: string | undefined) => (slash === undefined ? "." : ""),
    );
  }

  // 🌎 Public Methods

  /** Turns what was measured into a row for each project, and what could not be measured. */
  collectMetrics(branch: Branch, outcomes: ProjectOutcome[]): MeasuredProjects {
    const failures: ChangeFailure[] = [];
    const metrics: ProjectMetrics[] = [];

    for (const { measured, skipped, target } of outcomes) {
      failures.push(...skipped);

      try {
        if (measured.after === undefined) {
          throw measured.error;
        }

        const after = this.reportOf(branch, target, measured.after);
        const before =
          measured.before && this.reportOf(branch, target, measured.before);

        failures.push(...this.failuresOf(target.name, before, after));
        metrics.push({ after, before, project: target.name });

        // The current numbers stand; only the old side is lost.
        if ("error" in measured) {
          failures.push(
            this.failureOf(branch, target, {
              error: measured.error,
              isBefore: true,
            }),
          );
        }
      } catch (error: unknown) {
        failures.push(
          this.failureOf(branch, target, { error, isBefore: false }),
        );
      }
    }

    return { failures, metrics };
  }

  /** The touched projects, each with what its configuration says to measure on either side. */
  async prepare(args: MeasureProjectsArguments): Promise<PreparedProject[]> {
    const loaded = await Promise.all(
      this.selectTargets(args).map(async (target) => ({
        outcome: await this.load(target),
        target,
      })),
    );

    return loaded.map(({ outcome, target }) => ({
      ...this.sidesOf(args.branch, target, outcome),
      target,
    }));
  }
}
