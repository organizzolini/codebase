import { existsSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { readJsonFile } from "@nx/devkit";
import { getTargetInputs } from "@nx/devkit/internal";

import type { NamedInputs } from "../../plugin.types";
import type {
  IsHashedArguments,
  ManifestNamedInputs,
} from "./hashed-files.types";

/**
 * Says whether a target hashes a file of its project, so that a restored copy never replaces a newer one.
 */
@Injectable()
export class HashedFilesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the deepest project over a file is this one. */
  private isOwned({
    file,
    projectRoot,
    projectRoots,
  }: IsHashedArguments): boolean {
    const [owner] = projectRoots
      .filter((root) => root === "." || file.startsWith(`${root}/`))
      .toSorted((left, right) => right.length - left.length);

    return owner === projectRoot;
  }

  /** The project's patterns among the inputs, named ones expanded by Nx itself. */
  private listPatterns(args: IsHashedArguments): string[] {
    const { inputs, namedInputs, projectRoot } = args;
    const { selfInputs } = getTargetInputs(
      { namedInputs },
      {
        data: {
          namedInputs: this.readNamedInputs(args),
          root: projectRoot,
          targets: { measure: { inputs: [...inputs] } },
        },
        name: projectRoot,
        type: "lib",
      },
      "measure",
    );

    return selfInputs.map((pattern) =>
      pattern.replace(
        "{projectRoot}/",
        projectRoot === "." ? "" : `${projectRoot}/`,
      ),
    );
  }

  /** The named inputs a project's manifests give it, over those of `nx.json`. */
  private readNamedInputs({
    projectRoot,
    workspaceRoot,
  }: IsHashedArguments): NamedInputs {
    const [packageJson, projectJson] = ["package.json", "project.json"].map(
      (manifest): ManifestNamedInputs => {
        const file = path.join(workspaceRoot, projectRoot, manifest);

        return existsSync(file) ? readJsonFile<ManifestNamedInputs>(file) : {};
      },
    );

    return { ...packageJson?.nx?.namedInputs, ...projectJson?.namedInputs };
  }

  // 🌎 Public Methods

  /** Whether the inputs match the file. False when Nx cannot say, since hashing a file twice costs nothing. */
  isHashed(args: IsHashedArguments): boolean {
    if (!this.isOwned(args)) return false;

    try {
      const patterns = this.listPatterns(args);
      const matches = (pattern: string): boolean =>
        path.posix.matchesGlob(args.file, pattern);

      // One `!` wins over every other pattern, wherever it stands.
      return (
        patterns.some(
          (pattern) => !pattern.startsWith("!") && matches(pattern),
        ) &&
        !patterns.some(
          (pattern) => pattern.startsWith("!") && matches(pattern.slice(1)),
        )
      );
    } catch {
      return false;
    }
  }
}
