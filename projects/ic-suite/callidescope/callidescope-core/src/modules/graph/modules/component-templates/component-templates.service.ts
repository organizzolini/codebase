import path from "node:path";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { CallableIdentityService } from "../../../callables/callable-identity.service";

import { TagsService } from "./modules/tags/tags.service";

import type {
  CallableCollection,
  CallableDeclaration,
  DiscoveredCallable,
} from "../../../callables/callables.types";
import type { ReactNode, ReactTemplate } from "../../graph.types";
import type {
  CollectComponentTemplateArguments,
  ComponentWalkFrame,
} from "../react-graph/modules/component-graph/component-graph.types";
import type { ReactComponentDeclaration } from "./modules/tags/tags.types";
import type { CallableId } from "@callidescope/interface";

/** Reads the statically described JSX tree from a component callable. */
@Injectable()
export class ComponentTemplatesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly callableIdentityService: CallableIdentityService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Adds one AST node's direct children to the walk. */
  private appendChildren(args: {
    readonly children: ReactNode[];
    readonly frame: ComponentWalkFrame;
    readonly parent: ReactNode | undefined;
    readonly pending: ComponentWalkFrame[];
  }): void {
    const node = args.frame.node;
    const branches = ts.isConditionalExpression(node)
      ? [node.whenTrue, node.whenFalse]
      : ts.isBinaryExpression(node) && this.isLogicalOperator(node)
        ? [node.left, node.right]
        : undefined;

    if (branches?.some((branch) => this.hasJsx(branch)) === true) {
      const location = args.parent?.location ?? {
        column: 1,
        filePath: node.getSourceFile().fileName,
        line: 1,
      };
      const alternatives: ReactNode[] = [];
      args.children.push({
        alternatives: true,
        children: alternatives,
        kind: "fragment",
        location,
        tagName: "",
        targetId: undefined,
      });

      for (const branch of branches.toReversed()) {
        const children: ReactNode[] = [];
        const branchNode: ReactNode = {
          children,
          kind: "fragment",
          location,
          tagName: "",
          targetId: undefined,
        };
        alternatives.unshift(branchNode);
        args.pending.push({ children, node: branch, parent: branchNode });
      }
      if (ts.isConditionalExpression(node)) {
        args.pending.push({
          children: args.children,
          node: node.condition,
          parent: args.parent,
        });
      }
      return;
    }

    for (const child of args.frame.node.getChildren().toReversed()) {
      args.pending.push({
        children: args.children,
        node: child,
        parent: args.parent,
      });
    }
  }

  /** Checks whether a branch contains JSX. */
  private hasJsx(node: ts.Node): boolean {
    return (
      this.isJsxNode(node) ||
      ts.forEachChild(node, (child) =>
        this.hasJsx(child) ? true : undefined,
      ) === true
    );
  }

  /** Recognizes the supported ways a component receives its children. */
  private isChildrenExpression(
    node: ts.Node,
    callable: DiscoveredCallable,
  ): boolean {
    let expression = node;

    while (ts.isParenthesizedExpression(expression)) {
      expression = expression.expression;
    }

    return (
      ((ts.isPropertyAccessExpression(expression) &&
        ts.isIdentifier(expression.expression) &&
        expression.expression.text === "props" &&
        expression.name.text === "children") ||
        this.isChildrenIdentifier(expression, callable)) &&
      this.isReactChildrenExpression(expression)
    );
  }

  /** Excludes identifiers that name JSX tags, properties, or declarations. */
  private isChildrenIdentifier(
    expression: ts.Node,
    callable: DiscoveredCallable,
  ): expression is ts.Identifier {
    if (!ts.isIdentifier(expression) || expression.text !== "children") {
      return false;
    }

    if (this.isNameOrTagName(expression)) {
      return false;
    }

    return (
      callable.projectProgram.checker
        .getSymbolAtLocation(expression)
        ?.declarations?.some((declaration) =>
          this.isComponentChildrenDeclaration({ callable, declaration }),
        ) === true
    );
  }

  /** Checks whether a children binding belongs to the component's parameters. */
  private isComponentChildrenDeclaration(args: {
    callable: DiscoveredCallable;
    declaration: ts.Declaration;
  }): boolean {
    let parameter: ts.ParameterDeclaration | undefined;

    if (ts.isParameter(args.declaration)) {
      parameter = args.declaration;
    } else if (
      ts.isBindingElement(args.declaration) &&
      ts.isObjectBindingPattern(args.declaration.parent) &&
      ts.isParameter(args.declaration.parent.parent) &&
      (args.declaration.propertyName === undefined ||
        args.declaration.propertyName.getText() === "children")
    ) {
      parameter = args.declaration.parent.parent;
    }

    return (
      parameter !== undefined &&
      args.callable.declaration.parameters.includes(parameter)
    );
  }

  /** Narrows the JSX expressions that can contribute component nodes. */
  private isJsxNode(
    node: ts.Node,
  ): node is ts.JsxElement | ts.JsxFragment | ts.JsxSelfClosingElement {
    return (
      ts.isJsxElement(node) ||
      ts.isJsxFragment(node) ||
      ts.isJsxSelfClosingElement(node)
    );
  }

  /** Checks whether a binary expression is a supported logical operator. */
  private isLogicalOperator(node: ts.BinaryExpression): boolean {
    return (
      node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ||
      node.operatorToken.kind === ts.SyntaxKind.BarBarToken ||
      node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken
    );
  }

  /** True when the identifier is a syntactic name rather than a value. */
  private isNameOrTagName(identifier: ts.Identifier): boolean {
    const { parent } = identifier;

    return (
      ("name" in parent && parent.name === identifier) ||
      ("tagName" in parent && parent.tagName === identifier)
    );
  }

  /** Checks whether a branch's children expression is part of the component tree. */
  private isReactChildBranchExpression(
    childExpression: ts.Expression,
    parent: ts.Node,
  ): boolean {
    let currentExpression = childExpression;
    let currentParent = parent;
    let branch = this.readReactBranchExpression(
      currentExpression,
      currentParent,
    );

    while (branch !== undefined) {
      currentExpression = branch;
      currentParent = branch.parent;

      while (ts.isParenthesizedExpression(currentParent)) {
        currentExpression = currentParent;
        currentParent = currentParent.parent;
      }

      branch = this.readReactBranchExpression(currentExpression, currentParent);
    }

    return ts.isJsxExpression(currentParent)
      ? this.isReactJsxExpression(currentParent)
      : ts.isReturnStatement(currentParent) &&
          currentParent.expression === currentExpression;
  }

  /** Excludes names and unrelated JSX property values that are not child slots. */
  private isReactChildrenExpression(expression: ts.Expression): boolean {
    let childExpression = expression;

    while (ts.isParenthesizedExpression(childExpression.parent)) {
      childExpression = childExpression.parent;
    }

    const parent = childExpression.parent;

    if (ts.isJsxExpression(parent)) {
      return this.isReactJsxExpression(parent);
    }

    if (ts.isReturnStatement(parent) && parent.expression === childExpression) {
      return true;
    }

    return this.isReactChildBranchExpression(childExpression, parent);
  }

  /** Checks whether a JSX expression occupies the component's children position. */
  private isReactJsxExpression(expression: ts.JsxExpression): boolean {
    const { parent } = expression;

    if (ts.isJsxAttribute(parent)) {
      return ts.isIdentifier(parent.name) && parent.name.text === "children";
    }

    return true;
  }

  /** Adds JSX nodes and children slots found at the current AST node. */
  private readJsxFrame(args: {
    readonly callable: DiscoveredCallable;
    readonly childrenSlot: { value: "root" | ReactNode | undefined };
    readonly collection: CallableCollection;
    readonly frame: ComponentWalkFrame;
  }): {
    readonly children: ReactNode[];
    readonly parent: ReactNode | undefined;
  } {
    let { children, parent } = args.frame;

    if (this.isJsxNode(args.frame.node)) {
      const nodeChildren: ReactNode[] = [];
      const reactNode = this.readReactNode({
        callable: args.callable,
        children: nodeChildren,
        collection: args.collection,
        node: args.frame.node,
      });

      children.push(reactNode);
      children = nodeChildren;
      parent = reactNode;
    }

    if (this.isChildrenExpression(args.frame.node, args.callable)) {
      args.childrenSlot.value ??= parent ?? "root";
    }

    return { children, parent };
  }

  /** Returns the next enclosing conditional or logical component branch. */
  private readReactBranchExpression(
    childExpression: ts.Expression,
    parent: ts.Node,
  ): ts.Expression | undefined {
    if (
      ts.isConditionalExpression(parent) &&
      (parent.whenTrue === childExpression ||
        parent.whenFalse === childExpression)
    ) {
      return parent;
    }

    if (
      ts.isBinaryExpression(parent) &&
      this.isLogicalOperator(parent) &&
      (parent.left === childExpression || parent.right === childExpression)
    ) {
      return parent;
    }

    return undefined;
  }

  /** Creates a React node without walking its descendants. */
  private readReactNode(args: {
    callable: DiscoveredCallable;
    children: ReactNode[];
    collection: CallableCollection;
    node: ts.JsxElement | ts.JsxFragment | ts.JsxSelfClosingElement;
  }): ReactNode {
    const { callable, children, collection, node } = args;
    const sourceFile = node.getSourceFile();
    const position = sourceFile.getLineAndCharacterOfPosition(node.getStart());
    const element = ts.isJsxFragment(node)
      ? node
      : ts.isJsxElement(node)
        ? node.openingElement
        : node;
    const tagName = ts.isJsxFragment(node)
      ? "<>"
      : ts.isJsxElement(node)
        ? node.openingElement.tagName.getText(sourceFile)
        : node.tagName.getText(sourceFile);
    const classification = this.tagsService.classifyTag({
      checker: callable.projectProgram.checker,
      element,
    });
    return {
      children,
      kind: classification.kind,
      location: {
        column: position.character + 1,
        filePath: callable.node.location.filePath,
        line: position.line + 1,
      },
      tagName,
      targetId:
        classification.kind === "component"
          ? this.resolveTargetId({
              callable,
              collection,
              declaration: classification.targetDeclaration,
            })
          : undefined,
    };
  }

  /** Maps a component declaration to its discovered callable. */
  private resolveCallableDeclaration(
    declaration: ReactComponentDeclaration,
  ): CallableDeclaration | undefined {
    if (ts.isClassDeclaration(declaration)) {
      return this.resolveClassComponent(declaration);
    }

    if (ts.isVariableDeclaration(declaration)) {
      return this.resolveVariableCallable(declaration);
    }

    return declaration;
  }

  /** Finds the callable behind a class component's `render` method. */
  private resolveClassComponent(
    declaration: ts.ClassLikeDeclaration,
  ): ts.MethodDeclaration | undefined {
    return declaration.members.find(
      (member): member is ts.MethodDeclaration =>
        ts.isMethodDeclaration(member) &&
        member.body !== undefined &&
        ts.isIdentifier(member.name) &&
        member.name.text === "render",
    );
  }

  /** Resolves a component tag to its collected callable id across programs. */
  private resolveTargetId(args: {
    callable: DiscoveredCallable;
    collection: CallableCollection;
    declaration: ReactComponentDeclaration;
  }): CallableId | undefined {
    const declaration = this.resolveCallableDeclaration(args.declaration);

    if (declaration === undefined) {
      return undefined;
    }

    const sourceFile = declaration.getSourceFile();
    const callableSourceFile = args.callable.declaration.getSourceFile();
    const relativeSourcePath = path
      .relative(path.dirname(callableSourceFile.fileName), sourceFile.fileName)
      .split(path.sep)
      .join("/");
    const workspaceRelativePath = path.posix.normalize(
      path.posix.join(
        path.posix.dirname(args.callable.node.location.filePath),
        relativeSourcePath,
      ),
    );
    const targetId = this.callableIdentityService.buildId({
      declaration,
      workspaceRelativePath,
    });

    return args.collection.byId.get(targetId)?.node.id;
  }

  /** Resolves an assigned component to its function or class callable. */
  private resolveVariableCallable(
    declaration: ts.VariableDeclaration,
  ): CallableDeclaration | undefined {
    const initializer = declaration.initializer;

    if (
      initializer === undefined ||
      (!ts.isArrowFunction(initializer) &&
        !ts.isFunctionExpression(initializer) &&
        !ts.isClassExpression(initializer))
    ) {
      return undefined;
    }

    return ts.isClassExpression(initializer)
      ? this.resolveClassComponent(initializer)
      : initializer;
  }

  // 🌎 Public Methods

  /** Collects the JSX tree owned by one discovered component callable. */
  public collectTemplate(
    args: CollectComponentTemplateArguments,
  ): ReactTemplate | undefined {
    const { callable, collection } = args;
    const { body } = callable.declaration;

    if (body === undefined) {
      return undefined;
    }

    const roots: ReactNode[] = [];
    const childrenSlot: { value: "root" | ReactNode | undefined } = {
      value: undefined,
    };
    const pending: ComponentWalkFrame[] = [
      { children: roots, node: body, parent: undefined },
    ];

    let frame: ComponentWalkFrame | undefined;

    while ((frame = pending.pop()) !== undefined) {
      const context = this.readJsxFrame({
        callable,
        childrenSlot,
        collection,
        frame,
      });

      this.appendChildren({
        children: context.children,
        frame,
        parent: context.parent,
        pending,
      });
    }

    return roots.length === 0
      ? undefined
      : {
          childrenSlot: childrenSlot.value,
          componentId: callable.node.id,
          roots,
        };
  }
}
