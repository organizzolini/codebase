import { existsSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { FileChangesService, NxService } from "@codebase/processes";

import type {
  AffectedProjects,
  ListAffectedProjectsArguments,
} from "./affected-projects.types";

/**
 * Lists the projects a branch affects, for one comparison to cover them all. Nx names those the branch kept or added, git those that lost a configuration.
 */
@Injectable()
export class AffectedProjectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly nxService: NxService,
    private readonly fileChangesService: FileChangesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The folder a deleted file was a project's configuration of, if it was one. */
  private toFormerDirectory(file: string, configuration: string): string[] {
    return file === configuration || file.endsWith(`/${configuration}`)
      ? [path.posix.join(file.slice(0, -configuration.length), ".")]
      : [];
  }

  // 🌎 Public Methods

  /** Affected project folders, and those that lost a configuration, since the base. */
  public list(args: ListAffectedProjectsArguments): AffectedProjects {
    const { base, deleted } = this.fileChangesService.list({
      base: args.base,
      head: args.head,
      workingDirectory: args.workspaceRoot,
    });
    const affected = this.nxService.listAffected({
      base,
      head: args.head,
      target: args.target,
    });
    const configuration = path.posix.normalize(args.projectConfigurationPath);

    return {
      base,
      directories: affected
        .map(({ directory }) => directory)
        // The project standing for the workspace may have no configuration of its own.
        .filter((directory) =>
          existsSync(path.join(args.workspaceRoot, directory, configuration)),
        )
        .toSorted(),
      formerDirectories: deleted
        .flatMap((file) => this.toFormerDirectory(file, configuration))
        .toSorted(),
    };
  }
}
