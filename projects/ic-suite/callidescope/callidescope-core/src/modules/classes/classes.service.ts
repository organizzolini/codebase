import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { ProgramService } from "../program/program.service";

import { MAXIMUM_IMPLEMENTATION_CANDIDATES } from "./classes.constants";
import { ExternalService } from "./modules/external/external.service";

import type { ProjectProgram } from "../program/program.types";
import type {
  ImplementationLookup,
  ProgramClassIndex,
  ResolveImplementationsArguments,
} from "./classes.types";

/**
 * Resolves an interface or abstract member to the classes that implement it.
 *
 * Only the classes of the caller's own program are candidates, indexed once per
 * program. Matching is structural when no class says `implements`.
 */
@Injectable()
export class ClassesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly externalService: ExternalService,
    private readonly programService: ProgramService,
  ) {}

  // 🔐 Private Fields

  private readonly indexByProgram = new WeakMap<
    ProjectProgram,
    ProgramClassIndex
  >();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Appends a class to the list stored under a key. */
  private append(
    index: Map<string, ts.ClassDeclaration[]>,
    key: string,
    declaration: ts.ClassDeclaration,
  ): void {
    const existing = index.get(key);

    if (existing === undefined) {
      index.set(key, [declaration]);
    } else {
      existing.push(declaration);
    }
  }

  /**
   * Walks the whole inheritance chain below a base, not just direct children,
   * since intermediate abstract classes would otherwise hide implementers.
   */
  private collectDerived(
    index: ProgramClassIndex,
    ownerKeys: readonly string[],
  ): ts.ClassDeclaration[] {
    const collected = new Set<ts.ClassDeclaration>();
    const pending = [...ownerKeys];

    while (pending.length > 0) {
      for (const derived of index.derivedByBaseKey.get(pending.pop() ?? "") ??
        []) {
        if (!collected.has(derived)) {
          collected.add(derived);
          pending.push(
            this.formatDeclarationKey(
              this.programService.toRealPath(derived.getSourceFile().fileName),
              derived,
            ),
          );
        }
      }
    }

    return [...collected];
  }

  /** Keeps only classes whose instance type satisfies the declaring type. */
  private filterAssignable(args: {
    candidates: readonly ts.ClassDeclaration[];
    checker: ts.TypeChecker;
    ownerSymbol: ts.Symbol;
  }): ts.ClassDeclaration[] {
    const targetType = args.checker.getDeclaredTypeOfSymbol(args.ownerSymbol);

    return args.candidates.filter((candidate) => {
      const symbol = candidate.name
        ? args.checker.getSymbolAtLocation(candidate.name)
        : undefined;

      if (symbol === undefined) {
        return false;
      }

      return args.checker.isTypeAssignableTo(
        args.checker.getDeclaredTypeOfSymbol(symbol),
        targetType,
      );
    });
  }

  /**
   * Names a declaration by where it is written. One file can be two node objects,
   * and two types can share a name.
   */
  private formatDeclarationKey(
    realPath: string,
    declaration: ts.Declaration,
  ): string {
    return `${realPath}#${String(declaration.getStart())}`;
  }

  /** Records one class under every member name it declares. */
  private indexMembers(
    index: ProgramClassIndex,
    declaration: ts.ClassDeclaration,
  ): void {
    for (const member of declaration.members) {
      if (member.name !== undefined && ts.isIdentifier(member.name)) {
        this.append(index.classesByMemberName, member.name.text, declaration);
      }
    }
  }

  /** Indexes the classes one program holds, each file once. */
  private indexProgram(
    projectProgram: ProjectProgram,
    checker: ts.TypeChecker,
  ): ProgramClassIndex {
    const index: ProgramClassIndex = {
      classesByMemberName: new Map(),
      derivedByBaseKey: new Map(),
      lookupCache: new Map(),
    };
    const indexed = new Set<string>();

    for (const sourceFile of projectProgram.program.getSourceFiles()) {
      const realPath = this.programService.toRealPath(sourceFile.fileName);

      if (
        indexed.has(realPath) ||
        this.externalService.isExternal(sourceFile)
      ) {
        continue;
      }

      indexed.add(realPath);

      for (const statement of sourceFile.statements) {
        if (ts.isClassDeclaration(statement)) {
          this.indexMembers(index, statement);

          for (const base of this.readBaseDeclarations(checker, statement)) {
            this.append(
              index.derivedByBaseKey,
              this.formatDeclarationKey(
                this.programService.toRealPath(base.getSourceFile().fileName),
                base,
              ),
              statement,
            );
          }
        }
      }
    }

    return index;
  }

  /** Reads the declarations of every base type a class names. */
  private readBaseDeclarations(
    checker: ts.TypeChecker,
    declaration: ts.ClassDeclaration,
  ): ts.Declaration[] {
    const clauses = declaration.heritageClauses ?? [];

    return clauses
      .flatMap((clause) => [...clause.types])
      .flatMap(({ expression }) => {
        if (!ts.isIdentifier(expression)) {
          return [];
        }

        const symbol = checker.getSymbolAtLocation(expression);
        const base =
          symbol !== undefined && (symbol.flags & ts.SymbolFlags.Alias) !== 0
            ? checker.getAliasedSymbol(symbol)
            : symbol;

        return base?.declarations ?? [];
      });
  }

  /** Reads one member's concrete declarations off a candidate class. */
  private readMemberDeclarations(args: {
    candidate: ts.ClassDeclaration;
    memberName: string;
  }): ts.Declaration[] {
    return args.candidate.members
      .filter(
        (member): member is ts.MethodDeclaration | ts.PropertyDeclaration =>
          (ts.isMethodDeclaration(member) ||
            ts.isPropertyDeclaration(member)) &&
          ts.isIdentifier(member.name) &&
          member.name.text === args.memberName,
      )
      .filter(
        (member) =>
          (ts.getCombinedModifierFlags(member) & ts.ModifierFlags.Abstract) ===
          0,
      );
  }

  // 🌎 Public Methods

  /**
   * Finds the concrete declarations an interface member resolves to, among the
   * classes of the calling program.
   */
  public resolveImplementations(
    args: ResolveImplementationsArguments,
  ): ImplementationLookup {
    const { checker, memberName, ownerSymbol, projectProgram } = args;
    let index = this.indexByProgram.get(projectProgram);

    if (index === undefined) {
      index = this.indexProgram(projectProgram, checker);
      this.indexByProgram.set(projectProgram, index);
    }

    const ownerKeys = (ownerSymbol.declarations ?? []).map((declaration) =>
      this.formatDeclarationKey(
        this.programService.toRealPath(declaration.getSourceFile().fileName),
        declaration,
      ),
    );
    const cacheKey = `${ownerKeys.join(" ")}#${memberName}`;
    const cached = index.lookupCache.get(cacheKey);

    if (cached !== undefined) {
      return cached;
    }

    const nominal = this.collectDerived(index, ownerKeys);
    const byName = index.classesByMemberName.get(memberName) ?? [];
    // Filtering by member name first keeps the assignability sweep cheap.
    const candidates =
      nominal.length > 0
        ? nominal.filter((candidate) => byName.includes(candidate))
        : this.filterAssignable({
            candidates: [...new Set(byName)],
            checker,
            ownerSymbol,
          });

    const lookup: ImplementationLookup =
      candidates.length > MAXIMUM_IMPLEMENTATION_CANDIDATES
        ? { declarations: [], exceededCandidateLimit: true }
        : {
            declarations: candidates.flatMap((candidate) =>
              this.readMemberDeclarations({ candidate, memberName }),
            ),
            exceededCandidateLimit: false,
          };

    index.lookupCache.set(cacheKey, lookup);

    return lookup;
  }
}
