import { readFileSync } from "node:fs";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { DECORATOR_LINE } from "../../../typescript/typescript.constants";
import { TypescriptService } from "../../../typescript/typescript.service";
import { NESTJS_COMMON, REQUIRED } from "../../nestjs-source.constants";

import type { ProjectOptions } from "../../../typescript/typescript.types";
import type {
  DeclarationsContext,
  DeclaringFile,
  ImportedName,
  NameInFile,
} from "./module-declarations.types";

/**
 * Finds the classes a file decorates with `@Module`, by any name, or with a decorator of the
 * project's own that calls it. Each name is followed to where it is declared, never guessed.
 */
@Injectable()
export class ModuleDeclarationsService {
  // 🏗 Dependency Injection

  constructor(private readonly typescriptService: TypescriptService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The names one name stands for: those its declaration calls, or the one it is imported as. */
  private follow(
    name: string,
    file: DeclaringFile,
    options: ProjectOptions,
  ): NameInFile[] {
    const [object = name, member] = name.split(".");
    const imported = file.imported.get(object);
    const taken: ImportedName[] =
      imported === undefined
        ? file.spread.map((specifier) => ({ name, specifier }))
        : [{ ...imported, name: member ?? imported.name }];
    const followed: NameInFile[] =
      imported === undefined
        ? this.listCalls(name, file.sourceFile).map((called) => ({
            fileName: file.fileName,
            name: called,
          }))
        : [];

    for (const { name: takenName, specifier } of taken) {
      const fileName =
        specifier === undefined
          ? file.fileName
          : this.typescriptService.resolveImport(
              specifier,
              file.fileName,
              options,
            );

      if (fileName !== undefined) followed.push({ fileName, name: takenName });
    }

    return followed;
  }

  /** Whether a name is what NestJS exports as `Module`. */
  private isNestjsModule(name: string, file: DeclaringFile): boolean {
    const [object = name, member] = name.split(".");
    const imported = file.imported.get(object);

    return (
      imported?.specifier === NESTJS_COMMON &&
      (member ?? imported.name) === "Module"
    );
  }

  /** Whether a name a file uses is `@Module`, or calls it. */
  private leadsToModule(
    name: string,
    { fileName }: DeclaringFile,
    { files, options }: DeclarationsContext,
  ): boolean {
    const pending: NameInFile[] = [{ fileName, name }];
    const seen = new Set<string>();

    // Grows as it is read, each name once, since two may call each other.
    for (const found of pending) {
      const key = `${found.fileName}\u0000${found.name}`;
      if (seen.has(key)) continue;

      const file = files.get(found.fileName) ?? this.readFile(found.fileName);
      if (this.isNestjsModule(found.name, file)) return true;

      files.set(found.fileName, file);
      seen.add(key);
      pending.push(...this.follow(found.name, file, options));
    }

    return false;
  }

  /** The names called within what a file declares a name as. */
  private listCalls(name: string, sourceFile: ts.SourceFile): string[] {
    const calls: string[] = [];
    const nodes: ts.Node[] = this.listDeclarations(name, sourceFile);

    // Grows as it is read: each node adds those beneath it.
    for (const node of nodes) {
      if (ts.isCallExpression(node)) {
        calls.push(node.expression.getText(sourceFile));
      }
      ts.forEachChild(node, (child) => {
        nodes.push(child);
      });
    }

    return calls;
  }

  /** What a file declares a name as: a variable, a function, or its default export. */
  private listDeclarations(name: string, sourceFile: ts.SourceFile): ts.Node[] {
    const found: ts.Node[] = [];
    const nodes: ts.Node[] = [...sourceFile.statements];

    // Grows as it is read: a statement may declare several variables.
    for (const node of nodes) {
      if (ts.isVariableStatement(node)) {
        nodes.push(...node.declarationList.declarations);
      } else if (
        ts.isExportAssignment(node)
          ? name === "default"
          : (ts.isVariableDeclaration(node) ||
              ts.isFunctionDeclaration(node)) &&
            node.name?.getText(sourceFile) === name
      ) {
        found.push(node);
      }
    }

    return found;
  }

  /** The names of each class's decorators that are called, with the class's own. */
  private listDecorators({ sourceFile }: DeclaringFile): [string, string][] {
    const decorators: [string, string][] = [];

    for (const node of sourceFile.statements) {
      if (!ts.isClassDeclaration(node)) continue;

      const name = node.name?.text ?? "default";

      for (const { expression } of ts.getDecorators(node) ?? []) {
        if (ts.isCallExpression(expression)) {
          decorators.push([name, expression.expression.getText(sourceFile)]);
        }
      }
    }

    return decorators;
  }

  /** Reads one statement's names, if it imports any or hands them on. */
  private readBindings(
    statement: ts.Statement,
    sourceFile: ts.SourceFile,
  ): [string, ImportedName][] {
    if (ts.isVariableStatement(statement)) {
      return this.readRequires(statement, sourceFile);
    }
    if (
      !ts.isImportDeclaration(statement) &&
      !ts.isExportDeclaration(statement)
    ) {
      return [];
    }

    // Without its quotes.
    const specifier = statement.moduleSpecifier
      ?.getText(sourceFile)
      .slice(1, -1);
    if (ts.isExportDeclaration(statement)) {
      return this.readNames(statement.exportClause, specifier);
    }

    const { name, namedBindings } = statement.importClause ?? {};
    const names = this.readNames(namedBindings, specifier);

    return name === undefined
      ? names
      : [[name.text, { name: "default", specifier }], ...names];
  }

  /** Reads a file, and where the names in it come from. */
  private readFile(fileName: string): DeclaringFile {
    const sourceFile = ts.createSourceFile(
      fileName,
      readFileSync(fileName, "utf8"),
      ts.ScriptTarget.Latest,
    );
    const imported = new Map<string, ImportedName>();
    const spread: string[] = [];

    for (const statement of sourceFile.statements) {
      for (const [name, from] of this.readBindings(statement, sourceFile)) {
        imported.set(name, from);
      }
      if (
        ts.isExportDeclaration(statement) &&
        statement.exportClause === undefined &&
        statement.moduleSpecifier !== undefined
      ) {
        spread.push(statement.moduleSpecifier.getText(sourceFile).slice(1, -1));
      }
    }

    return { fileName, imported, sourceFile, spread };
  }

  /** Reads the names in braces, or the one that stands for them all. */
  private readNames(
    bindings: ts.NamedExportBindings | ts.NamedImportBindings | undefined,
    specifier: string | undefined,
  ): [string, ImportedName][] {
    if (bindings === undefined) return [];
    if (ts.isNamespaceImport(bindings) || ts.isNamespaceExport(bindings)) {
      return [[bindings.name.text, { name: "*", specifier }]];
    }

    const names: [string, ImportedName][] = [];

    for (const { name, propertyName = name } of bindings.elements) {
      names.push([name.text, { name: propertyName.text, specifier }]);
    }

    return names;
  }

  /** The names a statement takes from what it requires. */
  private readRequires(
    { declarationList }: ts.VariableStatement,
    sourceFile: ts.SourceFile,
  ): [string, ImportedName][] {
    const names: [string, ImportedName][] = [];

    for (const declaration of declarationList.declarations) {
      const { name } = declaration;
      const [, specifier] =
        REQUIRED.exec(declaration.getText(sourceFile)) ?? [];
      if (specifier === undefined) continue;

      if (ts.isIdentifier(name)) {
        names.push([name.text, { name: "*", specifier }]);
      } else if (ts.isObjectBindingPattern(name)) {
        for (const { name: own, propertyName = own } of name.elements) {
          names.push([
            own.getText(sourceFile),
            { name: propertyName.getText(sourceFile), specifier },
          ]);
        }
      }
    }

    return names;
  }

  // 🌎 Public Methods

  /** The names of a file's module classes; `default` for a nameless one. */
  public findModules(fileName: string, options: ProjectOptions): string[] {
    if (!DECORATOR_LINE.test(readFileSync(fileName, "utf8"))) return [];

    const file = this.readFile(fileName);
    const context = { files: new Map([[fileName, file]]), options };
    const names: string[] = [];

    for (const [name, decorator] of this.listDecorators(file)) {
      if (
        !names.includes(name) &&
        this.leadsToModule(decorator, file, context)
      ) {
        names.push(name);
      }
    }

    return names;
  }
}
