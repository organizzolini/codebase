import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import {
  MISSING_PROJECT_CONFIGURATION_MESSAGE,
  ProgramConfigurationError,
} from "../program/program.constants";

import {
  ROOT_PROJECT_NAME,
  SKIPPED_FOLDER_NAMES,
  TEST_FILE_PATTERN,
} from "./workspace.constants";

import type {
  DiscoverProjectsArguments,
  FileFilter,
  WalkImportedProjectClosureArguments,
  WorkspaceProject,
} from "./workspace.types";

/** Finds the projects a run traces, and says which one owns a file. */
@Injectable()
export class WorkspaceService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(WorkspaceService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Collects every directory holding a file at `projectTsconfigPath`, nested ones included.
   * The project's root is that directory, never the folder the file sits in.
   */
  private findProjectDirectories(
    args: DiscoverProjectsArguments,
    directory: string = args.workspaceRoot,
  ): string[] {
    const nested = readdirSync(directory, { withFileTypes: true })
      .filter(
        (entry) =>
          entry.isDirectory() && !this.isSkippedFolder(entry.name, args),
      )
      .flatMap((entry) =>
        this.findProjectDirectories(args, path.join(directory, entry.name)),
      );

    return existsSync(path.join(directory, args.projectTsconfigPath))
      ? [
          this.toWorkspaceRelative({
            absolutePath: directory,
            workspaceRoot: args.workspaceRoot,
          }),
          ...nested,
        ]
      : nested;
  }

  /**
   * True when a project's root is a path-segment prefix of a file's path; the empty
   * root contains every file.
   */
  private isContainedByRoot(args: {
    root: string;
    workspaceRelativePath: string;
  }): boolean {
    return (
      args.root === "" ||
      args.workspaceRelativePath === args.root ||
      args.workspaceRelativePath.startsWith(`${args.root}/`)
    );
  }

  /** True when an exclusion already names the project's own tsconfig. */
  private isExcludedProject(args: {
    configurationPath: string;
    fileFilter: FileFilter | undefined;
    workspaceRoot: string;
  }): boolean {
    return (
      args.fileFilter?.isExcluded(
        this.toWorkspaceRelative({
          absolutePath: args.configurationPath,
          workspaceRoot: args.workspaceRoot,
        }),
      ) === true
    );
  }

  // 🌎 Public Methods

  /**
   * Resolves the project directories a run will trace. Named directories are trusted,
   * and one with no file at `projectTsconfigPath` ends the run. An excluded project is
   * flagged, not dropped.
   */
  public discoverProjects(args: DiscoverProjectsArguments): WorkspaceProject[] {
    const roots =
      args.directories.length > 0
        ? args.directories.map((directory) =>
            this.toWorkspaceRelative({
              absolutePath: path.resolve(args.workspaceRoot, directory),
              workspaceRoot: args.workspaceRoot,
            }),
          )
        : this.findProjectDirectories(args);

    const projects: WorkspaceProject[] = [];

    for (const root of roots) {
      const configurationPath = path.join(
        args.workspaceRoot,
        root,
        args.projectTsconfigPath,
      );

      const isExcluded = this.isExcludedProject({
        configurationPath,
        fileFilter: args.fileFilter,
        workspaceRoot: args.workspaceRoot,
      });

      if (isExcluded) {
        this.logger.debug("🔬 Skipped an excluded project", undefined, {
          root,
        });
      } else if (!existsSync(configurationPath)) {
        throw new ProgramConfigurationError({
          configurationPath,
          messages: [MISSING_PROJECT_CONFIGURATION_MESSAGE],
        });
      }

      projects.push({
        configurationPath,
        isExcluded,
        name: root || ROOT_PROJECT_NAME,
        root,
      });
    }

    // Sorted so that a report's per-project rows — and anything else keyed
    // off this order — read the same on every run, rather than however the
    // filesystem happened to enumerate directories this time.
    return projects.toSorted((first, second) =>
      first.name.localeCompare(second.name),
    );
  }

  /**
   * True when other projects' calls are traced into a project, which an excluded one and the
   * root, holding every other, are not.
   */
  public isClosureDestination(project: WorkspaceProject): boolean {
    return project.root !== "" && !project.isExcluded;
  }

  /** True for a folder a whole-workspace scan never enters. */
  public isSkippedFolder(
    folderName: string,
    {
      skipsHiddenFolders = true,
    }: Pick<DiscoverProjectsArguments, "skipsHiddenFolders">,
  ): boolean {
    return (
      SKIPPED_FOLDER_NAMES.has(folderName) ||
      (folderName.startsWith(".") && skipsHiddenFolders)
    );
  }

  /** True when a path names a test file, or lies in a folder that holds tests. */
  public isTestFile(filePath: string, testFolders: readonly string[]): boolean {
    const folders = new Set(filePath.split("/").slice(0, -1));

    return (
      TEST_FILE_PATTERN.test(filePath) ||
      testFolders.some((folder) => folders.has(folder))
    );
  }

  /**
   * Names the traced project whose root most narrowly contains a file, or
   * `undefined` when none does.
   */
  public resolveOwningProject(args: {
    projects: readonly WorkspaceProject[];
    workspaceRelativePath: string;
  }): undefined | WorkspaceProject {
    let owner: undefined | WorkspaceProject;

    for (const project of args.projects) {
      if (
        !this.isContainedByRoot({
          root: project.root,
          workspaceRelativePath: args.workspaceRelativePath,
        })
      ) {
        continue;
      }

      if (owner === undefined || project.root.length > owner.root.length) {
        owner = project;
      }
    }

    return owner;
  }

  /** Rewrites an absolute path as workspace-relative with POSIX separators. */
  public toWorkspaceRelative(args: {
    absolutePath: string;
    workspaceRoot: string;
  }): string {
    return path
      .relative(args.workspaceRoot, args.absolutePath)
      .split(path.sep)
      .join("/");
  }

  /**
   * Walks the projects a starting set's imports transitively reach, asking
   * `resolveProjectFiles` about each exactly once.
   */
  public walkImportedProjectClosure(
    args: WalkImportedProjectClosureArguments,
  ): void {
    const reached = new Set<string>();
    let pending = args.startingProjects;

    while (pending.length > 0) {
      const next: WorkspaceProject[] = [];

      for (const project of pending) {
        if (reached.has(project.name)) {
          continue;
        }

        reached.add(project.name);

        for (const workspaceRelativePath of args.resolveProjectFiles(project)) {
          const owner = this.resolveOwningProject({
            projects: args.workspaceProjects,
            workspaceRelativePath,
          });

          if (
            owner !== undefined &&
            !reached.has(owner.name) &&
            this.isClosureDestination(owner)
          ) {
            next.push(owner);
          }
        }
      }

      pending = next;
    }
  }
}
