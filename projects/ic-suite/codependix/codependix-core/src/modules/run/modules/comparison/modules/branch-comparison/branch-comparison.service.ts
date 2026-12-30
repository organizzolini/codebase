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
  isolateNxEnvironment,
  refuseEmptySelection,
  SIDE_NODE_FLAGS,
  SIDE_PREFIX,
  SIDE_SCRIPT,
  unionMatches,
} from "./branch-comparison.constants";

import type {
  SideOutcome,
  SideRequest,
} from "../side-measurement/side-measurement.types";
import type { CompareReferencesArguments } from "./branch-comparison.types";
import type { Branch, ExchangeResults, Moves, Side } from "@codebase/processes";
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
    private readonly fileMovesService: FileMovesService,
    private readonly projectMovesService: ProjectMovesService,
    private readonly sidesService: SidesService,
    private readonly snapshotsService: SnapshotsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Runs the side script for both sides at once, each on its own workspace root. */
  private async askSides(
    branch: Branch,
    args: CompareReferencesArguments,
    asked: Pick<SideRequest, "selection"> & {
      directories: Partial<Record<Side, readonly string[]>>;
    },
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
      // `@nx/devkit` fixes its root when first loaded, so each side starts with it.
      environmentFor: ({ directory }, environment) =>
        isolateNxEnvironment(
          environment,
          path.join(realpathSync(directory), folder),
        ),
      nodeFlags: SIDE_NODE_FLAGS,
      outputSchema: sideOutcomeSchema,
      prefix: SIDE_PREFIX,
      requestFor: ({ directory }, side): SideRequest => {
        const after = path.join(branch.after.directory, folder, configuration);

        return {
          configurationPath: after,
          directories: asked.directories[side],
          ownConfigurationPath:
            side === "before" && own !== undefined
              ? path.join(directory, own)
              : undefined,
          selection: asked.selection,
          workspaceRoot: path.join(directory, folder),
        };
      },
      // Resolved by the package's own name, so source and build both find it.
      script: createRequire(import.meta.url).resolve(SIDE_SCRIPT),
    });
  }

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

  /** Each side measured over the folders, a moved one under its old path before. */
  private async measureSides(
    branch: Branch,
    args: CompareReferencesArguments,
    moves: Moves,
  ): Promise<Record<Side, CodependixMeasurement>> {
    const outcomes = await this.askSides(branch, args, {
      directories: await this.selectDirectories(branch, args, moves),
    });

    return this.sidesService.readSides(outcomes, (outcome) =>
      "measurement" in outcome ? outcome.measurement : undefined,
    );
  }

  /**
   * The folders each side covers: those `--projects` and `--tags` name on either, where that side has them. None given covers every project.
   */
  private async selectDirectories(
    branch: Branch,
    args: CompareReferencesArguments,
    moves: Moves,
  ): Promise<Partial<Record<Side, string[]>>> {
    const { formerDirectories = [], tags } = args;
    const projects = [
      ...(args.projects === undefined ? [] : [args.projects]),
      ...formerDirectories,
    ];

    if (projects.length === 0 && tags === undefined) return {};

    const outcomes = await this.askSides(branch, args, {
      directories: {},
      selection: { projects: projects.join(","), tags },
    });
    const matches = this.sidesService.readSides(outcomes, (outcome) =>
      "matches" in outcome ? outcome.matches : undefined,
    );

    const { after, before } = unionMatches(matches, moves, formerDirectories);
    const former = after.map((root) =>
      this.projectMovesService.findFolderBefore(root, moves),
    );

    return {
      after,
      before: [...before, ...former.filter((root) => root !== undefined)],
    };
  }

  // 🌎 Public Methods

  /** The dependencies and cycles the head has that the base lacks, and the reverse. */
  public async compareReferences(
    args: CompareReferencesArguments,
  ): Promise<CodependixComparison> {
    refuseEmptySelection(args);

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
        workingDirectory,
      });
      const sides = await this.measureSides(branch, located, moves);

      return this.comparisonService.compare({
        ...sides,
        moves,
        renames: this.fileMovesService.list({
          branch,
          projectMoves: moves,
          workingDirectory,
        }),
      });
    } finally {
      this.snapshotsService.remove(branch);
    }
  }
}
