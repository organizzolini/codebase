import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  ExecutionService,
  GIT_LOCATION_VARIABLES,
  LinksService,
  SIDE_NAMES,
  SidesService,
  SnapshotsService,
} from "@codebase/processes";

import { ComparisonService } from "../../comparison.service";
import { sideOutcomeSchema } from "../side-measurement/side-measurement.constants";

import {
  INDEX_COMMANDS,
  MissingComparedProjectError,
  SIDE_NODE_FLAGS,
  SIDE_PREFIX,
  SIDE_SCRIPT,
  UnmeasuredSideError,
} from "./branch-comparison.constants";

import type { ComparedSide } from "../../comparison.types";
import type {
  SideOutcome,
  SideRequest,
} from "../side-measurement/side-measurement.types";
import type { CompareReferencesArguments } from "./branch-comparison.types";
import type { CallidescopeComparison } from "@callidescope/interface";
import type { Branch, ExchangeResults, Side } from "@codebase/processes";

/**
 * Compares the call stacks of two refs: both are written out, each is measured
 * in its own process, and the two measurements are compared.
 */
@Injectable()
export class BranchComparisonService {
  // 🏗 Dependency Injection

  constructor(
    private readonly comparisonService: ComparisonService,
    private readonly executionService: ExecutionService,
    private readonly linksService: LinksService,
    private readonly sidesService: SidesService,
    private readonly snapshotsService: SnapshotsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Measures both sides at once, each asked for its own workspace root. */
  private async measureSides(args: {
    /** Each renamed file's path after, to the one it had before. */
    addressRenames: readonly (readonly [string, string])[];
    branch: Branch;
    configurationPath: string;
    directories: readonly string[];
    folder: string;
  }): Promise<ExchangeResults<SideOutcome>> {
    const { branch, directories, folder } = args;
    const configurationRoot = path.join(branch.after.directory, folder);

    return this.sidesService.exchange({
      branch,
      nodeFlags: SIDE_NODE_FLAGS,
      outputSchema: sideOutcomeSchema,
      prefix: SIDE_PREFIX,
      requestFor: ({ directory }, side): SideRequest => ({
        addressRenames: side === "before" ? args.addressRenames : [],
        configurationPath: path.join(
          branch.after.directory,
          args.configurationPath,
        ),
        configurationRoot,
        directories,
        workspaceRoot: path.join(directory, folder),
      }),
      // Resolved by the package's own name, so source and build both find it.
      script: createRequire(import.meta.url).resolve(SIDE_SCRIPT),
    });
  }

  /** Makes a side ready to be traced, as the checkout is. */
  private prepare(directory: string, root: string): void {
    const environment = this.executionService.readEnvironmentWithout(
      GIT_LOCATION_VARIABLES,
    );

    // Before the links, which are no part of the side.
    for (const command of INDEX_COMMANDS) {
      this.executionService.requireSuccess(
        this.executionService.execute(["git", "-C", directory, ...command], {
          env: environment,
          replaceEnvironment: true,
        }),
        `git ${command.join(" ")}`,
      );
    }

    this.linksService.link({ directory, root });
  }

  /** Both sides as measured, or one error naming what could not be read. */
  private readStacks(
    outcomes: ExchangeResults<SideOutcome>,
  ): Record<Side, ComparedSide> {
    const failures: string[] = [];
    const absent: (readonly string[])[] = [];
    const read = (side: Side): ComparedSide | undefined => {
      const outcome = outcomes[side];

      if (outcome !== undefined && "callStacks" in outcome) {
        absent.push(outcome.absent);

        return outcome;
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

    // Named or configured: each side lists those it holds no project at.
    const [first = [], second = []] = absent;
    const missing = first.filter((directory) => second.includes(directory));

    if (missing.length > 0) {
      throw new MissingComparedProjectError(missing);
    }

    return { after, before };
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
      this.prepare(branch.before.directory, branch.root);
      this.prepare(branch.after.directory, branch.root);

      // Where the workspace sits in the repository, which each side repeats.
      const folder = path.relative(branch.root, workingDirectory);
      const renames = [...branch.renames].map(
        ([from, to]) =>
          [
            path.posix.relative(folder, from),
            path.posix.relative(folder, to),
          ] as const,
      );
      const outcomes = await this.measureSides({
        addressRenames: renames.map(([from, to]) => [to, from]),
        branch,
        configurationPath: path.relative(
          branch.root,
          path.resolve(workingDirectory, args.configurationPath),
        ),
        directories: args.directories,
        folder,
      });
      const { after, before } = this.readStacks(outcomes);

      return this.comparisonService.compare({
        after,
        before,
        renames: new Map(renames),
      });
    } finally {
      this.snapshotsService.remove(branch);
    }
  }
}
