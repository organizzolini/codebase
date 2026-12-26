import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  SIDE_NAMES,
  SidesService,
  SnapshotsService,
} from "@codebase/processes";

import { followProject } from "../../comparison.constants";
import { ComparisonService } from "../../comparison.service";
import { sideOutcomeSchema } from "../side-measurement/side-measurement.constants";

import {
  MissingComparedProjectError,
  nameFolder,
  NoComparedProjectError,
  SIDE_PREFIX,
  SIDE_SCRIPT,
  UnmeasuredSideError,
} from "./branch-comparison.constants";

import type {
  SideOutcome,
  SideRequest,
} from "../side-measurement/side-measurement.types";
import type {
  ComparedDirectories,
  CompareReferencesArguments,
} from "./branch-comparison.types";
import type { Branch, ExchangeResults, Side } from "@codebase/processes";
import type {
  CoinagerieComparison,
  CoinagerieMeasurement,
} from "@coinagerie/interface";

/**
 * Compares the vocabulary of two refs: both are written out, each is measured
 * in its own process, with its own configuration, and the two are compared.
 */
@Injectable()
export class BranchComparisonService {
  // 🏗 Dependency Injection

  constructor(
    private readonly comparisonService: ComparisonService,
    private readonly sidesService: SidesService,
    private readonly snapshotsService: SnapshotsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Runs the side script for both sides at once, each on its own workspace. */
  private async askSides(
    branch: Branch,
    args: CompareReferencesArguments,
    directories: Record<Side, readonly string[]>,
  ): Promise<ExchangeResults<SideOutcome>> {
    const folder = path.relative(branch.root, args.workingDirectory);

    return this.sidesService.exchange({
      branch,
      outputSchema: sideOutcomeSchema,
      prefix: SIDE_PREFIX,
      requestFor: ({ directory }, side): SideRequest => ({
        directories: directories[side],
        projectConfigurationPath: args.projectConfigurationPath,
        // "Also in" names head's projects, compared or not.
        shouldListOthers: side === "after",
        workspaceRoot: path.join(directory, folder),
      }),
      // Resolved by the package's own name, so source and build both find it.
      script: createRequire(import.meta.url).resolve(SIDE_SCRIPT),
    });
  }

  /** Makes both written sides runnable, then measures and compares them. */
  private async compareBranch(
    branch: Branch,
    args: CompareReferencesArguments,
  ): Promise<CoinagerieComparison> {
    for (const { directory } of [branch.before, branch.after]) {
      this.snapshotsService.prepare({ directory, root: branch.root });
    }

    const renames = this.renamesFrom(branch, args.workingDirectory);
    const { after, before, former } = this.directoriesBySide(renames, args);
    const outcomes = await this.askSides(branch, args, {
      after: [...after, ...former],
      before: [...before, ...former],
    });
    const sides = this.requireProjects(
      this.readSides(outcomes),
      { after, before, former },
      args.projectConfigurationPath,
    );

    return this.comparisonService.compare({ ...sides, renames });
  }

  /**
   * The named folders as each side holds them, a moved one under its old
   * path, and those projects left.
   */
  private directoriesBySide(
    renames: ReadonlyMap<string, string>,
    {
      directories = [],
      formerDirectories = [],
      workingDirectory,
    }: CompareReferencesArguments,
  ): ComparedDirectories {
    const backwards = new Map(
      [...renames].map(([before, after]) => [after, before]),
    );
    const after = directories.map((directory) =>
      nameFolder(workingDirectory, directory),
    );

    return {
      after,
      before: after.map((directory) => followProject(directory, backwards)),
      former: formerDirectories.map((directory) =>
        nameFolder(workingDirectory, directory),
      ),
    };
  }

  /** What each side measured, or one error naming what could not be read. */
  private readSides(
    outcomes: ExchangeResults<SideOutcome>,
  ): Record<Side, CoinagerieMeasurement> {
    const failures: string[] = [];
    const read = (side: Side): CoinagerieMeasurement | undefined => {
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

  /** Git's renames as told from the working directory's place. */
  private renamesFrom(
    branch: Branch,
    workingDirectory: string,
  ): Map<string, string> {
    const folder = path.relative(branch.root, workingDirectory);
    const fromFolder = (file: string): string =>
      path.relative(folder, file).replaceAll("\\", "/");

    return new Map(
      [...branch.renames].map(([before, after]) => [
        fromFolder(before),
        fromFolder(after),
      ]),
    );
  }

  /** Refuses a named folder, or a configuration path, that neither side holds a project at. */
  private requireProjects(
    sides: Record<Side, CoinagerieMeasurement>,
    directories: ComparedDirectories,
    projectConfigurationPath: string,
  ): Record<Side, CoinagerieMeasurement> {
    const roots = {
      after: new Set(sides.after.projects.map(({ root }) => root)),
      before: new Set(sides.before.projects.map(({ root }) => root)),
    };
    const missing = directories.after.filter(
      (directory, index) =>
        !roots.after.has(directory) &&
        !roots.before.has(String(directories.before[index])),
    );

    if (missing.length > 0) {
      throw new MissingComparedProjectError(missing);
    }

    // A mistyped path would otherwise read as two sides with nothing to change.
    if (
      roots.before.size === 0 &&
      roots.after.size === 0 &&
      directories.former.length === 0
    ) {
      throw new NoComparedProjectError(projectConfigurationPath);
    }

    return sides;
  }

  // 🌎 Public Methods

  /** The words the head has that the base lacks, moved, or redefined. */
  async compareReferences(
    args: CompareReferencesArguments,
  ): Promise<CoinagerieComparison> {
    const workingDirectory = realpathSync(args.workingDirectory);
    const branch = this.snapshotsService.open({
      base: args.base,
      head: args.head,
      prefix: SIDE_PREFIX,
      workingDirectory,
    });

    try {
      return await this.compareBranch(branch, { ...args, workingDirectory });
    } finally {
      this.snapshotsService.remove(branch);
    }
  }
}
