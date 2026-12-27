import path from "node:path";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { LoggerService } from "@codebase/observability";

import { WorkspaceService } from "../workspace/workspace.service";

import { CompilerHostService } from "./compiler-host.service";
import {
  CHECKER_USE_BUDGET,
  DEPENDENCY_DIRECTORY_NAME,
  ProgramConfigurationError,
} from "./program.constants";

import type { WorkspaceProject } from "../workspace/workspace.types";
import type {
  BuildProgramsArguments,
  ProgramSet,
  ProjectProgram,
} from "./program.types";

/**
 * Turns each project's tsconfig into a program and a type checker.
 *
 * One program per project, not one merged program, is a correctness decision.
 * Projects disagree about `jsx`, `lib`, `types`, and `paths`; merging them changes
 * which globals exist and yields wrong call-graph edges.
 */
@Injectable()
export class ProgramService {
  // 🏗 Dependency Injection

  constructor(
    private readonly compilerHostService: CompilerHostService,
    private readonly logger: LoggerService,
    private readonly workspaceService: WorkspaceService,
  ) {
    this.logger.setContext(ProgramService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Assigns each file to the narrowest workspace project containing it, measured
   * or not, so what a run measures never moves a file between projects.
   */
  private assignOwnership(
    args: BuildProgramsArguments & {
      programs: readonly ProjectProgram[];
    },
  ): Map<string, ProjectProgram> {
    // Resolved through `toRealPath` too, so it lines up with `filePath`
    // below, which every owned path already went through to reach — a
    // workspace reached through a symlink would otherwise turn every
    // relative path into a string of `../` that contains nothing.
    const workspaceRoot = this.toRealPath(args.workspaceRoot);
    const programByName = new Map(
      args.programs.map((built) => [built.project.name, built]),
    );
    const projects = [
      ...new Map(
        [...args.workspaceProjects, ...args.startingProjects].map((project) => [
          project.name,
          project,
        ]),
      ).values(),
    ];
    const filePaths = new Set(
      projects.flatMap((project) => [
        ...(programByName.get(project.name)?.ownedFilePaths ??
          (project.isExcluded
            ? []
            : this.readOwnedFilePaths(this.parseConfiguration(project)))),
      ]),
    );
    const ownerByFilePath = new Map<string, ProjectProgram>();

    for (const filePath of filePaths) {
      const workspaceRelativePath = this.workspaceService.toWorkspaceRelative({
        absolutePath: filePath,
        workspaceRoot,
      });
      const owningProject = this.workspaceService.resolveOwningProject({
        projects,
        workspaceRelativePath,
      });

      if (owningProject === undefined) {
        this.logger.warn(
          "🔬 Skipped a file no traced project contains",
          undefined,
          { workspaceRelativePath },
        );
        continue;
      }

      // A project outside this run keeps its files, which are not walked.
      const projectProgram = programByName.get(owningProject.name);

      if (projectProgram !== undefined) {
        ownerByFilePath.set(filePath, projectProgram);
      }
    }

    return ownerByFilePath;
  }

  /** Builds one project's program, checker, and owned-file set. */
  private buildProgram(args: {
    project: WorkspaceProject;
    workspaceRoot: string;
  }): ProjectProgram {
    const parsed = this.parseConfiguration(args.project);

    if (parsed.errors.length > 0) {
      throw new ProgramConfigurationError({
        configurationPath: args.project.configurationPath,
        messages: parsed.errors.map((diagnostic) =>
          ts.flattenDiagnosticMessageText(diagnostic.messageText, " "),
        ),
      });
    }

    // The checker orders a union's members by which it met first, so a signature
    // would print differently for whatever else had been read before it.
    const options: ts.CompilerOptions = {
      ...parsed.options,
      stableTypeOrdering: true,
    };
    const host = this.compilerHostService.createHost({
      options,
      workspaceRoot: args.workspaceRoot,
    });

    const create = (): ts.Program =>
      ts.createProgram({ host, options, rootNames: parsed.fileNames });

    let checker: ts.TypeChecker | undefined;
    let current: ts.Program | undefined = create();
    let uses = 0;
    const open = (): ts.Program => {
      current ??= create();

      return current;
    };
    const release = (): void => {
      current = undefined;
      checker = undefined;
      uses = 0;
    };

    return {
      // Created on first read: a checker binds and merges every file the
      // program pulled in, so building all of them up front held one per project.
      get checker(): ts.TypeChecker {
        checker ??= open().getTypeChecker();

        return checker;
      },
      ownedFilePaths: this.readOwnedFilePaths(parsed),
      get program(): ts.Program {
        return open();
      },
      project: args.project,
      release,
      withChecker: <Result>(
        use: (checker: ts.TypeChecker) => Result,
      ): Result => {
        checker ??= open().getTypeChecker();

        const result = use(checker);

        uses += 1;

        if (uses >= CHECKER_USE_BUDGET) {
          release();
        }

        return result;
      },
    };
  }

  /**
   * Reads and fully resolves one project's compiler options. The file name is passed
   * so `extends` resolves and diagnostics point at it.
   */
  private parseConfiguration(project: WorkspaceProject): ts.ParsedCommandLine {
    // Wrapped rather than passed bare: `ts.sys.readFile` detached from `ts.sys` breaks
    // any implementation that reads `this`. The source-file form, not `readConfigFile`,
    // because that returns `any` and would strip the types from the parsed configuration.
    const sourceFile = ts.readJsonConfigFile(
      project.configurationPath,
      (fileName) => ts.sys.readFile(fileName),
    );

    return ts.parseJsonSourceFileConfigFileContent(
      sourceFile,
      ts.sys,
      path.dirname(project.configurationPath),
      undefined,
      project.configurationPath,
    );
  }

  /** The files a project's tsconfig names, resolved through symlinks. */
  private readOwnedFilePaths(parsed: ts.ParsedCommandLine): Set<string> {
    return new Set(
      parsed.fileNames.map((fileName) => this.toRealPath(fileName)),
    );
  }

  /**
   * Reports the workspace-relative paths one program pulled in, via `getSourceFiles()`,
   * dropping `node_modules` and resolving symlinks.
   */
  private readPulledInPaths(args: {
    program: ts.Program;
    workspaceRoot: string;
  }): string[] {
    const workspaceRoot = this.toRealPath(args.workspaceRoot);
    const pulledIn: string[] = [];

    for (const sourceFile of args.program.getSourceFiles()) {
      const workspaceRelativePath = this.workspaceService.toWorkspaceRelative({
        absolutePath: this.toRealPath(sourceFile.fileName),
        workspaceRoot,
      });
      const segments = workspaceRelativePath.split("/");

      if (
        segments[0] !== ".." &&
        !segments.includes(DEPENDENCY_DIRECTORY_NAME)
      ) {
        pulledIn.push(workspaceRelativePath);
      }
    }

    return pulledIn;
  }

  // 🌎 Public Methods

  /**
   * Builds a program for every project in the starting projects' dependency closure,
   * asking each once and keeping the programs built.
   */
  public buildPrograms(args: BuildProgramsArguments): ProgramSet {
    const built: ProjectProgram[] = [];

    // The traversal returns nothing, by design: the projects it reached are
    // exactly the ones it asked for files, so `built` is the only
    // representation of the closure there is and the count logged below
    // cannot describe anything other than what was really built.
    this.workspaceService.walkImportedProjectClosure({
      resolveProjectFiles: (project): readonly string[] => {
        this.logger.debug("🔬 Reading a project", undefined, {
          projectName: project.name,
        });

        const projectProgram = this.buildProgram({
          project,
          workspaceRoot: args.workspaceRoot,
        });

        built.push(projectProgram);

        return this.readPulledInPaths({
          program: projectProgram.program,
          workspaceRoot: args.workspaceRoot,
        });
      },
      startingProjects: args.startingProjects,
      workspaceProjects: args.workspaceProjects,
    });

    this.logger.debug("🔬 Resolved a dependency closure", undefined, {
      projectCount: built.length,
      startingProjectCount: args.startingProjects.length,
    });

    // Ordered by project name rather than by the order the closure happened to
    // reach them, so a report's per-project rows read the same whichever
    // starting root a run was pointed at.
    const programs = built.toSorted((first, second) =>
      first.project.name.localeCompare(second.project.name),
    );

    return {
      ownerByFilePath: this.assignOwnership({ ...args, programs }),
      programs,
    };
  }

  /** Resolves a path through symlinks, which is how pnpm workspaces link. */
  public toRealPath(filePath: string): string {
    return ts.sys.realpath === undefined ? filePath : ts.sys.realpath(filePath);
  }
}
