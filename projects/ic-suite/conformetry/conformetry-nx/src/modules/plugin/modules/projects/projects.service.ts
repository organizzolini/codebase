import { existsSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { readJsonFile, readProjectConfiguration } from "@nx/devkit";

import { WorkspaceProjectService } from "@codebase/processes";

import { NX_CONFIGURATION_FILENAME } from "../../../options/options.constants";

import {
  PACKAGE_JSON_FILENAME,
  packageJsonSchema,
  PROJECT_JSON_FILENAME,
  projectJsonSchema,
} from "./projects.constants";

import type { ProjectScope } from "../../../instances/instances.types";
import type {
  FindProjectArguments,
  MatchedProjects,
  ReadProjectArguments,
  ReadProjectsArguments,
} from "./projects.types";

/**
 * Reads the workspace's `nx.json`, and its projects straight from their manifests.
 *
 * Not from the project graph, which some callers cannot build. Sharing one implementation keeps the emitted plugin byte-identical however it was produced.
 */
@Injectable()
export class ProjectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly workspaceProjectService: WorkspaceProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A manifest of the project, comments and all, or nothing when it has none. */
  private readManifest(
    args: ReadProjectArguments & { filename: string },
  ): unknown {
    const filePath = path.resolve(args.workspaceRoot, args.root, args.filename);

    return existsSync(filePath) ? readJsonFile(filePath) : undefined;
  }

  // 🌎 Public Methods

  /**
   * The project of that name, or a refusal from Nx when there is none.
   *
   * Nx reads one that only the tree holds yet.
   */
  public findProject({ name, tree }: FindProjectArguments): ProjectScope {
    const onDisk = this.listWorkspaceProjects(tree.root).find((project) => {
      return project.name === name;
    });

    if (onDisk !== undefined) {
      return onDisk;
    }

    const { root, tags = [] } = readProjectConfiguration(tree, name);

    return { name, root, tags };
  }

  /**
   * Every project in the workspace, sorted by name.
   *
   * A stable order keeps derived output, such as schema choices, the same between runs.
   */
  public listWorkspaceProjects(workspaceRoot: string): ProjectScope[] {
    return this.workspaceProjectService
      .listProjects(workspaceRoot)
      .map((root) => this.readProject({ root, workspaceRoot }))
      .toSorted((left, right) => left.name.localeCompare(right.name));
  }

  /** Reads the workspace's `nx.json`, or nothing when there is none. */
  public readNxConfiguration(workspaceRoot: string): unknown {
    const nxConfigurationPath = path.resolve(
      workspaceRoot,
      NX_CONFIGURATION_FILENAME,
    );

    return existsSync(nxConfigurationPath)
      ? readJsonFile(nxConfigurationPath)
      : undefined;
  }

  /**
   * Reads one project's name and tags, merging its manifests as Nx does: the first name wins; tags
   * add up, `npm:` ones included.
   */
  public readProject(args: ReadProjectArguments): ProjectScope {
    const packageManifest = this.readManifest({
      ...args,
      filename: PACKAGE_JSON_FILENAME,
    });
    const packageJson = packageJsonSchema.parse(packageManifest);
    const projectJson = projectJsonSchema.parse(
      this.readManifest({ ...args, filename: PROJECT_JSON_FILENAME }),
    );
    const packageTags =
      packageManifest === undefined
        ? []
        : [packageJson.private ? "private" : "public", ...packageJson.keywords];

    return {
      name:
        projectJson.name ??
        packageJson.nx.name ??
        packageJson.name ??
        path.posix.basename(args.root).toLowerCase(),
      root: args.root,
      tags: [
        ...new Set([
          ...packageTags.map((tag) => `npm:${tag}`),
          ...packageJson.nx.tags,
          ...projectJson.tags,
        ]),
      ],
    };
  }

  /**
   * The projects whose manifests Nx matched, one a folder, and the rest.
   *
   * Nx matches none that the registration's `exclude` names.
   */
  public async readProjects(
    args: ReadProjectsArguments,
  ): Promise<MatchedProjects> {
    const { workspaceRoot } = args;
    const matched = this.workspaceProjectService.findProjects(args);
    const current =
      await this.workspaceProjectService.listCurrentProjects(workspaceRoot);
    const excluded = current.filter((root) => !matched.includes(root));

    return {
      excludedProjects: excluded.map((root) =>
        this.readProject({ root, workspaceRoot }),
      ),
      projectRoots: [...matched, ...excluded],
      projects: matched.map((root) =>
        this.readProject({ root, workspaceRoot }),
      ),
    };
  }
}
