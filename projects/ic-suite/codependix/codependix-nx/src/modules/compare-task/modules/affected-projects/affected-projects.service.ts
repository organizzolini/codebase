import { Injectable } from "@nestjs/common";

import { FileChangesService, NxService } from "@codebase/processes";

import { PROJECT_FILE_FOLDER } from "./affected-projects.constants";

import type {
  AffectedProjects,
  ListAffectedProjectsArguments,
} from "./affected-projects.types";

/**
 * Lists the projects a branch affects, for one comparison to cover them all. Nx names those the branch kept or added, git those it deleted.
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

  // 🌎 Public Methods

  /**
   * Affected and deleted project folders since the base. Affected, because dependents' graphs move too.
   */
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

    return {
      base,
      directories: affected.map(({ directory }) => directory).toSorted(),
      formerDirectories: [
        ...new Set(
          deleted.flatMap(
            (file) => PROJECT_FILE_FOLDER.exec(file)?.groups?.["folder"] ?? [],
          ),
        ),
      ].toSorted(),
    };
  }
}
