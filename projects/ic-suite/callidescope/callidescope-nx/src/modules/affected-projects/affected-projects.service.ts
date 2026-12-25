import { existsSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@callidescope/input";
import { Injectable } from "@nestjs/common";

import { NxService, SnapshotsService } from "@codebase/processes";

import { HeadNotCheckedOutError } from "./affected-projects.constants";

import type {
  AffectedProjects,
  ListAffectedProjectsArguments,
} from "./affected-projects.types";
import type { Deletions } from "@codebase/processes";

/**
 * Lists the projects a branch affects, for one comparison to cover them all. Nx names those the branch kept or added, git those it deleted.
 */
@Injectable()
export class AffectedProjectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly nxService: NxService,
    private readonly snapshotsService: SnapshotsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The base and the deleted files, refusing a head Nx cannot list projects for. */
  private listDeletions(args: ListAffectedProjectsArguments): Deletions {
    const deletions = this.snapshotsService.listDeletions({
      base: args.base,
      head: args.head,
      workingDirectory: args.workspaceRoot,
    });

    if (args.head !== undefined && !deletions.isHeadCheckedOut) {
      throw new HeadNotCheckedOutError(args.head);
    }

    return deletions;
  }

  /** Where each project keeps its tsconfig, which marks a directory as holding a program. */
  private async readProgramPath(configurationPath: string): Promise<string> {
    const { configuration } =
      await this.configurationService.loadConfigurationFile({
        configurationPath,
      });

    return this.configurationService.requireProjectTsconfigPath(
      configuration.projectTsconfigPath,
      "the workspace configuration",
    );
  }

  // 🌎 Public Methods

  /** The affected and deleted directories holding a program, since the branch left the base. */
  public async list(
    args: ListAffectedProjectsArguments,
  ): Promise<AffectedProjects> {
    const { base, deleted } = this.listDeletions(args);
    const affected = this.nxService.listAffected({
      base,
      head: args.head,
      target: args.target,
    });
    const programPath = await this.readProgramPath(
      path.resolve(args.workspaceRoot, args.configurationPath),
    );
    const suffix = `/${programPath}`;
    const directories = [
      // A project with no program, the workspace's own included, is on neither side.
      ...affected
        .map((project) => project.directory)
        .filter((directory) =>
          existsSync(path.join(args.workspaceRoot, directory, programPath)),
        ),
      ...deleted
        .filter((file) => file.endsWith(suffix))
        .map((file) => file.slice(0, -suffix.length)),
    ];

    return { base, directories: [...new Set(directories)].toSorted() };
  }
}
