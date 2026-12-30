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
  isolateNxEnvironment,
  refuseEmptySelection,
  SIDE_NODE_FLAGS,
  SIDE_PREFIX,
  SIDE_SCRIPT,
  unionMatches,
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
    asked: Pick<SideRequest, "directories" | "selection">,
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
          directories:
            side === "after"
              ? asked.directories
              : this.pathsBefore(branch, args, asked.directories),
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

  /** Each side measured over the folders, or one error naming what could not be. */
  private async measureSides(
    branch: Branch,
    args: CompareReferencesArguments,
    directories: readonly string[],
  ): Promise<Record<Side, CodependixMeasurement>> {
    return this.readSides(
      await this.askSides(branch, args, { directories }),
      (outcome) => ("measurement" in outcome ? outcome.measurement : undefined),
    );
  }

  /** The folders as the before side holds them, a moved one under its old path. */
  private pathsBefore(
    branch: Branch,
    args: CompareReferencesArguments,
    directories: readonly string[],
  ): string[] {
    const folder = path.relative(branch.root, args.workingDirectory);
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

  /** What each side answered, or one error naming what could not be read. */
  private readSides<Value>(
    outcomes: ExchangeResults<SideOutcome>,
    pick: (outcome: SideOutcome) => undefined | Value,
  ): Record<Side, Value> {
    const failures: string[] = [];
    const read = (side: Side): undefined | Value => {
      const outcome = outcomes[side];
      const value = outcome === undefined ? undefined : pick(outcome);

      if (value === undefined) {
        const failure =
          outcome !== undefined && "failure" in outcome
            ? outcome.failure
            : undefined;
        failures.push(
          `❌ ${SIDE_NAMES[side]} could not be measured: ${String(failure)}`,
        );
      }

      return value;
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

  /**
   * The folders `--projects` and `--tags` name on either side, under the head's paths; none for no selection. Both sides then cover them all.
   */
  private async selectDirectories(
    branch: Branch,
    args: CompareReferencesArguments,
  ): Promise<string[]> {
    const { formerDirectories = [], tags } = args;
    const projects = [
      ...(args.projects === undefined ? [] : [args.projects]),
      ...formerDirectories,
    ];

    if (projects.length === 0 && tags === undefined) return [];

    const matches = this.readSides(
      await this.askSides(branch, args, {
        directories: [],
        selection: { projects: projects.join(","), tags },
      }),
      (outcome) => ("matches" in outcome ? outcome.matches : undefined),
    );
    return unionMatches(
      matches,
      this.renamesFrom(
        branch.renames,
        path.relative(branch.root, args.workingDirectory),
      ),
      formerDirectories,
    );
  }

  // 🌎 Public Methods

  /** The dependencies and cycles the head has that the base lacks, and the reverse. */
  public async compareReferences(
    args: CompareReferencesArguments,
  ): Promise<CodependixComparison> {
    refuseEmptySelection(args);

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
      for (const { directory } of [branch.before, branch.after]) {
        this.snapshotsService.prepare({ directory, root: branch.root });
      }

      const directories = await this.selectDirectories(branch, located);
      const measurements = await this.measureSides(
        branch,
        located,
        directories,
      );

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
