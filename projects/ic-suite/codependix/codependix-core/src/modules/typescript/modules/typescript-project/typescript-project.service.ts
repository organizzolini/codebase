import { existsSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { TypescriptProjectConfigurationError } from "../../typescript.constants";

import type { ProjectFolder } from "../../../project-files/project-files.types";
import type {
  TypescriptProject,
  TypescriptProjectProgram,
} from "../../typescript.types";

/**
 * Discovers the workspace's TypeScript projects and builds a `ts.Program` for each one.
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

  /**
   * Reads one project's compiler options, following the `extends` chain. The file name is
   * passed so diagnostics point at the right file.
   */
  private parseConfiguration(project: TypescriptProject): ts.ParsedCommandLine {
    const sourceFile = ts.readJsonConfigFile(project.tsconfigPath, (fileName) =>
      ts.sys.readFile(fileName),
    );
    const parsed = ts.parseJsonSourceFileConfigFileContent(
      sourceFile,
      ts.sys,
      path.dirname(project.tsconfigPath),
      undefined,
      project.tsconfigPath,
    );

    if (parsed.errors.length > 0) {
      throw new TypescriptProjectConfigurationError({
        configurationPath: project.tsconfigPath,
        messages: parsed.errors.map((diagnostic) =>
          ts.flattenDiagnosticMessageText(diagnostic.messageText, " "),
        ),
      });
    }

    return parsed;
  }

  // 🌎 Public Methods

  /**
   * Builds one project's program with its host and options, reading neither
   * imports, which are resolved without it, nor files of projects beneath.
   */
  buildProgram(project: TypescriptProject): TypescriptProjectProgram {
    const parsed = this.parseConfiguration(project);
    const { nestedRoots = [] } = project;
    const host = ts.createCompilerHost(parsed.options, true);
    const program = ts.createProgram({
      host,
      options: { ...parsed.options, noResolve: true },
      rootNames: parsed.fileNames.filter(
        (fileName) =>
          !nestedRoots.some((root) =>
            path.normalize(fileName).startsWith(path.join(root, path.sep)),
          ),
      ),
    });

    return { host, options: parsed.options, program, project };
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

  /** Resolves a path through symlinks, which is how pnpm workspaces link. */
  toRealPath(filePath: string): string {
    return ts.sys.realpath === undefined ? filePath : ts.sys.realpath(filePath);
  }
}
