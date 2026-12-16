import path from "node:path";

import { InstanceDiscoveryDirectoriesService } from "@conformetry/core";
import { InputError } from "@conformetry/interface";
import { Injectable } from "@nestjs/common";

import type { AllowedDirectories } from "../../paths.types";

/**
 * Judges a destination directory against the patterns a generator's instances use.
 *
 * The matching itself is conformetry-core's, so a directory is admitted here exactly as instance discovery would find an instance in it.
 */
@Injectable()
export class PatternsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly instanceDiscoveryDirectoriesService: InstanceDiscoveryDirectoriesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Refuses a destination the generator's instances are not found in. */
  public assertDirectoryAllowed(args: {
    allowedDirectories: AllowedDirectories | undefined;
    directory: string;
    generatorName: string | undefined;
    workspaceRoot: string;
  }): void {
    if (args.allowedDirectories?.enforced !== true) {
      return;
    }

    const relativeDirectory = path
      .relative(args.workspaceRoot, args.directory)
      .split(path.sep)
      .join("/");

    if (
      args.allowedDirectories.patterns.some((pattern) => {
        return this.instanceDiscoveryDirectoriesService.matchesDirectoryPattern(
          {
            directory: relativeDirectory,
            pattern,
          },
        );
      })
    ) {
      return;
    }

    throw new InputError(
      `Generator ${args.generatorName} cannot generate into ${relativeDirectory === "" ? "the workspace root" : relativeDirectory}. Allowed directories: ${args.allowedDirectories.patterns.join(", ")}.`,
    );
  }
}
