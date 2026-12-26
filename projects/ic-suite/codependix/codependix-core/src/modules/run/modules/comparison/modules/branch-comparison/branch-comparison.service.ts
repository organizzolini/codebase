import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  LinksService,
  SIDE_NAMES,
  SidesService,
  SnapshotsService,
} from "@codebase/processes";

import { followProject } from "../../comparison.constants";
import { ComparisonService } from "../../comparison.service";
import { sideOutcomeSchema } from "../side-measurement/side-measurement.constants";

import {
  MissingComparedProjectError,
  SIDE_PREFIX,
  SIDE_SCRIPT,
  UnmeasuredSideError,
} from "./branch-comparison.constants";

import type {
  SideOutcome,
  SideRequest,
} from "../side-measurement/side-measurement.types";
import type { CompareReferencesArguments } from "./branch-comparison.types";
import type { Branch, ExchangeResults, Side } from "@codebase/processes";
import type {
  CodependixComparison,
  CodependixMeasurement,
} from "@codependix/interface";

/**
 * Compares the dependencies of two refs: both are written out, each is measured
 * in its own process, and the two measurements are compared.
 */
@Injectable()
export class BranchComparisonService {
  // 🏗 Dependency Injection

  constructor(
    private readonly comparisonService: ComparisonService,
    private readonly linksService: LinksService,
    private readonly sidesService: SidesService,
    private readonly snapshotsService: SnapshotsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Where the before side holds the configuration, if it holds it at all. */
  private findOwnConfiguration(
    branch: Branch,
    configuration: string,
  ): string | undefined {
    const [before] = [...branch.renames].find(
      ([, after]) => after === configuration,
    ) ?? [configuration];

    return branch.before.paths.includes(before) ? before : undefined;
  }

  /** Measures both sides at once, each asked for its own workspace root. */
  private async measureSides(
    branch: Branch,
    args: CompareReferencesArguments,
  ): Promise<ExchangeResults<SideOutcome>> {
    const folder = path.relative(branch.root, args.workingDirectory);
    const configuration = path.relative(
      args.workingDirectory,
      path.resolve(args.workingDirectory, args.configurationPath),
    );

    const own = this.findOwnConfiguration(
      branch,
      path.posix.join(folder, configuration),
    );

    return this.sidesService.exchange({
      branch,
      outputSchema: sideOutcomeSchema,
      prefix: SIDE_PREFIX,
      requestFor: ({ directory }, side): SideRequest => {
        const after = path.join(branch.after.directory, folder, configuration);

        return {
          configurationPath: after,
          directories: this.namedOn(side, branch, args),
          ownConfigurationPath:
            side === "before" && own !== undefined
              ? path.join(directory, own)
              : undefined,
          workspaceRoot: path.join(directory, folder),
        };
      },
      // Resolved by the package's own name, so source and build both find it.
      script: createRequire(import.meta.url).resolve(SIDE_SCRIPT),
    });
  }

  /** The named folders as a side holds them, a moved one under its old path before. */
  private namedOn(
    side: Side,
    branch: Branch,
    args: CompareReferencesArguments,
  ): string[] {
    const folder = path.relative(branch.root, args.workingDirectory);
    const directories = args.directories.map((directory) =>
      path
        .relative(
          args.workingDirectory,
          path.resolve(args.workingDirectory, directory),
        )
        .replaceAll("\\", "/"),
    );

    if (side === "after") return directories;

    const backwards = new Map(
      [...this.renamesFrom(branch.renames, folder)].map(([before, after]) => [
        after,
        before,
      ]),
    );

    return directories.map((root) =>
      followProject({ name: root, root }, backwards),
    );
  }

  /** Makes each side ready to be measured, as the checkout is. */
  private prepareSides({ after, before, root }: Branch): void {
    // Made a repository before the links, which are no part of a side.
    for (const { directory } of [before, after]) {
      this.snapshotsService.initialize(directory);
      this.linksService.link({ directory, root });
    }
  }

  /** Both sides as measured, or one error naming what could not be read. */
  private readMeasurements(
    outcomes: ExchangeResults<SideOutcome>,
  ): Record<Side, CodependixMeasurement> {
    const failures: string[] = [];
    const read = (side: Side): CodependixMeasurement | undefined => {
      const outcome = outcomes[side];

      if (outcome !== undefined && "measurement" in outcome) {
        return outcome.measurement;
      }

      failures.push(
        `❌ ${SIDE_NAMES[side]} could not be measured: ${String(outcome?.failure)}`,
      );

      return undefined;
    };
    const before = read("before");
    const after = read("after");

    if (before === undefined || after === undefined) {
      throw new UnmeasuredSideError(failures);
    }

    return { after, before };
  }

  /** Git's renames as told from the working directory's place in the repository. */
  private renamesFrom(
    renames: Branch["renames"],
    folder: string,
  ): Map<string, string> {
    const fromFolder = (file: string): string =>
      path.relative(folder, file).replaceAll("\\", "/");

    return new Map(
      [...renames].map(([before, after]) => [
        fromFolder(before),
        fromFolder(after),
      ]),
    );
  }

  /** Refuses a named folder neither side found a project at. */
  private requireProjects(
    measurements: Record<Side, CodependixMeasurement>,
    branch: Branch,
    args: CompareReferencesArguments,
  ): void {
    const sides: readonly Side[] = ["after", "before"];
    const roots = new Set(
      sides.flatMap((side) => {
        const held = new Set(
          measurements[side].projects.map(({ root }) => root),
        );

        return this.namedOn(side, branch, args).flatMap((root, index) =>
          held.has(root) ? [index] : [],
        );
      }),
    );
    const absent = this.namedOn("after", branch, args).filter(
      (_root, index) => !roots.has(index),
    );

    if (absent.length > 0) throw new MissingComparedProjectError(absent);
  }

  // 🌎 Public Methods

  /** The dependencies and cycles the head has that the base lacks, and the reverse. */
  public async compareReferences(
    args: CompareReferencesArguments,
  ): Promise<CodependixComparison> {
    const located = {
      ...args,
      workingDirectory: realpathSync(args.workingDirectory),
    };
    const branch = this.snapshotsService.open({
      base: args.base,
      head: args.head,
      prefix: SIDE_PREFIX,
      workingDirectory: located.workingDirectory,
    });

    try {
      this.prepareSides(branch);

      const measurements = this.readMeasurements(
        await this.measureSides(branch, located),
      );
      this.requireProjects(measurements, branch, located);

      return this.comparisonService.compare({
        ...measurements,
        renames: this.renamesFrom(
          branch.renames,
          path.relative(branch.root, located.workingDirectory),
        ),
      });
    } finally {
      this.snapshotsService.remove(branch);
    }
  }
}
