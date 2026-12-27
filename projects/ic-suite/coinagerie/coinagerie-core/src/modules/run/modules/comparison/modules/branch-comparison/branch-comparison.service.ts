import { existsSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  ProjectMovesService,
  SidesService,
  SnapshotsService,
} from "@codebase/processes";

import { projectOf } from "../../../measurement/measurement.constants";
import { ComparisonService } from "../../comparison.service";
import { sideOutcomeSchema } from "../side-measurement/side-measurement.constants";

import {
  MissingComparedProjectError,
  nameFolder,
  NoComparedProjectError,
  SIDE_PREFIX,
  SIDE_SCRIPT,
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
    private readonly projectMovesService: ProjectMovesService,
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
    directories: Partial<Record<Side, readonly string[]>>,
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

  /**
   * The named folders as each side holds them, a moved project's named by
   * either of its folders, and those projects left.
   */
  private directoriesBySide(
    branch: Branch,
    moves: ReadonlyMap<string, string>,
    {
      directories = [],
      formerDirectories = [],
      projectConfigurationPath,
      workingDirectory,
    }: CompareReferencesArguments,
  ): ComparedDirectories {
    const workspaceRoot = path.join(
      branch.after.directory,
      path.relative(branch.root, workingDirectory),
    );
    const after = directories.map((directory) => {
      const named = nameFolder(workingDirectory, directory);

      return existsSync(
        path.join(workspaceRoot, named, projectConfigurationPath),
      )
        ? named
        : (moves.get(named) ?? named);
    });

    return {
      after,
      before: after.map((directory) =>
        this.projectMovesService.findFolderBefore(directory, moves),
      ),
      former: formerDirectories.map((directory) =>
        nameFolder(workingDirectory, directory),
      ),
    };
  }

  /** The words of each side, over the folders named or every project. */
  private async measureSides(
    branch: Branch,
    args: CompareReferencesArguments,
    moves: ReadonlyMap<string, string>,
  ): Promise<Record<Side, CoinagerieMeasurement>> {
    const directories = this.directoriesBySide(branch, moves, args);
    const { after, before, former } = directories;
    const isEveryProject = after.length === 0 && former.length === 0;
    const outcomes = await this.askSides(
      branch,
      args,
      isEveryProject
        ? {}
        : {
            after: [...after, ...former],
            before: [
              ...before.filter((directory) => directory !== undefined),
              ...former,
            ],
          },
    );
    const sides = this.sidesService.readSides(outcomes, (outcome) =>
      "measurement" in outcome ? outcome.measurement : undefined,
    );

    this.requireProjects(sides, directories, args.projectConfigurationPath);

    return sides;
  }

  /** Refuses a named folder, or a configuration path, that neither side holds a project at. */
  private requireProjects(
    sides: Record<Side, CoinagerieMeasurement>,
    directories: ComparedDirectories,
    projectConfigurationPath: string,
  ): void {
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
  }

  // 🌎 Public Methods

  /** The words the head has that the base lacks, moved, or redefined. */
  async compareReferences(
    args: CompareReferencesArguments,
  ): Promise<CoinagerieComparison> {
    const workingDirectory = realpathSync(args.workingDirectory);
    const located = { ...args, workingDirectory };
    const branch = this.snapshotsService.open({
      base: args.base,
      head: args.head,
      prefix: SIDE_PREFIX,
      workingDirectory,
    });

    try {
      for (const { directory } of [branch.before, branch.after]) {
        this.snapshotsService.prepare({ directory, root: branch.root });
      }

      const moves = this.projectMovesService.pairProjects({
        branch,
        projectOf: (file) => projectOf(file, args.projectConfigurationPath),
        workingDirectory,
      });
      const sides = await this.measureSides(branch, located, moves);

      return this.comparisonService.compare({ ...sides, moves });
    } finally {
      this.snapshotsService.remove(branch);
    }
  }
}
