import path from "node:path";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { REACT_WRAPPER_NAMES } from "./tags.constants";

import type {
  ClassifyTagArguments,
  ReactComponentDeclaration,
  TagClassification,
} from "./tags.types";

/** Resolves JSX tags to React node kinds and traced declarations. */
@Injectable()
export class TagsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Finds a local or imported identifier before falling back to intrinsic tags. */
  private getTagSymbol(args: {
    checker: ts.TypeChecker;
    element: ts.JsxOpeningLikeElement;
  }): ts.Symbol | undefined {
    const tagName = args.element.tagName;

    if (ts.isIdentifier(tagName)) {
      const localSymbol = args.checker
        .getSymbolsInScope(tagName, ts.SymbolFlags.Value | ts.SymbolFlags.Alias)
        .find((symbol) => symbol.getName() === tagName.text);

      if (localSymbol !== undefined) {
        return localSymbol;
      }
    }

    return args.checker.getSymbolAtLocation(tagName);
  }

  /** Whether the checker resolved the tag through JSX.IntrinsicElements. */
  private isIntrinsicElement(args: {
    checker: ts.TypeChecker;
    element: ts.JsxOpeningLikeElement;
  }): boolean {
    const symbol = this.getTagSymbol(args);
    const resolved = this.resolveSymbol({
      checker: args.checker,
      symbol,
    });

    if (resolved === undefined) {
      const tagName = args.element.tagName.getText();

      return args.checker
        .getJsxIntrinsicTagNamesAt(args.element)
        .some((intrinsic) => intrinsic.getName() === tagName);
    }

    return (resolved.declarations ?? []).some((declaration) => {
      const parent = declaration.parent;

      return (
        ts.isInterfaceDeclaration(parent) &&
        parent.name.text === "IntrinsicElements"
      );
    });
  }

  /** Whether a declaration was loaded from a dependency. */
  private isNodeModuleDeclaration(declaration: ts.Declaration): boolean {
    return path
      .normalize(declaration.getSourceFile().fileName)
      .split(path.sep)
      .includes("node_modules");
  }

  /** Whether a declaration belongs to React's runtime or type package. */
  private isReactDeclaration(declaration: ts.Declaration): boolean {
    const fileName = declaration.getSourceFile().fileName.replaceAll("\\", "/");

    return /\/node_modules\/(?:@types\/)?react(?:\/|$)/.test(fileName);
  }

  /** Whether the resolved dependency tag is React.Fragment. */
  private isReactFragment(args: {
    checker: ts.TypeChecker;
    element: ts.JsxOpeningLikeElement;
  }): boolean {
    const symbol = this.resolveSymbol({
      checker: args.checker,
      symbol: this.getTagSymbol(args),
    });

    return (
      symbol?.getName() === "Fragment" &&
      (symbol.declarations ?? []).some((declaration) =>
        this.isReactDeclaration(declaration),
      )
    );
  }

  /** Reads the React wrapper name when a call resolves to the React package. */
  private readReactWrapper(args: {
    checker: ts.TypeChecker;
    expression: ts.Expression;
  }): string | undefined {
    const symbol = this.resolveSymbol({
      checker: args.checker,
      symbol: args.checker.getSymbolAtLocation(args.expression),
    });
    const declaration = symbol?.valueDeclaration ?? symbol?.declarations?.[0];
    const name = symbol?.getName();

    return declaration !== undefined &&
      this.isReactDeclaration(declaration) &&
      name !== undefined &&
      REACT_WRAPPER_NAMES.has(name)
      ? name
      : undefined;
  }

  /** Resolves a wrapped component expression, including anonymous functions. */
  private resolveComponentExpression(args: {
    checker: ts.TypeChecker;
    expression: ts.Expression;
    seen: ReadonlySet<ts.Symbol>;
  }): ReactComponentDeclaration | undefined {
    if (
      ts.isArrowFunction(args.expression) ||
      ts.isFunctionExpression(args.expression)
    ) {
      return args.expression;
    }

    if (ts.isCallExpression(args.expression)) {
      const wrapper = this.readReactWrapper({
        checker: args.checker,
        expression: args.expression.expression,
      });

      if (wrapper === "lazy") {
        return this.resolveLazyComponent({
          call: args.expression,
          checker: args.checker,
          seen: args.seen,
        });
      }

      if (wrapper !== undefined) {
        const wrapped = args.expression.arguments[0];

        return wrapped === undefined
          ? undefined
          : this.resolveComponentExpression({
              checker: args.checker,
              expression: wrapped,
              seen: args.seen,
            });
      }
    }

    return this.resolveComponentSymbol({
      checker: args.checker,
      seen: args.seen,
      symbol: args.checker.getSymbolAtLocation(args.expression),
    });
  }

  /** Resolves a component symbol to its source declaration. */
  private resolveComponentSymbol(args: {
    checker: ts.TypeChecker;
    seen?: ReadonlySet<ts.Symbol>;
    symbol: ts.Symbol | undefined;
  }): ReactComponentDeclaration | undefined {
    const symbol = this.resolveSymbol({
      checker: args.checker,
      symbol: args.symbol,
    });

    if (
      symbol === undefined ||
      args.seen?.has(symbol) === true ||
      symbol.flags & ts.SymbolFlags.TypeParameter
    ) {
      return undefined;
    }

    const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];

    if (
      declaration === undefined ||
      this.isNodeModuleDeclaration(declaration) ||
      (!ts.isVariableDeclaration(declaration) &&
        !ts.isFunctionDeclaration(declaration) &&
        !ts.isClassDeclaration(declaration))
    ) {
      return undefined;
    }

    const seen = new Set([...(args.seen ?? []), symbol]);

    return this.unwrapComponent({
      checker: args.checker,
      declaration,
      seen,
    });
  }

  /** Resolves a lazy loader's awaited `default` export to its declaration. */
  private resolveLazyComponent(args: {
    call: ts.CallExpression;
    checker: ts.TypeChecker;
    seen: ReadonlySet<ts.Symbol>;
  }): ReactComponentDeclaration | undefined {
    const loader = args.call.arguments[0];

    if (loader === undefined) {
      return undefined;
    }

    const signature = args.checker
      .getTypeAtLocation(loader)
      .getCallSignatures()[0];
    const returnType = signature?.getReturnType();
    const awaitedType =
      returnType === undefined
        ? undefined
        : args.checker.getAwaitedType(returnType);
    const defaultSymbol =
      awaitedType === undefined
        ? undefined
        : args.checker.getPropertyOfType(awaitedType, "default");

    return this.resolveComponentSymbol({
      checker: args.checker,
      seen: args.seen,
      symbol: defaultSymbol,
    });
  }

  /** Resolves import aliases before inspecting a tag declaration. */
  private resolveSymbol(args: {
    checker: ts.TypeChecker;
    symbol: ts.Symbol | undefined;
  }): ts.Symbol | undefined {
    if (args.symbol === undefined) {
      return undefined;
    }

    return args.symbol.flags & ts.SymbolFlags.Alias
      ? args.checker.getAliasedSymbol(args.symbol)
      : args.symbol;
  }

  /** Follows a component variable through memo, forwardRef, or lazy. */
  private unwrapComponent(args: {
    checker: ts.TypeChecker;
    declaration: ReactComponentDeclaration;
    seen: ReadonlySet<ts.Symbol>;
  }): ReactComponentDeclaration | undefined {
    if (!ts.isVariableDeclaration(args.declaration)) {
      return args.declaration;
    }

    const initializer = args.declaration.initializer;

    if (initializer === undefined || !ts.isCallExpression(initializer)) {
      return args.declaration;
    }

    const wrapper = this.readReactWrapper({
      checker: args.checker,
      expression: initializer.expression,
    });

    if (wrapper === undefined) {
      return args.declaration;
    }

    if (wrapper === "lazy") {
      return this.resolveLazyComponent({
        call: initializer,
        checker: args.checker,
        seen: args.seen,
      });
    }

    const wrapped = initializer.arguments[0];

    return wrapped === undefined
      ? undefined
      : this.resolveComponentExpression({
          checker: args.checker,
          expression: wrapped,
          seen: args.seen,
        });
  }

  // 🌎 Public Methods

  /** Classifies a JSX tag from the TypeScript program that owns it. */
  public classifyTag(args: ClassifyTagArguments): TagClassification {
    if (ts.isJsxFragment(args.element)) {
      return { kind: "fragment", targetDeclaration: undefined };
    }

    const tagArguments = {
      checker: args.checker,
      element: args.element,
    };

    if (this.isReactFragment(tagArguments)) {
      return { kind: "fragment", targetDeclaration: undefined };
    }

    if (this.isIntrinsicElement(tagArguments)) {
      return { kind: "dom-element", targetDeclaration: undefined };
    }

    const targetDeclaration = this.resolveComponentSymbol({
      checker: args.checker,
      symbol: this.getTagSymbol(tagArguments),
    });

    return targetDeclaration === undefined
      ? { kind: "vendored-component", targetDeclaration: undefined }
      : { kind: "component", targetDeclaration };
  }
}
