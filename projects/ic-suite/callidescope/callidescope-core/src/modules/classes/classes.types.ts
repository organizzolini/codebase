// 🏷️ Types

import type { ProjectProgram } from "../program/program.types";
import type ts from "typescript";

/** What resolving an interface member to implementations produced. */
export interface ImplementationLookup {
  /** Concrete member declarations, empty when none could be resolved. */
  readonly declarations: readonly ts.Declaration[];
  /** True when the candidate set was larger than the cap. */
  readonly exceededCandidateLimit: boolean;
}

/** One program's classes, by member name and by base declaration. */
export interface ProgramClassIndex {
  readonly classesByMemberName: Map<string, ts.ClassDeclaration[]>;
  readonly derivedByBaseKey: Map<string, ts.ClassDeclaration[]>;
  readonly lookupCache: Map<string, ImplementationLookup>;
}

/** Which interface member a caller's program is asked about. */
export interface ResolveImplementationsArguments {
  readonly checker: ts.TypeChecker;
  readonly memberName: string;
  readonly ownerSymbol: ts.Symbol;
  /** The calling program, whose files are the only candidates. */
  readonly projectProgram: ProjectProgram;
}
