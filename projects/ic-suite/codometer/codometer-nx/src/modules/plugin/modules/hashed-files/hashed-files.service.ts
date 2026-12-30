import { existsSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { readJsonFile } from "@nx/devkit";
import { getTargetInputs } from "@nx/devkit/internal";

import { WORKSPACE_TOKEN } from "./hashed-files.constants";

import type { NamedInputs } from "../../plugin.types";
import type {
  InputPattern,
  ListMissingArguments,
  ManifestNamedInputs,
} from "./hashed-files.types";

/**
 * Says which files a target does not hash, whose changes would go unnoticed.
 */
@Injectable()
export class HashedFilesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the deepest project over a file is this one. */
  private isOwned(
    file: string,
    { projectRoot, projectRoots }: ListMissingArguments,
  ): boolean {
    const [owner] = projectRoots
      .filter((root) => root === "." || file.startsWith(`${root}/`))
      .toSorted((left, right) => right.length - left.length);

    return owner === projectRoot;
  }

  /** The patterns among the inputs, named ones expanded by Nx itself. A workspace one leaves nothing out. */
  private listPatterns(args: ListMissingArguments): InputPattern[] {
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

    return selfInputs.flatMap((pattern) => {
      const isExcluded = pattern.startsWith("!");
      const isWorkspace = pattern.includes(WORKSPACE_TOKEN);

      return isExcluded && isWorkspace
        ? []
        : {
            glob: pattern
              .slice(isExcluded ? 1 : 0)
              .replace(WORKSPACE_TOKEN, "")
              .replace(
                "{projectRoot}/",
                projectRoot === "." ? "" : `${projectRoot}/`,
              ),
            isExcluded,
            isWorkspace,
          };
    });
  }

  /** The named inputs a project's manifests give it, over those of `nx.json`. */
  private readNamedInputs({
    projectRoot,
    workspaceRoot,
  }: ListMissingArguments): NamedInputs {
    const [packageJson, projectJson] = ["package.json", "project.json"].map(
      (manifest): ManifestNamedInputs => {
        const file = path.join(workspaceRoot, projectRoot, manifest);

        return existsSync(file) ? readJsonFile<ManifestNamedInputs>(file) : {};
      },
    );

    return { ...packageJson?.nx?.namedInputs, ...projectJson?.namedInputs };
  }

  // 🌎 Public Methods

  /** The files no input matches: every one when Nx cannot say, since hashing a file twice costs nothing. */
  listMissing(files: readonly string[], args: ListMissingArguments): string[] {
    try {
      const patterns = this.listPatterns(args);
      const matches = (file: string, { glob }: InputPattern): boolean =>
        path.posix.matchesGlob(file, glob);

      return files.filter((file) => {
        const own = patterns.filter(
          ({ isWorkspace }) => !isWorkspace && this.isOwned(file, args),
        );

        return !(
          patterns.some(
            (pattern) => pattern.isWorkspace && matches(file, pattern),
          ) ||
          // One `!` wins over every other pattern of the project, wherever it stands.
          (own.some(
            (pattern) => !pattern.isExcluded && matches(file, pattern),
          ) &&
            !own.some(
              (pattern) => pattern.isExcluded && matches(file, pattern),
            ))
        );
      });
    } catch {
      return [...files];
    }
  }
}
