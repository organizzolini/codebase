import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";
import { logger } from "@nx/devkit";

import type { FindComparedArguments } from "./compared-projects.types";
import type { ResolvedCodometerChanges } from "@codometer/input";

/**
 * Finds the projects `changes.projects.marker` matches, since comparing any other can only fail.
 */
@Injectable()
export class ComparedProjectsService {
  // 🏗 Dependency Injection

  constructor(private readonly configurationService: ConfigurationService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The projects the marker matches, saying which it leaves out. */
  private match(
    { projects: { marker } }: ResolvedCodometerChanges,
    args: FindComparedArguments,
  ): ReadonlySet<string> {
    const { configurationPath, projectRoots, workspaceRoot } = args;
    const matched = new Set(
      projectRoots.filter((root) =>
        readdirSync(path.join(workspaceRoot, root)).some((file) =>
          path.posix.matchesGlob(path.posix.join(root, file), marker),
        ),
      ),
    );
    const left = projectRoots.filter(
      (root) =>
        !matched.has(root) &&
        root !== args.workspaceProject &&
        existsSync(
          path.join(workspaceRoot, root, args.projectConfigurationPath),
        ),
    );

    if (left.length > 0) {
      logger.warn(
        `🌡️ Skipped the codometer compare target of ${left.join(", ")}: no file there matches "${marker}", the \`changes.projects.marker\` of ${configurationPath}.`,
      );
    }

    return matched;
  }

  // 🌎 Public Methods

  /** The projects to compare: undefined where nothing says what a change is, and every one where the configuration cannot be read. */
  async find(
    args: FindComparedArguments,
  ): Promise<ReadonlySet<string> | undefined> {
    const { configurationPath, projectRoots, workspaceRoot } = args;

    try {
      const { changes } = await this.configurationService.loadConfiguration({
        configurationPath: path.join(workspaceRoot, configurationPath),
        isFresh: true,
      });

      if (changes !== undefined) return this.match(changes, args);

      logger.warn(
        `🌡️ Inferred no codometer compare target, as ${configurationPath} declares no \`changes\`.`,
      );

      return undefined;
    } catch (error) {
      logger.warn(
        `🌡️ Kept each codometer compare target, which fails until ${configurationPath} can be read: ${String(error)}`,
      );

      return new Set(projectRoots);
    }
  }
}
