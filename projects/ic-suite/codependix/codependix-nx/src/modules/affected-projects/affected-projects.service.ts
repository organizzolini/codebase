import { Injectable } from "@nestjs/common";

import { NxService, SnapshotsService } from "@codebase/processes";

import { PROJECT_MANIFEST_SUFFIX } from "./affected-projects.constants";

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
    private readonly snapshotsService: SnapshotsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Affected and deleted project folders since the base. Affected, because dependents' graphs move too.
   */
  public list(args: ListAffectedProjectsArguments): AffectedProjects {
    const { base, deleted } = this.snapshotsService.listDeletions({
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
      formerDirectories: deleted
        .filter((file) => file.endsWith(PROJECT_MANIFEST_SUFFIX))
        .map((file) => file.slice(0, -PROJECT_MANIFEST_SUFFIX.length))
        .toSorted(),
    };
  }
}
