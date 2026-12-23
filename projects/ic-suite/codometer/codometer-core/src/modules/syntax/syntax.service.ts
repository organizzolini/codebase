import path from "node:path";

import { Injectable } from "@nestjs/common";
import esquery from "esquery";
import { visitorKeys } from "oxc-parser";

import {
  HCL_EXTENSIONS,
  JS_EXTENSIONS,
  TS_EXTENSIONS,
} from "../discovery/discovery.constants";

import { HCL_VISITOR_KEYS } from "./modules/hcl-syntax/hcl-syntax.constants";
import { HclSyntaxService } from "./modules/hcl-syntax/hcl-syntax.service";
import { ScriptSyntaxError } from "./modules/script-syntax/script-syntax.constants";
import { ScriptSyntaxService } from "./modules/script-syntax/script-syntax.service";
import { IMPORT_SELECTOR, SyntaxParseError } from "./syntax.constants";

import type { HclFile } from "./modules/hcl-syntax/hcl-syntax.types";
import type { SyntaxMatch, SyntaxNode, SyntaxTree } from "./syntax.types";
import type { Decorator } from "oxc-parser";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * The one place a script or HCL source becomes a tree, and that tree is searched.
 */
@Injectable()
/* v8 ignore stop */
export class SyntaxService {
  // 🏗 Dependency Injection

  constructor(
    private readonly hclSyntax: HclSyntaxService,
    private readonly scriptSyntax: ScriptSyntaxService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The decorators of a node, or of what it exports. */
  private decoratorsOf(node: SyntaxNode): Decorator[] {
    const isExport =
      node.type === "ExportNamedDeclaration" ||
      node.type === "ExportDefaultDeclaration";
    const declared = isExport ? (node.declaration ?? node) : node;

    return "decorators" in declared ? (declared.decorators ?? []) : [];
  }

  /** Whether `esquery`, typed for plain ESTree, can walk a value. */
  private isEsqueryNode(
    value: unknown,
  ): value is Parameters<typeof esquery.traverse>[0] {
    return typeof value === "object" && value !== null && "type" in value;
  }

  /** Whether a path names a TypeScript or JavaScript file. */
  private isScript(filePath: string): boolean {
    const extension = path.extname(filePath);

    return TS_EXTENSIONS.has(extension) || JS_EXTENSIONS.has(extension);
  }

  /** Whether a value `esquery` hands back is a node of these trees. */
  private isSyntaxNode(value: unknown): value is SyntaxNode {
    return this.isEsqueryNode(value) && "start" in value && "end" in value;
  }

  /** A node's span, with its decorators and whatever only wraps it. */
  private spanOf(node: SyntaxNode, ancestors: SyntaxNode[]): SyntaxMatch {
    const outer = this.statementOf(node, ancestors);
    const starts = this.decoratorsOf(node).map((each) => each.start);
    const start = Math.min(outer.start, ...starts);

    return { end: outer.end, node, start };
  }

  /** The outermost node holding nothing but this one. */
  private statementOf(node: SyntaxNode, ancestors: SyntaxNode[]): SyntaxNode {
    const [parent] = ancestors;

    // A lone variable is its whole statement, `const` included.
    if (
      node.type === "VariableDeclarator" &&
      parent?.type === "VariableDeclaration" &&
      parent.declarations.length === 1
    ) {
      return this.statementOf(parent, ancestors.slice(1));
    }

    return this.wraps(parent, node) ? parent : node;
  }

  /** Whether a node is the `export` of another. */
  private wraps(
    parent: SyntaxNode | undefined,
    node: SyntaxNode,
  ): parent is SyntaxNode {
    return (
      (parent?.type === "ExportNamedDeclaration" ||
        parent?.type === "ExportDefaultDeclaration") &&
      parent.declaration === node
    );
  }

  // 🌎 Public Methods

  /**
   * Where a script's import declarations are. No other language has any, nor does a script that does not parse.
   */
  importsOf(filePath: string, source: string): SyntaxMatch[] {
    if (!this.isScript(filePath)) {
      return [];
    }

    try {
      const root = this.scriptSyntax.parse(filePath, source);

      return this.query({ language: "script", root, source }, IMPORT_SELECTOR);
    } catch (error) {
      if (error instanceof ScriptSyntaxError) {
        return [];
      }

      throw error;
    }
  }

  /** The tree of a source, or `undefined` for a language with none. */
  parse(filePath: string, source: string): SyntaxTree | undefined {
    const extension = path.extname(filePath);

    try {
      if (this.isScript(filePath)) {
        const root = this.scriptSyntax.parse(filePath, source);

        return { language: "script", root, source };
      }

      if (HCL_EXTENSIONS.has(extension)) {
        return { language: "hcl", root: this.parseHcl(source), source };
      }
    } catch (error) {
      throw new SyntaxParseError(filePath, error);
    }

    return undefined;
  }

  /** The tree of an HCL source. Throws `HclSyntaxError` naming the line. */
  parseHcl(source: string): HclFile {
    return this.hclSyntax.parse(source);
  }

  /** Every node a selector hits, in source order, optionally within a match. */
  query(
    { language, root }: SyntaxTree,
    selector: string,
    within?: SyntaxMatch,
  ): SyntaxMatch[] {
    const matches: SyntaxMatch[] = [];
    const tree: unknown = within?.node ?? root;
    // Without these, `esquery` never walks into decorators.
    const keys = language === "hcl" ? HCL_VISITOR_KEYS : visitorKeys;

    if (this.isEsqueryNode(tree)) {
      esquery.traverse(
        tree,
        esquery.parse(selector),
        (node, _parent, ancestry) => {
          const ancestors = ancestry.filter((each) => this.isSyntaxNode(each));

          if (this.isSyntaxNode(node)) {
            // The item keeps the span its own ancestors gave it.
            matches.push(
              node === within?.node ? within : this.spanOf(node, ancestors),
            );
          }
        },
        { visitorKeys: keys },
      );
    }

    return matches.toSorted((left, right) => left.start - right.start);
  }

  /** A literal's value, else an identifier's name. */
  readValue(node: SyntaxNode): string | undefined {
    if (node.type === "Literal") {
      // `null` and regular expressions are objects, and name nothing.
      return typeof node.value === "object" ? undefined : String(node.value);
    }

    const isIdentifier =
      node.type === "Identifier" ||
      node.type === "JSXIdentifier" ||
      node.type === "PrivateIdentifier";

    return isIdentifier ? node.name : undefined;
  }
}
