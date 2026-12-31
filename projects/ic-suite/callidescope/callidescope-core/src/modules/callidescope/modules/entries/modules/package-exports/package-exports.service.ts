import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { LoggerService } from "@codebase/observability";

import { ProgramService } from "../../../../../program/program.service";
import { PACKAGE_MANIFEST_NAME } from "../../../../../workspace/workspace.constants";
import { WorkspaceService } from "../../../../../workspace/workspace.service";

import {
  PackageManifestError,
  REGULAR_EXPRESSION_SYNTAX,
  TYPESCRIPT_SOURCE_PATTERN,
} from "./package-exports.constants";

import type { ProjectProgram } from "../../../../../program/program.types";
import type {
  CollectExportsArguments,
  ExportWalk,
  ListExportedFilesArguments,
  SubpathTarget,
} from "./package-exports.types";
import type { CallableId } from "@callidescope/interface";

/**
 * Finds the callables each package's own `exports` hands to code outside it.
 *
 * Read from the project's files alone, so what is measured beside it changes nothing.
 */
@Injectable()
export class PackageExportsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly programService: ProgramService,
    private readonly workspaceService: WorkspaceService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(PackageExportsService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Records a declaration, when it is a callable of the walked project. */
  private addCallable(walk: ExportWalk, node: ts.Node): void {
    const id = `${this.workspaceService.toWorkspaceRelative({
      absolutePath: this.programService.toRealPath(
        node.getSourceFile().fileName,
      ),
      workspaceRoot: walk.workspaceRoot,
    })}#${String(node.getStart())}`;

    if (walk.callablesById.get(id)?.node.projectName === walk.projectName) {
      walk.exportedIds.add(id);
    }
  }

  /**
   * Walks outward from one project's entry files. A queue rather than
   * recursion, so a re-export chain costs no call stack.
   */
  private collectProject(args: {
    projectProgram: ProjectProgram;
    walk: ExportWalk;
  }): void {
    const pending: (ts.Node | undefined)[] = this.listExportedFiles({
      projectProgram: args.projectProgram,
      workspaceRoot: args.walk.workspaceRoot,
    }).map((filePath) => args.projectProgram.program.getSourceFile(filePath));
    const visited = new Set<ts.Node>();

    while (pending.length > 0) {
      const node = pending.pop();

      if (node === undefined || visited.has(node)) {
        continue;
      }

      visited.add(node);

      if (ts.isFunctionLike(node)) {
        this.addCallable(args.walk, node);
      }

      pending.push(...this.listHeld(args.walk, node));
    }
  }

  /** True when a class member is closed to code outside its class. */
  private isHidden(member: ts.ClassElement): boolean {
    return (
      (member.name !== undefined && ts.isPrivateIdentifier(member.name)) ||
      (ts.getCombinedModifierFlags(member) &
        (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)) !==
        0
    );
  }

  /** True when a class hands a member out: open, and not overridden. */
  private isOffered(
    member: ts.ClassElement,
    name: string | undefined,
    overridden: ReadonlySet<string>,
  ): boolean {
    return (
      !ts.isConstructorDeclaration(member) &&
      !this.isHidden(member) &&
      (name === undefined || !overridden.has(name))
    );
  }

  /** The public members of a class, inherited ones included. */
  private listClassMembers(
    walk: ExportWalk,
    declaration: ts.ClassLikeDeclaration,
  ): ts.ClassElement[] {
    const members: ts.ClassElement[] = [];
    const overridden = new Set<string>();
    const chain = new Set<ts.ClassLikeDeclaration>();
    let current: ts.ClassLikeDeclaration | undefined = declaration;

    while (current !== undefined && !chain.has(current)) {
      chain.add(current);

      const names: [ts.ClassElement, string | undefined][] =
        current.members.map((member) => [member, this.readMemberKey(member)]);

      members.push(
        ...names
          .filter(([member, name]) => this.isOffered(member, name, overridden))
          .map(([member]) => member),
      );

      for (const [, name] of names) {
        if (name !== undefined) {
          overridden.add(name);
        }
      }

      current = this.readBaseClass(walk, current);
    }

    return members;
  }

  /** A symbol's declarations, through any re-exports and aliases. */
  private listDeclarations(
    walk: ExportWalk,
    symbol: ts.Symbol | undefined,
  ): readonly ts.Declaration[] {
    if (symbol === undefined) {
      return [];
    }

    const target =
      (symbol.flags & ts.SymbolFlags.Alias) === 0
        ? symbol
        : walk.checker.getAliasedSymbol(symbol);

    return target.declarations ?? [];
  }

  /** The source files a project's `exports` names, patterns expanded. */
  private listExportedFiles(args: ListExportedFilesArguments): string[] {
    const { name, root } = args.projectProgram.project;
    const projectRoot = path.join(args.workspaceRoot, root);

    if (!existsSync(path.join(projectRoot, PACKAGE_MANIFEST_NAME))) {
      return [];
    }

    const manifest = this.readManifest(projectRoot, name);
    const realRoot = this.programService.toRealPath(projectRoot);
    const owned = new Set(
      [...args.projectProgram.ownedFilePaths].map((filePath) =>
        path.relative(realRoot, filePath).split(path.sep).join("/"),
      ),
    );
    const targets = this.listSubpaths(
      typeof manifest === "object" && manifest !== null && "exports" in manifest
        ? manifest.exports
        : undefined,
    );
    const files = new Set(
      targets.flatMap((target) =>
        this.matchTarget({ ...target, owned, targets }),
      ),
    );

    return [...files]
      .filter((file) => TYPESCRIPT_SOURCE_PATTERN.test(file))
      .flatMap((file) => {
        const filePath = path.join(projectRoot, file);

        if (!owned.has(file) && existsSync(filePath)) {
          this.logger.warn(
            "🔬 Skipped an exported file the tsconfig leaves out",
            undefined,
            {
              file,
              projectName: name,
            },
          );
        }

        return owned.has(file) ? [filePath] : [];
      });
  }

  /** What one node of an export walk hands on to the next. */
  private listHeld(
    walk: ExportWalk,
    node: ts.Node,
  ): readonly (ts.Node | undefined)[] {
    if (ts.isSourceFile(node) || ts.isModuleDeclaration(node)) {
      return this.listModuleExports(walk, node);
    }

    if (ts.isClassLike(node)) {
      return this.listClassMembers(walk, node);
    }

    if (ts.isObjectLiteralExpression(node)) {
      return this.listPropertyValues(walk, node);
    }

    return ts.isIdentifier(node)
      ? this.listDeclarations(walk, walk.checker.getSymbolAtLocation(node))
      : this.listWrapped(node);
  }

  /** The declarations a file or namespace exports. */
  private listModuleExports(
    walk: ExportWalk,
    node: ts.ModuleDeclaration | ts.SourceFile,
  ): ts.Declaration[] {
    const symbol = walk.checker.getSymbolAtLocation(
      ts.isSourceFile(node) ? node : node.name,
    );

    return symbol === undefined
      ? []
      : walk.checker
          .getExportsOfModule(symbol)
          .flatMap((member) => this.listDeclarations(walk, member));
  }

  /** What each property of an exported object holds. */
  private listPropertyValues(
    walk: ExportWalk,
    literal: ts.ObjectLiteralExpression,
  ): (ts.Node | undefined)[] {
    return literal.properties.flatMap<ts.Node | undefined>((property) => {
      if (ts.isPropertyAssignment(property)) {
        return [property.initializer];
      }

      return ts.isShorthandPropertyAssignment(property)
        ? this.listDeclarations(
            walk,
            walk.checker.getShorthandAssignmentValueSymbol(property),
          )
        : [property];
    });
  }

  /** Each subpath an `exports` value offers, with every file path it names. */
  private listSubpaths(exports: unknown): SubpathTarget[] {
    const isSubpathMap =
      typeof exports === "object" &&
      exports !== null &&
      Object.keys(exports).some((key) => key.startsWith("."));

    return (
      Object.entries(isSubpathMap ? { ...exports } : { ".": exports })
        // Node ignores a key holding more than one `*`.
        .filter(
          ([subpath]) => subpath.indexOf("*") === subpath.lastIndexOf("*"),
        )
        .map(([subpath, value]) => ({
          files: this.listTargets(value),
          subpath,
        }))
    );
  }

  /** Every path an `exports` value names, under any subpath or condition. */
  private listTargets(value: unknown): string[] {
    if (typeof value === "string") {
      return [value];
    }

    return typeof value === "object" && value !== null
      ? Object.values({ ...value }).flatMap((entry: unknown) =>
          this.listTargets(entry),
        )
      : [];
  }

  /** What a wrapper, a variable, or a property holds, if anything. */
  private listWrapped(node: ts.Node): (ts.Node | undefined)[] {
    if (ts.isVariableDeclaration(node) || ts.isPropertyDeclaration(node)) {
      return [node.initializer];
    }

    return ts.isAsExpression(node) ||
      ts.isExportAssignment(node) ||
      ts.isNonNullExpression(node) ||
      ts.isParenthesizedExpression(node) ||
      ts.isSatisfiesExpression(node)
      ? [node.expression]
      : [];
  }

  /**
   * The files one subpath hands out. A pattern's match counts only where Node
   * would resolve it through this subpath, not a narrower one.
   */
  private matchTarget(
    args: SubpathTarget & {
      owned: ReadonlySet<string>;
      targets: readonly SubpathTarget[];
    },
  ): string[] {
    const keys = args.targets.map((target) => target.subpath);
    const matched: string[] = [];

    for (const target of args.files) {
      const relative = path.posix.normalize(target);

      if (!relative.includes("*")) {
        matched.push(relative);
        continue;
      }

      // Node lets `*` span folders, which a glob would not.
      const [first, ...rest] = relative
        .split("*")
        .map((part) =>
          part.replaceAll(REGULAR_EXPRESSION_SYNTAX, String.raw`\$&`),
        );
      const pattern = new RegExp(
        `^${String(first)}(.*)${rest.join(String.raw`\1`)}$`,
      );

      for (const file of args.owned) {
        const captured = pattern.exec(file)?.[1];

        if (
          captured !== undefined &&
          this.resolveSubpath(
            args.subpath.replaceAll("*", () => captured),
            keys,
          ) === args.subpath
        ) {
          matched.push(file);
        }
      }
    }

    return matched;
  }

  /** The class another extends, when its source can be read. */
  private readBaseClass(
    walk: ExportWalk,
    declaration: ts.ClassLikeDeclaration,
  ): ts.ClassLikeDeclaration | undefined {
    const base = declaration.heritageClauses?.find(
      (clause) => clause.token === ts.SyntaxKind.ExtendsKeyword,
    )?.types[0]?.expression;

    return (
      base &&
      this.listDeclarations(walk, walk.checker.getSymbolAtLocation(base)).find(
        (parent) => ts.isClassLike(parent),
      )
    );
  }

  /** A project's `package.json`, failing under the project's name. */
  private readManifest(projectRoot: string, project: string): unknown {
    try {
      return JSON.parse(
        readFileSync(path.join(projectRoot, PACKAGE_MANIFEST_NAME), "utf8"),
      );
    } catch (error: unknown) {
      throw new PackageManifestError(project, error);
    }
  }

  /** A member's name, apart for static ones, which may share one. */
  private readMemberKey(member: ts.ClassElement): string | undefined {
    const isStatic =
      ts.getCombinedModifierFlags(member) & ts.ModifierFlags.Static;

    return member.name && `${String(isStatic)} ${member.name.getText()}`;
  }

  /** The `exports` key Node answers a subpath with: exact, else narrowest. */
  private resolveSubpath(
    subpath: string,
    keys: readonly string[],
  ): string | undefined {
    return keys.includes(subpath)
      ? subpath
      : keys
          .filter((key) => {
            const [prefix = "", suffix] = key.split("*");

            return (
              suffix !== undefined &&
              subpath.length >= key.length &&
              subpath.startsWith(prefix) &&
              subpath.endsWith(suffix)
            );
          })
          .toSorted(
            (first, second) =>
              second.indexOf("*") - first.indexOf("*") ||
              second.length - first.length,
          )[0];
  }

  // 🌎 Public Methods

  /** Lists every callable its own project's `exports` reaches. */
  public collect(args: CollectExportsArguments): ReadonlySet<CallableId> {
    const exportedIds = new Set<CallableId>();
    const projectPrograms = new Set(
      [...args.callablesById.values()].map(
        (callable) => callable.projectProgram,
      ),
    );

    for (const projectProgram of projectPrograms) {
      projectProgram.withChecker((checker) => {
        this.collectProject({
          projectProgram,
          walk: {
            ...args,
            checker,
            exportedIds,
            projectName: projectProgram.project.name,
          },
        });
      });
      // Reopening the program for one walk must not leave it in memory.
      projectProgram.release();
    }

    return exportedIds;
  }
}
