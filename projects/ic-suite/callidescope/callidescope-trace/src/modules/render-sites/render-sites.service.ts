import path from "node:path";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { CallableIdentityService } from "../callables/callable-identity.service";
import { TagsService } from "../tags/tags.service";

import type {
  CallableCollection,
  CallableDeclaration,
  DiscoveredCallable,
} from "../callables/callables.types";
import type {
  CollectTemplateArguments,
  RenderWalkFrame,
} from "./render-sites.types";
import type { CallableId, ReactNode, ReactTemplate } from "@callidescope/core";

/** Reads the statically rendered JSX tree from a component callable. */
@Injectable()
export class RenderSitesService {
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
    readonly frame: RenderWalkFrame;
    readonly parent: ReactNode | undefined;
    readonly pending: RenderWalkFrame[];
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

  /** Recognizes the two supported ways a component renders its children. */
  private isChildrenExpression(node: ts.Node): boolean {
    let expression = node;

    while (ts.isParenthesizedExpression(expression)) {
      expression = expression.expression;
    }

    return (
      (this.isChildrenPropertyAccess(expression) ||
        this.isChildrenIdentifier(expression)) &&
      this.isRenderedChildrenExpression(expression)
    );
  }

  /** Excludes identifiers that name JSX tags, properties, or declarations. */
  private isChildrenIdentifier(
    expression: ts.Node,
  ): expression is ts.Identifier {
    if (!ts.isIdentifier(expression) || expression.text !== "children") {
      return false;
    }

    return !this.isNameOrTagName(expression);
  }

  /** Recognizes the supported `props.children` expression. */
  private isChildrenPropertyAccess(
    expression: ts.Node,
  ): expression is ts.PropertyAccessExpression {
    return (
      ts.isPropertyAccessExpression(expression) &&
      ts.isIdentifier(expression.expression) &&
      expression.expression.text === "props" &&
      expression.name.text === "children"
    );
  }

  /** Narrows the JSX expressions that can contribute render nodes. */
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

  /** Checks whether a branch's children expression renders in the component. */
  private isRenderedBranchExpression(
    childExpression: ts.Expression,
    parent: ts.Node,
  ): boolean {
    let currentExpression = childExpression;
    let currentParent = parent;
    let branch = this.readRenderBranchExpression(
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

      branch = this.readRenderBranchExpression(
        currentExpression,
        currentParent,
      );
    }

    return ts.isJsxExpression(currentParent)
      ? this.isRenderedJsxExpression(currentParent)
      : ts.isReturnStatement(currentParent) &&
          currentParent.expression === currentExpression;
  }

  /** Excludes names and unrelated JSX property values that are not child slots. */
  private isRenderedChildrenExpression(expression: ts.Expression): boolean {
    let childExpression = expression;

    while (ts.isParenthesizedExpression(childExpression.parent)) {
      childExpression = childExpression.parent;
    }

    const parent = childExpression.parent;

    if (ts.isJsxExpression(parent)) {
      return this.isRenderedJsxExpression(parent);
    }

    if (ts.isReturnStatement(parent) && parent.expression === childExpression) {
      return true;
    }

    return this.isRenderedBranchExpression(childExpression, parent);
  }

  /** Checks whether a JSX expression renders in children position. */
  private isRenderedJsxExpression(expression: ts.JsxExpression): boolean {
    const { parent } = expression;

    if (ts.isJsxAttribute(parent)) {
      return ts.isIdentifier(parent.name) && parent.name.text === "children";
    }

    return true;
  }

  /** Returns the next enclosing conditional or logical render branch. */
  private readRenderBranchExpression(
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

  /** Adds JSX nodes and children slots found at the current AST node. */
  private readRenderFrame(args: {
    readonly callable: DiscoveredCallable;
    readonly childrenSlot: { value: "root" | ReactNode | undefined };
    readonly collection: CallableCollection;
    readonly frame: RenderWalkFrame;
  }): {
    readonly children: ReactNode[];
    readonly parent: ReactNode | undefined;
  } {
    let { children, parent } = args.frame;

    if (this.isJsxNode(args.frame.node)) {
      const nodeChildren: ReactNode[] = [];
      const renderNode = this.readRenderNode({
        callable: args.callable,
        children: nodeChildren,
        collection: args.collection,
        node: args.frame.node,
      });

      children.push(renderNode);
      children = nodeChildren;
      parent = renderNode;
    }

    if (this.isChildrenExpression(args.frame.node)) {
      args.childrenSlot.value ??= parent ?? "root";
    }

    return { children, parent };
  }

  /** Creates a render node without walking its descendants. */
  private readRenderNode(args: {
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

  /** Maps a component declaration to the callable that renders it. */
  private resolveCallableDeclaration(
    declaration: ts.Declaration,
  ): CallableDeclaration | undefined {
    if (ts.isClassDeclaration(declaration)) {
      return this.resolveClassRender(declaration);
    }

    if (ts.isVariableDeclaration(declaration)) {
      return this.resolveVariableCallable(declaration);
    }

    if (
      ts.isArrowFunction(declaration) ||
      ts.isFunctionDeclaration(declaration) ||
      ts.isFunctionExpression(declaration)
    ) {
      return declaration;
    }

    return undefined;
  }

  /** Finds the callable that renders a class component. */
  private resolveClassRender(
    declaration: ts.ClassLikeDeclaration,
  ): ts.MethodDeclaration | undefined {
    for (const member of declaration.members) {
      if (
        ts.isMethodDeclaration(member) &&
        member.body !== undefined &&
        ts.isIdentifier(member.name) &&
        member.name.text === "render"
      ) {
        return member;
      }
    }

    return undefined;
  }

  /** Resolves a component tag to its collected callable id across programs. */
  private resolveTargetId(args: {
    callable: DiscoveredCallable;
    collection: CallableCollection;
    declaration: ts.Declaration | undefined;
  }): CallableId | undefined {
    if (args.declaration === undefined) {
      return undefined;
    }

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

  /** Resolves an assigned component to its function or class render method. */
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
      ? this.resolveClassRender(initializer)
      : initializer;
  }

  // 🌎 Public Methods

  /** Collects the JSX render tree owned by one discovered component callable. */
  public collectTemplate(
    args: CollectTemplateArguments,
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
    const pending: RenderWalkFrame[] = [
      { children: roots, node: body, parent: undefined },
    ];

    let frame: RenderWalkFrame | undefined;

    while ((frame = pending.pop()) !== undefined) {
      const context = this.readRenderFrame({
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
