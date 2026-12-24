import path from "node:path";

import { Injectable } from "@nestjs/common";

import { SyntaxService } from "../../../../../syntax/syntax.service";

import { CLASS_SELECTOR } from "./names.constants";

import type {
  SyntaxMatch,
  SyntaxNode,
  SyntaxTree,
} from "../../../../../syntax/syntax.types";
import type { NameArguments } from "./names.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Says what readers call an item.
 */
@Injectable()
/* v8 ignore stop */
export class NamesService {
  // 🏗 Dependency Injection

  constructor(private readonly syntax: SyntaxService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The innermost class that is the item, or holds it. */
  private declarationOf(
    tree: SyntaxTree,
    { end, start }: SyntaxMatch,
  ): SyntaxMatch | undefined {
    return this.syntax
      .query(tree, CLASS_SELECTOR)
      .findLast((each) => each.start <= start && end <= each.end);
  }

  /** A block's labels, or an attribute's name. */
  private hclIdentifierOf(node: SyntaxNode): string | undefined {
    if (node.type === "Block") {
      return "labels" in node ? node.labels.join(".") : undefined;
    }

    return "name" in node && typeof node.name === "string"
      ? node.name
      : undefined;
  }

  /** A declaration's `id`, `key` or `callee`, or what HCL calls it. */
  private identifierOf(node: SyntaxNode): string | undefined {
    if (node.type === "Block" || node.type === "Attribute") {
      return this.hclIdentifierOf(node);
    }

    const named = this.namingPartOf(node);

    return this.isNode(named) ? this.syntax.readValue(named) : undefined;
  }

  /** Whether a property of a node is itself a node. */
  private isNode(value: unknown): value is SyntaxNode {
    return typeof value === "object" && value !== null && "type" in value;
  }

  /** The name the type's `from` points at. */
  private nameFromSource({
    folder,
    match,
    path: filePath,
    type,
  }: NameArguments): string | undefined {
    if (type.from === "folder") {
      return folder === "." ? undefined : path.posix.basename(folder);
    }

    if (type.from === "declaration" && match !== undefined) {
      return this.identifierOf(match.node);
    }

    return path.posix.basename(filePath);
  }

  /** The `id`, `key` or `callee` of a script declaration. */
  private namingPartOf(node: SyntaxNode): unknown {
    return (
      ("id" in node && node.id) ||
      ("key" in node && node.key) ||
      ("callee" in node && node.callee)
    );
  }

  /**
   * The value from the item's own class. Without one, the nearest preceding in the file, else its first.
   */
  private prefixOf(
    tree: SyntaxTree,
    selector: string,
    match: SyntaxMatch | undefined,
  ): string | undefined {
    const own = match && this.declarationOf(tree, match);
    const found = this.syntax
      .query(tree, selector, own)
      .filter(({ node }) => this.syntax.readValue(node) !== undefined);
    const end = match?.end ?? 0;
    const preceding = own
      ? undefined
      : found.findLast(({ start }) => start < end);
    const nearest = preceding ?? found[0];

    return nearest && this.syntax.readValue(nearest.node);
  }

  /** The first value a selector finds inside the item. */
  private selectedName({
    match,
    tree,
    type,
  }: NameArguments): string | undefined {
    if (tree === undefined) {
      return undefined;
    }

    for (const selector of type.selectors) {
      for (const { node } of this.syntax.query(tree, selector, match)) {
        const value = this.syntax.readValue(node);

        if (value) {
          return value;
        }
      }
    }

    return undefined;
  }

  /** A name without the suffix, unless nothing would be left. */
  private withoutSuffix(found: string, suffix = ""): string {
    return found.endsWith(suffix) && found !== suffix
      ? found.slice(0, found.length - suffix.length)
      : found;
  }

  // 🌎 Public Methods

  /** A selected value, else what `from` says, else the file's name. */
  name(item: NameArguments): string {
    const { match, tree, type } = item;
    const found =
      this.selectedName(item) ||
      this.nameFromSource(item) ||
      path.posix.basename(item.path);
    const trimmed = this.withoutSuffix(found, type.trimSuffix);
    const prefix =
      tree && type.prefix && this.prefixOf(tree, type.prefix, match);

    return prefix ? `${prefix}.${trimmed}` : trimmed;
  }
}
