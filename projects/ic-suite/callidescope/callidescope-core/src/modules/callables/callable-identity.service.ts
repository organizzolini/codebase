import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { ANONYMOUS_MEMBER_NAME } from "./callables.constants";

import type { CallableDeclaration, CallableKind } from "./callables.types";
import type { SourceLocation } from "@callidescope/interface";

/**
 * Gives every callable a stable identifier and a printable name.
 *
 * The identifier is the file path plus the declaration's start offset, not its
 * line. Two callables often share a line, but only one declaration begins at an
 * offset, so offsets cannot collide.
 */
@Injectable()
export class CallableIdentityService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Names a function literal by the call it was passed to, such as
   * `ExampleService.load → map(…)`.
   */
  private describeCallbackArgument(node: ts.Node): string | undefined {
    const { parent } = node;

    if (!ts.isCallExpression(parent)) {
      return undefined;
    }

    const callee = ts.isPropertyAccessExpression(parent.expression)
      ? parent.expression.name.text
      : parent.expression.getText();

    return `${callee}(…)`;
  }

  /** What a function literal is bound to, past the syntax wrapped round it. */
  private findBinding(declaration: CallableDeclaration): ts.Node {
    let node = declaration.parent;

    while (
      ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node)
    ) {
      node = node.parent;
    }

    return node;
  }

  /** Reads the name a property, variable, or parameter declaration binds. */
  private readBindingName(node: ts.Node): string | undefined {
    if (ts.isPropertyDeclaration(node) || ts.isPropertyAssignment(node)) {
      return this.readNameText(node.name);
    }

    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
      return node.name.text;
    }

    return ts.isExportAssignment(node) ? "default" : undefined;
  }

  /**
   * Classifies a function literal by whatever binds it, since a literal has no
   * worthwhile name of its own.
   */
  private readBoundKind(parent: ts.Node): CallableKind {
    if (ts.isPropertyDeclaration(parent)) {
      return "arrow-property";
    }

    return ts.isPropertyAssignment(parent) || ts.isVariableDeclaration(parent)
      ? "object-literal-method"
      : "callback";
  }

  // 🌎 Public Methods

  /** A member's name as written, a computed one brackets and all. */
  private readNameText(name: ts.PropertyName): string {
    return ts.isComputedPropertyName(name) ? name.getText() : name.text;
  }

  /** Builds the identifier for one declaration. */
  public buildId(args: {
    declaration: CallableDeclaration;
    workspaceRelativePath: string;
  }): string {
    return `${args.workspaceRelativePath}#${String(args.declaration.getStart())}`;
  }

  /** Counts the statements in a body, as a proxy for how much it does. */
  public countStatements(declaration: CallableDeclaration): number {
    const { body } = declaration;

    if (body === undefined || !ts.isBlock(body)) {
      return body === undefined ? 0 : 1;
    }

    return body.statements.length;
  }

  /** Whether a declaration is anything but an unnamed, unbound function. */
  public isNamed(declaration: CallableDeclaration): boolean {
    return (
      (!ts.isArrowFunction(declaration) &&
        !ts.isFunctionExpression(declaration)) ||
      declaration.name !== undefined ||
      this.readBindingName(this.findBinding(declaration)) !== undefined
    );
  }

  /** Builds the qualified name a report prints for a callable. */
  public readDisplayName(declaration: CallableDeclaration): string {
    const memberName = this.readMemberName(declaration);
    const typeName = this.readEnclosingTypeName(declaration);

    return typeName === undefined ? memberName : `${typeName}.${memberName}`;
  }

  /** Names the class or interface a declaration is a member of, if any. */
  public readEnclosingTypeName(
    declaration: CallableDeclaration,
  ): string | undefined {
    const owner = ts.findAncestor(
      declaration,
      (node): node is ts.ClassDeclaration | ts.ClassExpression =>
        ts.isClassDeclaration(node) || ts.isClassExpression(node),
    );

    return owner?.name?.text;
  }

  /** Classifies a declaration by the shape it was written in. */
  public readKind(declaration: CallableDeclaration): CallableKind {
    if (ts.isConstructorDeclaration(declaration)) {
      return "constructor";
    }

    if (
      ts.isGetAccessorDeclaration(declaration) ||
      ts.isSetAccessorDeclaration(declaration)
    ) {
      return "accessor";
    }

    if (ts.isMethodDeclaration(declaration)) {
      return ts.isObjectLiteralExpression(declaration.parent)
        ? "object-literal-method"
        : "method";
    }

    return ts.isFunctionDeclaration(declaration)
      ? "function"
      : this.readBoundKind(this.findBinding(declaration));
  }

  /** Reads the one-based line and column a declaration starts at. */
  public readLocation(args: {
    declaration: CallableDeclaration;
    workspaceRelativePath: string;
  }): SourceLocation {
    const sourceFile = args.declaration.getSourceFile();
    const position = sourceFile.getLineAndCharacterOfPosition(
      args.declaration.getStart(),
    );

    return {
      column: position.character + 1,
      filePath: args.workspaceRelativePath,
      line: position.line + 1,
    };
  }

  /** Reads the member name, falling back to the shape it was written in. */
  public readMemberName(declaration: CallableDeclaration): string {
    if (ts.isConstructorDeclaration(declaration)) {
      return "constructor";
    }

    if (declaration.name !== undefined) {
      const accessor = ts.isGetAccessorDeclaration(declaration)
        ? "get "
        : ts.isSetAccessorDeclaration(declaration)
          ? "set "
          : "";

      return `${accessor}${this.readNameText(declaration.name)}`;
    }

    return (
      this.readBindingName(this.findBinding(declaration)) ??
      this.describeCallbackArgument(declaration) ??
      // Only a default export declares a function with no name.
      (ts.isFunctionDeclaration(declaration)
        ? "default"
        : ANONYMOUS_MEMBER_NAME)
    );
  }
}
