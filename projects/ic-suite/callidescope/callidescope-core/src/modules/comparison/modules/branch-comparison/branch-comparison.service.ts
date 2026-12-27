import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  ProjectMovesService,
  SidesService,
  SnapshotsService,
} from "@codebase/processes";

import { ComparisonService } from "../../comparison.service";
import { FileMovesService } from "../file-moves/file-moves.service";
import { sideOutcomeSchema } from "../side-measurement/side-measurement.constants";

import {
  MissingComparedProjectError,
  SIDE_NODE_FLAGS,
  SIDE_PREFIX,
  SIDE_SCRIPT,
} from "./branch-comparison.constants";

import type { ComparedSide } from "../../comparison.types";
import type { SideRequest } from "../side-measurement/side-measurement.types";
import type { CompareReferencesArguments } from "./branch-comparison.types";
import type { CallidescopeComparison } from "@callidescope/interface";
import type { Branch, Side } from "@codebase/processes";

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
    moves: ReadonlyMap<string, string>;
    /** Each moved file's path before, to the one it has after. */
    renames: ReadonlyMap<string, string>;
  }): Promise<Record<Side, ComparedSide>> {
    const { branch, directories, folder } = args;
    const configurationRoot = path.join(branch.after.directory, folder);

    const outcomes = await this.sidesService.exchange({
      branch,
      nodeFlags: SIDE_NODE_FLAGS,
      outputSchema: sideOutcomeSchema,
      prefix: SIDE_PREFIX,
      requestFor: ({ directory }, side): SideRequest => ({
        addressRenames:
          side === "before"
            ? [...args.renames].map(([from, to]) => [to, from])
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
    this.requireProjects(sides);

    return sides;
  }

  /** Refuses a named or configured directory neither side holds a project at. */
  private requireProjects({
    after,
    before,
  }: Record<Side, { readonly absent: readonly string[] }>): void {
    const missing = before.absent.filter((directory) =>
      after.absent.includes(directory),
    );

    if (missing.length > 0) throw new MissingComparedProjectError(missing);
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
      for (const { directory } of [branch.before, branch.after]) {
        this.snapshotsService.prepare({ directory, root: branch.root });
      }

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
        renames,
      });

      return this.comparisonService.compare({ ...sides, renames });
    } finally {
      this.snapshotsService.remove(branch);
    }
  }
}
