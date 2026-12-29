import { existsSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { TypescriptProjectConfigurationError } from "../../typescript.constants";

import type { ProjectFolder } from "../../../project-files/project-files.types";
import type {
  TypescriptConfiguration,
  TypescriptProject,
  TypescriptProjectProgram,
} from "../../typescript.types";

/**
 * Discovers the workspace's TypeScript projects and builds the `ts.Program`s of each one.
 *
 * Any project with a tsconfig at the configured path is a candidate, since no Nx tag is read.
 * The compiler options come from that file, so module resolution matches `tsc`.
 */
@Injectable()
export class TypescriptProjectService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a file is beneath any of a list of folders. */
  private isBeneath(fileName: string, folders: readonly string[]): boolean {
    for (const folder of folders) {
      if (path.normalize(fileName).startsWith(path.join(folder, path.sep))) {
        return true;
      }
    }

    return false;
  }

  /** The configurations one references within a project's folder. */
  private listReferences(
    { absoluteRoot, nestedRoots = [] }: TypescriptProject,
    configurationPath: string,
    references: readonly ts.ProjectReference[] = [],
  ): string[] {
    const listed: string[] = [];

    for (const reference of references) {
      const referenced = ts.resolveProjectReferencePath(reference);

      if (
        this.isBeneath(referenced, [absoluteRoot]) &&
        !this.isBeneath(referenced, nestedRoots)
      ) {
        if (!existsSync(referenced)) {
          throw new TypescriptProjectConfigurationError({
            configurationPath,
            messages: [`it references ${referenced}, which does not exist`],
          });
        }

        listed.push(referenced);
      }
    }

    return listed;
  }

  /**
   * Reads one configuration, following the `extends` chain. The file name is
   * passed so diagnostics point at the right file.
   */
  private parseConfiguration(tsconfigPath: string): ts.ParsedCommandLine {
    const sourceFile = ts.readJsonConfigFile(tsconfigPath, (fileName) =>
      ts.sys.readFile(fileName),
    );

    return ts.parseJsonSourceFileConfigFileContent(
      sourceFile,
      ts.sys,
      path.dirname(tsconfigPath),
      undefined,
      tsconfigPath,
    );
  }

  // 🌎 Public Methods

  /**
   * Builds a program for each of a project's configurations, reading neither imports, which are
   * resolved without it, nor files of projects beneath.
   */
  buildProgram(project: TypescriptProject): TypescriptProjectProgram {
    const { nestedRoots = [] } = project;
    const listed = new Set<string>();
    const programs = this.readConfigurations(project).map(
      ({ errors, fileNames, options, tsconfigPath }) => {
        if (errors.length > 0) {
          throw new TypescriptProjectConfigurationError({
            configurationPath: tsconfigPath,
            messages: errors.map((diagnostic) =>
              ts.flattenDiagnosticMessageText(diagnostic.messageText, " "),
            ),
          });
        }

        const rootNames = fileNames.filter(
          (fileName) =>
            !listed.has(fileName) && !this.isBeneath(fileName, nestedRoots),
        );
        for (const fileName of rootNames) listed.add(fileName);
        const host = ts.createCompilerHost(options, true);

        return {
          host,
          options,
          program: ts.createProgram({
            host,
            options: { ...options, noResolve: true },
            rootNames,
          }),
        };
      },
    );

    return { programs, project };
  }

  /** Describes a project, given the path of its tsconfig under its folder. */
  describeProject(
    { absoluteRoot, name, nestedRoots }: ProjectFolder,
    projectTsconfigPath: string,
  ): TypescriptProject {
    return {
      absoluteRoot,
      name,
      nestedRoots,
      tsconfigPath: path.join(absoluteRoot, projectTsconfigPath),
    };
  }

  /**
   * Keeps Nx projects with a tsconfig at `projectTsconfigPath` under their root, in input order,
   * which callers sort by name.
   */
  discoverProjects(
    projects: ProjectFolder[],
    projectTsconfigPath: string,
  ): TypescriptProject[] {
    return projects
      .filter((project) =>
        existsSync(path.join(project.absoluteRoot, projectTsconfigPath)),
      )
      .map((project) => this.describeProject(project, projectTsconfigPath));
  }

  /**
   * A project's configuration, or those it references where it names no file, as Nx writes it. One
   * outside the folder is another project's.
   */
  readConfigurations(project: TypescriptProject): TypescriptConfiguration[] {
    const paths = new Set([project.tsconfigPath]);
    const configurations: TypescriptConfiguration[] = [];

    // Grows as it is read: a referenced configuration may reference others.
    for (const tsconfigPath of paths) {
      const configuration = this.parseConfiguration(tsconfigPath);
      const { errors, fileNames, options, projectReferences } = configuration;

      if (fileNames.length === 0 && errors.length === 0) {
        for (const referenced of this.listReferences(
          project,
          tsconfigPath,
          projectReferences,
        )) {
          paths.add(referenced);
        }
      }

      configurations.push({ errors, fileNames, options, tsconfigPath });
    }

    const holding = configurations.filter(
      ({ errors, fileNames }) => errors.length + fileNames.length > 0,
    );

    return holding.length === 0 ? configurations.slice(0, 1) : holding;
  }

  /** Resolves a path through symlinks, which is how pnpm workspaces link. */
  toRealPath(filePath: string): string {
    return ts.sys.realpath === undefined ? filePath : ts.sys.realpath(filePath);
  }
}
