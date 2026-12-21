import { readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ReadmeProjectsService } from "../../readme-projects.service";

import {
  CATALOG_PIN_PATTERN,
  CATALOG_PROTOCOL,
  DEPENDENCY_SECTION_NAMES,
  INTERNAL_PACKAGE_SCOPES,
  WORKSPACE_PROTOCOL_PREFIX,
} from "./catalog-manifests.constants";

import type { PackageManifest } from "./catalog-manifests.types";

/**
 * Reads every workspace manifest and says which dependencies are mis-pinned.
 *
 * Internal packages must be `workspace:*`, and everything else must use a
 * catalog, the default `catalog:` or a named one. A written-out version range
 * is what this prevents, since it puts two projects on two versions of one
 * dependency.
 */
@Injectable()
export class CatalogManifestsService {
  // 🏗 Dependency Injection

  constructor(private readonly readmeProjectsService: ReadmeProjectsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether this dependency names one of this workspace's own packages. */
  private isInternalWorkspaceDependency(dependencyName: string): boolean {
    return INTERNAL_PACKAGE_SCOPES.some((scope) =>
      dependencyName.startsWith(scope),
    );
  }

  // 🌎 Public Methods

  /** Reads and parses one manifest. */
  public readManifest(manifestPath: string): PackageManifest {
    return JSON.parse(readFileSync(manifestPath, "utf8")) as PackageManifest;
  }

  /** Finds every workspace `package.json` the catalog policy covers. */
  public resolveWorkspaceManifestPaths(workspaceRoot: string): string[] {
    return [
      path.join(workspaceRoot, "package.json"),
      ...this.readmeProjectsService
        .resolveWorkspaceProjectPaths(workspaceRoot)
        .map((projectPath) =>
          path.join(workspaceRoot, projectPath, "package.json"),
        ),
    ];
  }

  /** Every mis-pinned dependency in one manifest, in every section. */
  public validateManifestDependencies(
    manifestPath: string,
    manifest: PackageManifest,
  ): string[] {
    const violations: string[] = [];
    const relativeManifestPath = path.relative(process.cwd(), manifestPath);

    for (const sectionName of DEPENDENCY_SECTION_NAMES) {
      for (const [dependencyName, dependencyVersion] of Object.entries(
        manifest[sectionName] ?? {},
      )) {
        const location = `${relativeManifestPath} -> ${sectionName}.${dependencyName}`;

        if (this.isInternalWorkspaceDependency(dependencyName)) {
          if (!dependencyVersion.startsWith(WORKSPACE_PROTOCOL_PREFIX)) {
            violations.push(
              `${location} must use workspace:* (found ${dependencyVersion})`,
            );
          }

          continue;
        }

        if (!CATALOG_PIN_PATTERN.test(dependencyVersion)) {
          violations.push(
            `${location} must use ${CATALOG_PROTOCOL} (found ${dependencyVersion})`,
          );
        }
      }
    }

    return violations;
  }
}
