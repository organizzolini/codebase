import path from "node:path";

import {
  ConfigurationService,
  InputError,
  missingDirectoryError,
} from "@conformetry/configuration";
import { resolveParentDirectory } from "@conformetry/generation";
import { Injectable } from "@nestjs/common";
import { getProjects, readProjectConfiguration } from "@nx/devkit";

import { InstancesService } from "../instances/instances.service";
import { ScopeService } from "../scope/scope.service";

import {
  DIRECTORY_INPUT_NAME,
  MODULE_INPUT_NAME,
  PARENT_INPUT_NAME,
  PROJECT_INPUT_NAME,
  TYPE_INPUT_NAME,
} from "./paths.constants";
import {
  findModulePath,
  inferModuleParentPath,
  matchesSegments,
} from "./paths.utilities";

import type {
  AllowedDirectories,
  ResolveGenerationPathArguments,
} from "./paths.types";
import type { Instance } from "@conformetry/configuration";
import type { Tree } from "@nx/devkit";

/**
 * Decides where a generator writes, by reading the workspace it writes into.
 *
 * Layout is inferred from the projects and module folders that already exist, rather than from a configured convention that could go stale.
 */
@Injectable()
export class PathsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly instancesService: InstancesService,
    private readonly configurationService: ConfigurationService,
    private readonly scopeService: ScopeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Refuses a destination the generator's instances are not found in. */
  private assertDirectoryAllowed(args: {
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
        return this.matchesDirectoryPattern({
          directory: relativeDirectory,
          pattern,
        });
      })
    ) {
      return;
    }

    throw new InputError(
      `Generator ${args.generatorName} cannot generate into ${relativeDirectory === "" ? "the workspace root" : relativeDirectory}. Allowed directories: ${args.allowedDirectories.patterns.join(", ")}.`,
    );
  }

  /**
   * Locates a named module, refusing one the project does not have.
   *
   * A made-up path would scatter stray directories.
   */
  private async requireModulePath(args: {
    configurationPath: string;
    generatorName: string | undefined;
    instances: Instance[];
    moduleName: string;
    projectName: string;
    projectRootPath: string;
    tree: Tree;
    workspaceRoot: string;
  }): Promise<string> {
    const modulePath =
      findModulePath({
        instances: args.instances,
        moduleName: args.moduleName,
      }) ?? (await this.resolveNestedModulePath(args));

    if (modulePath === undefined) {
      throw new Error(
        `Project ${args.projectName} has no module named ${args.moduleName}. Generate the module first, or name one of its existing modules.`,
      );
    }

    return modulePath;
  }

  /**
   * Places a new unit beneath an existing one of the generator's scope.
   *
   * Refuses a generator with no scope, since there is no root to search.
   */
  private async requireParentPath(args: {
    configurationPath: string;
    generatorName: string | undefined;
    parentName: string;
    projectRootPath: string;
    tree: Tree;
    workspaceRoot: string;
  }): Promise<string> {
    const scopedDirectory = await this.resolveScopedDirectory({
      configurationPath: args.configurationPath,
      generatorName: args.generatorName,
    });

    if (scopedDirectory === undefined) {
      throw new Error(
        `Generator ${args.generatorName} has no scoped directory, so it cannot place ${args.parentName}'s children. Give the generator instances under one folder, or pass --directory.`,
      );
    }

    return this.resolveParentPath({
      parent: args.parentName,
      scopeRoot: path.join(args.projectRootPath, scopedDirectory),
      tree: args.tree,
      workspaceRoot: args.workspaceRoot,
    });
  }

  /**
   * The directories a generator's untagged instance globs point into.
   *
   * Each glob's parent is where new instances may go.
   */
  private async resolveAllowedDirectories(args: {
    configurationPath: string;
    generatorName: string | undefined;
  }): Promise<AllowedDirectories | undefined> {
    if (args.generatorName === undefined) {
      return undefined;
    }

    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );
    const patterns = (
      configuration.find((generator) => {
        return generator.name === args.generatorName;
      })?.instances ?? []
    )
      .filter((group) => !this.configurationService.isProjectScoped(group))
      .flatMap((group) => group.patterns ?? []);

    return patterns.length === 0
      ? undefined
      : {
          // A literal path names one known instance rather than a place new
          // ones may go, so only a glob turns the list into a restriction.
          enforced: patterns.some((pattern) => pattern.includes("*")),
          patterns: [
            ...new Set(patterns.map((pattern) => path.posix.dirname(pattern))),
          ],
        };
  }

  /** Resolves a caller-named destination, refusing one not allowed. */
  private resolveExplicitDirectory(args: {
    allowedDirectories: AllowedDirectories | undefined;
    explicitDirectory: string;
    generatorName: string | undefined;
    workspaceRoot: string;
  }): string {
    const directory = path.resolve(args.workspaceRoot, args.explicitDirectory);

    this.assertDirectoryAllowed({
      allowedDirectories: args.allowedDirectories,
      directory,
      generatorName: args.generatorName,
      workspaceRoot: args.workspaceRoot,
    });

    return directory;
  }

  /**
   * The folder a `parent` or `module` input names, if either is given.
   *
   * `parent` is where a new unit nests; `module` is an existing module to add files to.
   */
  private async resolveNamedUnitPath(
    args: ResolveGenerationPathArguments & {
      instances: Instance[];
      projectName: string;
      projectRootPath: string;
    },
  ): Promise<string | undefined> {
    const parentName = args.inputs[PARENT_INPUT_NAME];
    const moduleName = args.inputs[MODULE_INPUT_NAME];

    const shared = {
      configurationPath: args.configurationPath,
      generatorName: args.generatorName,
      projectRootPath: args.projectRootPath,
      tree: args.tree,
      workspaceRoot: args.workspaceRoot,
    };

    if (parentName !== undefined) {
      return await this.requireParentPath({ ...shared, parentName });
    }

    return moduleName === undefined
      ? undefined
      : await this.requireModulePath({
          ...shared,
          instances: args.instances,
          moduleName,
          projectName: args.projectName,
        });
  }

  /**
   * Looks a module up beside the instances, nested under the scoped directory.
   *
   * The scoped directory's own name, such as `components`, is the folder a nested module sits in.
   */
  private async resolveNestedModulePath(args: {
    configurationPath: string;
    generatorName: string | undefined;
    moduleName: string;
    projectRootPath: string;
    tree: Tree;
    workspaceRoot: string;
  }): Promise<string | undefined> {
    const scopedDirectory = await this.resolveScopedDirectory({
      configurationPath: args.configurationPath,
      generatorName: args.generatorName,
    });

    return scopedDirectory === undefined
      ? undefined
      : path.dirname(
          this.resolveParentPath({
            parent: args.moduleName,
            scopeRoot: path.join(args.projectRootPath, scopedDirectory),
            tree: args.tree,
            workspaceRoot: args.workspaceRoot,
          }),
        );
  }

  /**
   * Places a new project by its type.
   *
   * Refuses without a type, rather than writing to the workspace root.
   */
  private resolveNewProjectPath(args: {
    allowedDirectories: AllowedDirectories | undefined;
    generatorName: string | undefined;
    tree: Tree;
    type: string | undefined;
    workspaceRoot: string;
  }): string {
    const [firstAllowed] = args.allowedDirectories?.patterns ?? [];

    if (args.type === undefined && firstAllowed !== undefined) {
      return path.resolve(
        args.workspaceRoot,
        this.staticDirectoryPrefix(firstAllowed),
      );
    }

    if (args.type === undefined) {
      throw missingDirectoryError({
        generatorName: args.generatorName,
        hint: "Or declare a type input on the generator, so the project is placed beside the others of its type.",
      });
    }

    const directory = path.resolve(
      args.workspaceRoot,
      this.resolveTypeDirectoryPath({ tree: args.tree, type: args.type }) ??
        args.type,
    );

    this.assertDirectoryAllowed({
      allowedDirectories: args.allowedDirectories,
      directory,
      generatorName: args.generatorName,
      workspaceRoot: args.workspaceRoot,
    });

    return directory;
  }

  /**
   * Finds the folder a new unit goes in, beneath an existing unit of the scope.
   *
   * Reads through the tree, so a unit generated earlier in the same run is found.
   */
  private resolveParentPath(args: {
    parent: string;
    scopeRoot: string;
    tree: Tree;
    workspaceRoot: string;
  }): string {
    const resolved = resolveParentDirectory({
      parent: args.parent,
      reader: {
        children: (directory) => args.tree.children(directory),
        isFile: (filePath) => args.tree.isFile(filePath),
      },
      scopeRoot: path
        .relative(args.workspaceRoot, args.scopeRoot)
        .split(path.sep)
        .join("/"),
    });

    return path.resolve(args.workspaceRoot, resolved);
  }

  /** Places an instance inside an existing project: scope first, then layout. */
  private async resolveProjectParentPath(args: {
    configurationPath: string;
    generatorName: string | undefined;
    instances: Instance[];
    projectRootPath: string;
  }): Promise<string> {
    const scopedDirectory = await this.resolveScopedDirectory({
      configurationPath: args.configurationPath,
      generatorName: args.generatorName,
    });

    if (scopedDirectory !== undefined) {
      return path.join(args.projectRootPath, scopedDirectory);
    }

    return (
      inferModuleParentPath({
        instances: args.instances,
        projectRootPath: args.projectRootPath,
      }) ?? args.projectRootPath
    );
  }

  /**
   * The folder a generator's scope places new instances in, if it names one.
   *
   * Preferred over inference, since the scope states where instances belong.
   */
  private async resolveScopedDirectory(args: {
    configurationPath: string;
    generatorName: string | undefined;
  }): Promise<string | undefined> {
    if (args.generatorName === undefined) {
      return undefined;
    }

    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );
    const definition = configuration.find((generator) => {
      return generator.name === args.generatorName;
    });

    return definition === undefined
      ? undefined
      : this.scopeService.resolveScopedDirectory(definition.instances);
  }

  /**
   * Finds the workspace directory where projects of a type already live.
   *
   * `type: "packages"` resolves to wherever packages live.
   */
  private resolveTypeDirectoryPath(args: {
    tree: Tree;
    type: string;
  }): string | undefined {
    for (const [, configuration] of getProjects(args.tree)) {
      const [firstSegment] = configuration.root.split("/");

      if (firstSegment === args.type) {
        return firstSegment;
      }
    }

    return undefined;
  }

  // 🌎 Public Methods

  /**
   * Whether a workspace-relative directory is one a pattern admits.
   *
   * `*` matches part of one folder name, while `**` matches any number of folders.
   */
  public matchesDirectoryPattern(args: {
    directory: string;
    pattern: string;
  }): boolean {
    return matchesSegments({
      directorySegments: path.posix.normalize(args.directory).split("/"),
      patternSegments: args.pattern.split("/"),
    });
  }

  /**
   * Resolves the directory a generator's template tree is laid over.
   *
   * Throws for a new project given neither directory nor type.
   */
  public async resolveGenerationPath(
    args: ResolveGenerationPathArguments,
  ): Promise<string> {
    const allowedDirectories = await this.resolveAllowedDirectories({
      configurationPath: args.configurationPath,
      generatorName: args.generatorName,
    });
    const explicitDirectory = args.inputs[DIRECTORY_INPUT_NAME];

    if (explicitDirectory !== undefined) {
      return this.resolveExplicitDirectory({
        allowedDirectories,
        explicitDirectory,
        generatorName: args.generatorName,
        workspaceRoot: args.workspaceRoot,
      });
    }

    const projectName = args.inputs[PROJECT_INPUT_NAME];

    if (projectName === undefined) {
      return this.resolveNewProjectPath({
        allowedDirectories,
        generatorName: args.generatorName,
        tree: args.tree,
        type: args.inputs[TYPE_INPUT_NAME],
        workspaceRoot: args.workspaceRoot,
      });
    }

    const project = readProjectConfiguration(args.tree, projectName);
    const projectRootPath = path.resolve(args.workspaceRoot, project.root);
    const instances = await this.instancesService.findProjectInstances({
      configurationPath: args.configurationPath,
      project: {
        name: projectName,
        root: project.root,
        tags: project.tags ?? [],
      },
      workspaceRoot: args.workspaceRoot,
    });
    const unitPath = await this.resolveNamedUnitPath({
      ...args,
      instances,
      projectName,
      projectRootPath,
    });

    if (unitPath !== undefined) {
      return unitPath;
    }

    return await this.resolveProjectParentPath({
      configurationPath: args.configurationPath,
      generatorName: args.generatorName,
      instances,
      projectRootPath,
    });
  }

  /** The folder a pattern points at before its first wildcard segment. */
  public staticDirectoryPrefix(pattern: string): string {
    const segments = pattern.split("/");
    const globIndex = segments.findIndex((segment) => segment.includes("*"));

    return (globIndex === -1 ? segments : segments.slice(0, globIndex)).join(
      "/",
    );
  }
}
