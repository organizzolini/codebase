import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  FileMovesService,
  ProjectMovesService,
  SidesService,
  SnapshotsService,
} from "@codebase/processes";

import { ComparisonService } from "../../comparison.service";
import { sideOutcomeSchema } from "../side-measurement/side-measurement.constants";

import {
  MissingComparedProjectError,
  NothingComparedError,
  SIDE_PREFIX,
  SIDE_SCRIPT,
} from "./branch-comparison.constants";

import type { ComparedSide } from "../../comparison.types";
import type {
  MeasuredSide,
  SideRequest,
} from "../side-measurement/side-measurement.types";
import type { CompareReferencesArguments } from "./branch-comparison.types";
import type { CallidescopeComparison } from "@callidescope/interface";
import type { Branch, Moves, Side } from "@codebase/processes";

/**
 * Compares the call stacks of two refs: both are written out, each is measured
 * in its own process, and the two measurements are compared.
 */
@Injectable()
export class BranchComparisonService {
  // 🏗 Dependency Injection

  constructor(
    private readonly comparisonService: ComparisonService,
    private readonly fileMovesService: FileMovesService,
    private readonly projectMovesService: ProjectMovesService,
    private readonly sidesService: SidesService,
    private readonly snapshotsService: SnapshotsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Both sides measured at once, each asked for its own workspace root. */
  private async measureSides(args: {
    branch: Branch;
    configurationPath: string;
    directories: readonly string[];
    folder: string;
    /** Each project's folder before the branch, to the one it has after. */
    moves: Moves;
    optionalDirectories: readonly string[];
    /** Each moved file's path before, to the one it has after. */
    renames: Moves;
  }): Promise<Record<Side, ComparedSide>> {
    const { branch, folder, optionalDirectories } = args;
    const directories = [...args.directories, ...optionalDirectories];
    const configurationRoot = path.join(branch.after.directory, folder);

    const outcomes = await this.sidesService.exchange({
      branch,
      outputSchema: sideOutcomeSchema,
      prefix: SIDE_PREFIX,
      requestFor: ({ directory }, side): SideRequest => ({
        addressRenames:
          side === "before"
            ? [...args.renames].flatMap(([from, to]) =>
                to === undefined ? [] : [[to, from] as const],
              )
            : [],
        configurationPath: path.join(
          branch.after.directory,
          args.configurationPath,
        ),
        configurationRoot,
        directories,
        projectMoves: [...args.moves],
        side,
        workspaceRoot: path.join(directory, folder),
      }),
      // Resolved by the package's own name, so source and build both find it.
      script: createRequire(import.meta.url).resolve(SIDE_SCRIPT),
    });
    const sides = this.sidesService.readSides(outcomes, (outcome) =>
      "callStacks" in outcome ? outcome : undefined,
    );
    this.requireProjects(sides, args.optionalDirectories);

    return sides;
  }

  /**
   * Refuses a named or configured directory neither side holds a project at, and sides
   * without any project, which would read as no change.
   */
  private requireProjects(
    { after, before }: Record<Side, MeasuredSide>,
    optionalDirectories: readonly string[],
  ): void {
    const missing = before.absent.filter(
      (directory) =>
        after.absent.includes(directory) &&
        !optionalDirectories.includes(directory),
    );

    if (missing.length > 0) throw new MissingComparedProjectError(missing);

    if (
      [after, before].every((side) => side.callStacks.projectNames.length === 0)
    ) {
      throw new NothingComparedError();
    }
  }

  // 🌎 Public Methods

  /** What the call stacks of two refs differ in. */
  public async compareReferences(
    args: CompareReferencesArguments,
  ): Promise<CallidescopeComparison> {
    const workingDirectory = realpathSync(args.workingDirectory);
    const branch = this.snapshotsService.open({
      base: args.base,
      head: args.head,
      prefix: SIDE_PREFIX,
      workingDirectory,
    });

    // Everything is read inside, since both sides are gone once removed.
    try {
      this.snapshotsService.prepare({ branch, workingDirectory });

      // Where the workspace sits in the repository, which each side repeats.
      const folder = path.relative(branch.root, workingDirectory);
      const moves = this.projectMovesService.pairProjects({
        branch,
        workingDirectory,
      });
      const renames = this.fileMovesService.list({
        branch,
        projectMoves: moves,
        workingDirectory,
      });
      const sides = await this.measureSides({
        branch,
        configurationPath: path.relative(
          branch.root,
          path.resolve(workingDirectory, args.configurationPath),
        ),
        directories: args.directories,
        folder,
        moves,
        optionalDirectories: args.optionalDirectories ?? [],
        renames,
      });

      return this.comparisonService.compare({ ...sides, renames });
    } finally {
      this.snapshotsService.remove(branch);
    }
  }
}
