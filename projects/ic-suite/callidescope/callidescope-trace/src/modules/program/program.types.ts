// 🏷️ Types

import type { WorkspaceProject } from "../workspace/workspace.types";
import type ts from "typescript";

/** Arguments for building a program for every project in a closure. */
export interface BuildProgramsArguments {
  /**
   * The projects a run was asked to trace. Every one of them gets a program,
   * and so does every project their imports transitively reach.
   */
  readonly startingProjects: readonly WorkspaceProject[];
  /** Every workspace project, so a file a program pulled in can name its owner, even one no starting root mentions. */
  readonly workspaceProjects: readonly WorkspaceProject[];
  readonly workspaceRoot: string;
}

/** The programs a run built, and the ownership decisions behind them. */
export interface ProgramSet {
  /** Absolute real path to the program that owns it. */
  readonly ownerByFilePath: ReadonlyMap<string, ProjectProgram>;
  readonly programs: readonly ProjectProgram[];
}

/** A project's program, checker, and owned files, each walked once. */
export interface ProjectProgram {
  readonly checker: ts.TypeChecker;
  /** Absolute real paths this program is responsible for walking. */
  readonly ownedFilePaths: ReadonlySet<string>;
  readonly program: ts.Program;
  readonly project: WorkspaceProject;
  /**
   * Drops the program and its checker, whose type caches dominate memory.
   * The next read rebuilds them from the cached source files.
   */
  readonly release: () => void;
  /**
   * Runs one checker read, then drops the checker once a budget of reads is
   * spent. Nothing the read returns may be asked of the checker again later.
   */
  readonly withChecker: <Result>(
    use: (checker: ts.TypeChecker) => Result,
  ) => Result;
}
